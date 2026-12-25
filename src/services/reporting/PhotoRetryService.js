import { report } from "./ErrorReportService.js";

// A failed photo's report waits for its retry: arriving drops it, failing sends it.
// It is sent under the first URL, so one lost photo is one report.
export var ATTEMPT = /[?&]attempt=\d+/;
var ATTEMPTS = /\?attempt=\d+/g;
var recovering = [];
var RECOVERY_MS = 8000;
// Retry delays, spread out because what loses an image (cell handover, captive portal) lasts seconds.
// They reach past half a minute, still inside the visit.
var RETRY_MS = [700, 3400, 9000, 20000];
// A waiting retry runs early when the connection returns or the tab is shown again
// (background tabs throttle timers).
var waitingPhotos = [];
function issueWaitingPhotos() {
  var waiting = waitingPhotos.splice(0, waitingPhotos.length);
  for (var i = 0; i < waiting.length; i += 1) {
    try {
      waiting[i]();
    } catch (ignored) {}
  }
}
window.addEventListener("online", issueWaitingPhotos);
document.addEventListener("visibilitychange", function () {
  if (!document.hidden) issueWaitingPhotos();
});
export function photoAsset(url) {
  return (
    typeof url === "string" &&
    url.indexOf(location.origin + "/images/") === 0
  );
}
// Reduces a srcset candidate, a retry URL or a relative src to one key.
export function assetKey(url) {
  var path = String(url || "")
    .replace(ATTEMPT, "")
    .replace(/[?&]$/, "");
  return path.charAt(0) === "/" ? location.origin + path : path;
}
export function settleRecovering(key, sending) {
  for (var i = recovering.length - 1; i >= 0; i -= 1) {
    if (recovering[i].key !== key) continue;
    var entry = recovering.splice(i, 1)[0];
    if (sending) report("resource", entry.message);
  }
}
export function holdRecovering(key, message, retried) {
  recovering.push({ key: key, message: message });
  // With no retry coming, end the wait now. With one coming, wait for its answer, not a clock:
  // the hero can unmount a frame before a slow retry answers.
  if (retried) return;
  setTimeout(function () {
    settleRecovering(key, true);
  }, RECOVERY_MS);
}
window.addEventListener(
  "speedway146:asset-recovered",
  function (event) {
    settleRecovering(
      assetKey(event && event.detail && event.detail.url),
      false,
    );
  },
);
// Retries a failed photo from the head script, since it runs before React and sees early failures.
// The new URL skips the cached failure; each element gets limited attempts, so a missing file can't loop.
export function retryPhoto(element, key) {
  var spent;
  try {
    spent = Number(element.getAttribute("data-retried") || 0) || 0;
  } catch (ignored) {
    return false;
  }
  if (spent >= RETRY_MS.length) return false;
  var attempt = spent + 1;
  var src = (element.getAttribute("src") || "")
    .replace(ATTEMPT, "")
    .replace(/[?&]$/, "");
  var set = (element.getAttribute("srcset") || "").replace(
    ATTEMPTS,
    "",
  );
  if (!src && !set) return false;
  // Inside a <picture> the browser may be showing a <source>, so each one moves to the new URL too.
  var picture = element.parentNode;
  var sources =
    picture && picture.nodeName === "PICTURE"
      ? picture.getElementsByTagName("source")
      : [];
  try {
    element.setAttribute("data-retried", String(attempt));
  } catch (ignored) {
    return false;
  }
  // One listener for the whole chain: any attempt that loads means the photo arrived.
  if (!element.__photoWatched) {
    element.__photoWatched = true;
    element.addEventListener(
      "load",
      function () {
        settleRecovering(key, false);
      },
      { once: true },
    );
  }
  // Issued once, by whichever comes first: the timer or the connection returning.
  var issued = false;
  var issue = function () {
    if (issued) return;
    issued = true;
    try {
      for (var i = 0; i < sources.length; i += 1)
        sources[i].setAttribute(
          "srcset",
          (sources[i].getAttribute("srcset") || "")
            .replace(ATTEMPTS, "")
            .replace(/\.webp /g, ".webp?attempt=" + attempt + " "),
        );
      if (set)
        element.setAttribute(
          "srcset",
          set.replace(/\.webp /g, ".webp?attempt=" + attempt + " "),
        );
      if (src) element.setAttribute("src", src + "?attempt=" + attempt);
    } catch (ignored) {}
  };
  waitingPhotos.push(issue);
  setTimeout(issue, RETRY_MS[spent]);
  return true;
}
// Leaving the page drops waiting photo reports: the exit caused them, not the site.
window.addEventListener("pagehide", function () {
  recovering.length = 0;
});
