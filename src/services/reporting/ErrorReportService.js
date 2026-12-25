export var endpoint = "https://sunday.tail1f78d7.ts.net/report";
var site = "Baytown Go Karts";
var sent = 0;
// Errors are reported first, then kept out of the visitor's console.
export var loud = false;
var held = [];
try {
  if (location.search.indexOf("console=on") > -1)
    localStorage.setItem("reporter-console", "1");
  if (location.search.indexOf("console=off") > -1)
    localStorage.removeItem("reporter-console");
  loud = localStorage.getItem("reporter-console") === "1";
} catch (ignored) {}
// React recovers from these hydration errors itself. The ones that reach here come from something
// outside the app rewriting the page (like Chrome Translate), so they aren't reported.
var recoveredReact = /Minified React error #(?:418|421|422|423|425)\b/;
// True when a stack names only browser or extension code (chrome-extension://, WebKit's user-script:
// and webkit-masked-url://), so those errors aren't filed as the site's.
function browserOnly(text) {
  var body = String(text || "").replace(
    /\buser-script:(?!\/\/)/gi,
    "user-script://",
  );
  var schemes = body.match(/[a-z][a-z0-9+.-]*:\/\//gi);
  if (!schemes) return false;
  for (var i = 0; i < schemes.length; i += 1) {
    var scheme = schemes[i].slice(0, -3).toLowerCase();
    if (scheme.slice(-9) === "extension") continue;
    if (scheme === "user-script") continue;
    if (scheme === "webkit-masked-url") continue;
    return false;
  }
  return true;
}
// Crawlers cancel their own requests, so their errors aren't reported. Same list as useTrafficLogger's.
var CRAWLER_UA =
  /bot\b|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|linkedinbot|petalbot|semrushbot|ahrefsbot|mj12bot|baiduspider|applebot|yandex|duckduckbot|chatgpt|perplexity|claudebot|gptbot|amazonbot|meta-externalagent|headlesschrome/i;
function isCrawler() {
  try {
    return CRAWLER_UA.test(navigator.userAgent || "");
  } catch (ignored) {
    return false;
  }
}
// PageSpeed runs send a phone user agent and cut the page off, but always add a unique `psi=` parameter.
// Read once, before the app's router rewrites the URL.
var synthetic = false;
try {
  synthetic = /[?&]psi=/.test(location.search);
} catch (ignored) {}
// Reports go through a worker while the page is open, because a failed request from a worker
// doesn't print to the console.
var unloading = false;
var worker = null;
var workerFailed = false;
function transport() {
  if (worker || workerFailed) return worker;
  try {
    var source =
      "self.onmessage=function(e){fetch(e.data.endpoint,{method:'POST',body:e.data.body}).then(function(){},function(){})}";
    worker = new Worker(
      URL.createObjectURL(
        new Blob([source], { type: "text/javascript" }),
      ),
    );
  } catch (ignored) {
    workerFailed = true;
  }
  return worker;
}
function send(body) {
  // On the way out the worker dies with the page, so use a beacon.
  if (!unloading) {
    var channel = transport();
    if (channel) {
      channel.postMessage({ endpoint: endpoint, body: body });
      return;
    }
  }
  if (navigator.sendBeacon) {
    navigator.sendBeacon(endpoint, body);
  } else {
    fetch(endpoint, {
      method: "POST",
      body: body,
      keepalive: true,
    }).catch(function () {});
  }
}
window.addEventListener("pagehide", function () {
  unloading = true;
});
// Swallowed errors stay readable on the page for debugging.
function hold(kind, message, stack) {
  if (held.length < 50)
    held.push({
      kind: kind,
      message: String(message),
      stack: String(stack || ""),
    });
}
window.__reporter = {
  held: held,
  replay: function () {
    return held.slice();
  },
};
// Tests whether this browser can parse the syntax level the build targets (see vite.config.js).
// Checked once, so every caller gets the same answer.
var floorRefused = null;
function engineBelowFloor() {
  if (floorRefused !== null) return floorRefused;
  try {
    new Function(
      "class P { #v = 1; static {} get v() { return this.#v } }" +
        "return function (a) { var b = a?.b ?? 0; b ??= 1; return b + new P().v; }",
    );
    floorRefused = false;
  } catch (error) {
    // A page whose policy blocks Function throws a non-SyntaxError; that isn't an old browser.
    floorRefused = error instanceof SyntaxError;
  }
  return floorRefused;
}
window.__speedway146EngineBelowFloor = engineBelowFloor;
// A script that fails to compile names the fault in the message (uncaught error) or the stack (failed import).
function parseFailure(message, stack) {
  return (
    String(message || "").indexOf("SyntaxError") > -1 ||
    String(stack || "").indexOf("SyntaxError") > -1
  );
}
// An old browser can't run the app, so show a banner. A banner, not a cover: the prerendered hours,
// directions and phone number still work.
var told = false;
function tellReader() {
  if (told) return;
  told = true;
  var box = document.createElement("div");
  box.setAttribute("role", "status");
  box.style.cssText =
    "box-sizing:border-box;padding:16px 20px;border-bottom:1px solid " +
    "var(--border-default,#e5e7eb);background:var(--bg-default,#ffffff);" +
    "color:var(--fg-default,#111827);font:400 15px/1.5 system-ui,sans-serif;";
  var heading = document.createElement("strong");
  heading.style.cssText = "display:block;font-weight:600;";
  heading.appendChild(
    document.createTextNode("Your Browser Is Out of Date"),
  );
  var body = document.createElement("span");
  body.style.cssText = "display:block;color:var(--fg-muted,#4b5563);";
  body.appendChild(
    document.createTextNode(
      "The site needs a newer browser to run. Everything on this page still reads, and the contact details on it still reach us.",
    ),
  );
  box.appendChild(heading);
  box.appendChild(body);
  function place() {
    if (document.body)
      document.body.insertBefore(box, document.body.firstChild);
  }
  if (document.body) place();
  else document.addEventListener("DOMContentLoaded", place);
}
export function report(kind, message, stack) {
  hold(kind, message, stack);
  // A parse error in a browser too old for the build isn't a site bug, so tell the visitor instead of reporting it.
  // Parse errors in modern browsers and runtime errors still report.
  if (parseFailure(message, stack) && engineBelowFloor()) {
    tellReader();
    return;
  }
  if (sent >= 10) return; // A page stuck in an error loop stops at ten.
  if (isCrawler() || synthetic) return;
  if (recoveredReact.test(String(message || ""))) return;
  if (recoveredReact.test(String(stack || ""))) return;
  if (browserOnly(stack) || browserOnly(message)) return;
  sent += 1;
  try {
    send(
      JSON.stringify({
        site: site,
        kind: kind,
        message: String(message || "Unknown error").slice(0, 1500),
        stack: String(stack || "").slice(0, 4000),
        url: location.href,
        userAgent: navigator.userAgent,
      }),
    );
  } catch (ignored) {}
}
