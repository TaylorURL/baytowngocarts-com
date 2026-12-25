import {
  dropOptionalHeld,
  flushHeldAssets,
} from "./HeldAssetService.js";

// A failed stylesheet is asked for again on this page before any reload, since most failures are a dropped request.
// The ask uses a new URL so the browser doesn't replay the failure.
var STYLE_MARK = "speedway146:style-refresh";
export var REASK = "data-reask";
// A sheet gets its second ask at once and at most two more.
var STYLE_ASKS = 3;
var styleAsks = {};
// Delays before the later asks. A dropped request rarely fires `online` or `visibilitychange`,
// so a clock is needed too; either event brings the ask forward.
var STYLE_WAIT_MS = [3400, 14000];
// Runs when the connection returns, the tab is shown again, or the wait runs out, whichever is first.
function whenReachable(wait, run) {
  var fired = false;
  function go() {
    if (fired) return;
    fired = true;
    try {
      window.removeEventListener("online", go);
      document.removeEventListener("visibilitychange", visible);
    } catch (ignored) {}
    run();
  }
  function visible() {
    if (!document.hidden) go();
  }
  try {
    window.addEventListener("online", go);
    document.addEventListener("visibilitychange", visible);
  } catch (ignored) {}
  setTimeout(go, wait);
}
function tellIncomplete() {
  window.__speedway146Incomplete = true;
  try {
    window.dispatchEvent(new Event("speedway146:page-incomplete"));
  } catch (ignored) {}
}
// Asks for the sheet once more and adds it to this page. Arriving announces the refresh and drops the held failure;
// failing hands over to `next`.
function askAgain(url, next) {
  var spent = styleAsks[url] || 0;
  if (spent >= STYLE_ASKS) {
    next();
    return;
  }
  styleAsks[url] = spent + 1;
  var link;
  try {
    link = document.createElement("link");
  } catch (ignored) {
    next();
    return;
  }
  var settled = false;
  link.rel = "stylesheet";
  link.setAttribute(REASK, "");
  link.href =
    url + (url.indexOf("?") < 0 ? "?" : "&") + "reask=" + (spent + 1);
  link.onload = function () {
    if (settled) return;
    settled = true;
    try {
      window.dispatchEvent(new Event("speedway146:build-refresh"));
    } catch (ignored) {}
  };
  link.onerror = function () {
    if (settled) return;
    settled = true;
    next();
  };
  try {
    (document.head || document.documentElement).appendChild(link);
  } catch (ignored) {
    if (!settled) {
      settled = true;
      next();
    }
  }
}
function reloadForStylesheet(url) {
  try {
    if (sessionStorage.getItem(STYLE_MARK) !== null) {
      giveUpStylesheet();
      return;
    }
    sessionStorage.setItem(STYLE_MARK, url);
  } catch (ignored) {
    giveUpStylesheet();
    return;
  }
  window.dispatchEvent(new Event("speedway146:build-refresh"));
  try {
    location.reload();
  } catch (ignored) {}
}
// Reload only if the host answered (a 404 from api/asset-missing means the build moved on).
// If the request failed outright, or a server on the way answered 5xx, keep the page and ask again later.
function settleStylesheet(url) {
  var decided = false;
  function answered() {
    if (decided) return;
    decided = true;
    reloadForStylesheet(url);
  }
  function unreachable() {
    if (decided) return;
    decided = true;
    var spent = styleAsks[url] || 0;
    // Out of asks and the host never answered: show the notice now.
    if (spent >= STYLE_ASKS) {
      giveUpStylesheet();
      return;
    }
    whenReachable(
      STYLE_WAIT_MS[Math.min(spent, STYLE_WAIT_MS.length) - 1],
      function () {
        recoverStylesheet(url, false);
      },
    );
  }
  try {
    // Marked as the recovery's own, so its failure isn't reported again.
    fetch(url, { cache: "reload", speedway146Probe: true }).then(
      function (response) {
        if (response && response.status >= 500) unreachable();
        else answered();
      },
      unreachable,
    );
  } catch (ignored) {
    answered();
  }
}
// Out of options: show the notice and send the held failure.
function giveUpStylesheet() {
  tellIncomplete();
  flushHeldAssets();
}
export function recoverStylesheet(url, optional) {
  if ((styleAsks[url] || 0) >= STYLE_ASKS) {
    if (optional) flushHeldAssets();
    else giveUpStylesheet();
    return;
  }
  askAgain(url, function () {
    // An optional sheet (like the extra font weights) is never reloaded over and never carries the notice,
    // but it is asked for on the same spread clock as the design's own sheet: it is attached once the page
    // has settled, so what loses it is a handover, a sleeping laptop or a cut-off response, and an ask in
    // the same instant fails the same way. Only once the asks are spent is the failure reported.
    if (optional) {
      var spent = styleAsks[url] || 0;
      if (spent >= STYLE_ASKS) {
        flushHeldAssets();
        return;
      }
      whenReachable(
        STYLE_WAIT_MS[Math.min(spent, STYLE_WAIT_MS.length) - 1],
        function () {
          recoverStylesheet(url, true);
        },
      );
      return;
    }
    settleStylesheet(url);
  });
}
// Leaving the page sends what's still held, so a real failure is still reported,
// minus an optional sheet still waiting on an ask the exit itself cancelled.
window.addEventListener("pagehide", function () {
  dropOptionalHeld();
  flushHeldAssets();
});
