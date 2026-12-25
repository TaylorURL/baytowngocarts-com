import { report } from "./ErrorReportService.js";

// A 404 on a hashed build file usually means the tab is on an old build and is about to reload.
// So its report waits to see if that recovery happens.
var heldAssets = [];
var HOLD_MS = 5000;
export function buildAsset(url) {
  return (
    typeof url === "string" &&
    url.indexOf(location.origin + "/assets/") === 0
  );
}
export function flushHeldAssets() {
  while (heldAssets.length) {
    report("resource", heldAssets.shift().message);
  }
}
// Leaving the page drops an optional sheet's waiting report: the exit cancelled the ask, not the site,
// and the reader had the whole page either way. A sheet the design needs is still sent.
export function dropOptionalHeld() {
  for (var i = heldAssets.length - 1; i >= 0; i -= 1) {
    if (heldAssets[i].optional) heldAssets.splice(i, 1);
  }
}
// A chunk's report waits 5 s (its reload is quick). A stylesheet's waits on its own retries, which run longer:
// arriving drops the report, running out of retries or leaving the page sends it.
export function holdAsset(message, awaited, optional) {
  heldAssets.push({ message: message, optional: !!optional });
  if (!awaited) setTimeout(flushHeldAssets, HOLD_MS);
}
window.addEventListener("speedway146:build-refresh", function () {
  heldAssets.length = 0;
});
