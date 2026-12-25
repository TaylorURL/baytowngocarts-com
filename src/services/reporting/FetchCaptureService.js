import { endpoint, report } from "./ErrorReportService.js";

// Third-party fetch failures (often blocked by privacy tools) aren't the site's to fix.
// Only the site's own origin and its Supabase backend are reported.
function firstParty(url) {
  if (typeof url !== "string" || !url) return false;
  if (url.charAt(0) === "/" && url.charAt(1) !== "/") return true;
  if (
    url === location.origin ||
    url.indexOf(location.origin + "/") === 0
  )
    return true;
  var match = url.match(/^https?:\/\/([^/]+)/);
  if (!match) return false;
  return /\.supabase\.(?:co|in)$/i.test(match[1]);
}
if (window.fetch) {
  var originalFetch = window.fetch;
  window.fetch = function (input, init) {
    var target =
      typeof input === "string" ? input : (input && input.url) || "";
    // Reports about the reporter's own request would loop, so the endpoint passes through unwrapped.
    if (target.indexOf(endpoint) === 0)
      return originalFetch.apply(window, arguments);
    // Keepalive requests (the traffic write on exit) may be dropped by the browser, so their failures aren't reported.
    var keepalive = false;
    try {
      if (init && init.keepalive) keepalive = true;
      else if (input && typeof input === "object" && input.keepalive)
        keepalive = true;
    } catch (ignored) {}
    // The stylesheet recovery's cache-busting check; its failure is already held, so skip it here.
    var probe = false;
    try {
      if (init && init.speedway146Probe) probe = true;
    } catch (ignored) {}
    return originalFetch.apply(window, arguments).then(
      function (response) {
        if (response.status >= 500 && !probe && firstParty(target))
          report(
            "http",
            "HTTP " + response.status + " from " + target.split("?")[0],
          );
        return response;
      },
      function (error) {
        if (!keepalive && !probe && firstParty(target)) {
          report(
            "network",
            (error && error.message ? error.message : String(error)) +
              " fetching " +
              target.split("?")[0],
          );
        }
        throw error;
      },
    );
  };
}
