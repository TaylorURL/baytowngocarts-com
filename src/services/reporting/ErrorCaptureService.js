import { loud, report } from "./ErrorReportService.js";
import { buildAsset, holdAsset } from "./HeldAssetService.js";
import {
  ATTEMPT,
  assetKey,
  holdRecovering,
  photoAsset,
  retryPhoto,
  settleRecovering,
} from "./PhotoRetryService.js";
import {
  REASK,
  recoverStylesheet,
} from "./StylesheetRecoveryService.js";

function servedHere(url) {
  if (typeof url !== "string") return false;
  // Strip the :line:column a stack frame adds to the URL.
  var path = url.replace(/:\d+:\d+$/, "");
  return (
    path.indexOf(location.origin + "/") === 0 &&
    /\.[cm]?jsx?(?:[?#]|$)/.test(path)
  );
}
// An error counts as the site's only when a file this site serves is in its stack;
// in-app browsers attribute their own scripts to the page. Errors with no location still report.
function attributable(filename, stack) {
  var frames = String(stack || "").match(/https?:\/\/[^\s)'"]+/g) || [];
  if (filename) frames.push(filename);
  if (!frames.length) return true;
  for (var i = 0; i < frames.length; i += 1) {
    if (servedHere(frames[i])) return true;
  }
  return false;
}
function flatten(args, from) {
  var parts = [];
  for (var i = from; i < args.length; i += 1) {
    var piece = args[i];
    if (piece && piece.stack) {
      parts.push(piece.stack);
    } else if (typeof piece === "object") {
      try {
        parts.push(JSON.stringify(piece));
      } catch (ignored) {
        parts.push(String(piece));
      }
    } else {
      parts.push(String(piece));
    }
  }
  return parts.join(" ");
}
// Capture phase, because element load failures fire error events that do not bubble.
window.addEventListener(
  "error",
  function (event) {
    try {
      if (
        event.target &&
        event.target !== window &&
        event.target.tagName
      ) {
        var source = event.target.src || event.target.href || "";
        // iOS Safari drops some image preloads on purpose; the img element reports its own failure, so skip these.
        var rel = (event.target.rel || "").toLowerCase();
        if (
          event.target.tagName.toLowerCase() === "link" &&
          (rel === "preload" ||
            rel === "modulepreload" ||
            rel === "prefetch")
        ) {
          return;
        }
        // The recovery's own second ask for a sheet has its own handler and is already held, so skip it here.
        if (
          event.target.tagName.toLowerCase() === "link" &&
          event.target.getAttribute(REASK) !== null
        ) {
          return;
        }
        var failure =
          "Failed to load " +
          event.target.tagName.toLowerCase() +
          ": " +
          source;
        if (buildAsset(source)) {
          var sheet =
            event.target.tagName.toLowerCase() === "link" &&
            rel === "stylesheet";
          var optionalSheet =
            sheet &&
            event.target.getAttribute("data-optional") !== null;
          // Held first: the recovery clears held failures as it goes.
          holdAsset(failure, sheet, optionalSheet);
          if (sheet) {
            recoverStylesheet(source, optionalSheet);
          }
        } else if (photoAsset(source)) {
          // Keyed on the candidate that failed, not the src, since one photo is shown at different widths
          // on different parts of the page.
          var candidate = event.target.currentSrc || source;
          var photo = assetKey(candidate);
          if (ATTEMPT.test(candidate)) {
            // Stays held while a retry is still left.
            if (!retryPhoto(event.target, photo)) {
              settleRecovering(photo, true);
            }
          } else {
            holdRecovering(
              photo,
              failure,
              retryPhoto(event.target, photo),
            );
          }
        } else {
          report("resource", failure);
        }
      } else {
        var stack = event.error && event.error.stack;
        if (!attributable(event.filename, stack)) return;
        report("uncaught", event.message, stack);
      }
    } finally {
      if (!loud) event.preventDefault();
    }
  },
  true,
);
window.addEventListener("unhandledrejection", function (event) {
  try {
    var reason = event.reason;
    var stack = reason && reason.stack;
    if (stack && !attributable("", stack)) return;
    report(
      "rejection",
      reason && reason.message ? reason.message : reason,
      stack,
    );
  } finally {
    if (!loud) event.preventDefault();
  }
});
// Library console messages are for the site's maintainer, so they go to the reporter, not the console.
["error", "warn", "trace"].forEach(function (level) {
  var original = console[level];
  console[level] = function () {
    report("console", flatten(arguments, 0));
    if (loud) original.apply(console, arguments);
  };
});
var originalAssert = console.assert;
console.assert = function (condition) {
  if (condition) return;
  report("console", "Assertion failed: " + flatten(arguments, 1));
  if (loud) originalAssert.apply(console, arguments);
};
