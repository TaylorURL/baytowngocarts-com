import { useEffect } from "react";
import { whenSettled } from "../../utils/timing/IdleUtility.js";
/* How long a page view waits on the geo lookup before writing without it. */
const GEO_LOOKUP_TIMEOUT_MS = 2000;
/* Crawlers aren't counted: they pollute site_traffic, and their cancelled requests
   show up as errors in the reporter. */
const CRAWLER_UA =
  /bot\b|crawler|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot|discordbot|linkedinbot|petalbot|semrushbot|ahrefsbot|mj12bot|baiduspider|applebot|yandex|duckduckbot|chatgpt|perplexity|claudebot|gptbot|amazonbot|meta-externalagent|headlesschrome/i;
const isCrawler = () => {
  try {
    return CRAWLER_UA.test(navigator.userAgent || "");
  } catch {
    return false;
  }
};
/* PageSpeed runs use a phone user agent but always add a unique `psi=` parameter.
   The error reporter skips the same visits. */
const isMeasurement = () => {
  try {
    return /[?&]psi=/.test(window.location.search);
  } catch {
    return false;
  }
};
/* City and country are extras, so the lookup has a deadline and never holds up the write.
   @returns {Promise<object|null>} ipapi.co payload, or null if it did not arrive in time */
const readGeoData = () =>
  Promise.race([
    fetch("https://ipapi.co/json/")
      .then((response) => (response.ok ? response.json() : null))
      .catch(() => null),
    new Promise((resolve) => {
      setTimeout(resolve, GEO_LOOKUP_TIMEOUT_MS, null);
    }),
  ]);
/* Skips staff routes. Sent with `keepalive` so it finishes after the page closes; `view` is shared by
   both callers so a page view is written once. Call it before the page goes, not while it's closing. */
const logPageView = async (
  pathname,
  view = { written: false },
  enrich = true,
) => {
  if (
    pathname === "/traffic" ||
    pathname === "/staff" ||
    pathname.startsWith("/purchase")
  ) {
    return;
  }
  if (isCrawler() || isMeasurement()) return;
  if (view.written) return;
  /* A visitor on the way out isn't held for the lookup; the record is still worth writing. */
  const geoData = enrich ? await readGeoData() : null;
  if (view.written) return;
  view.written = true;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
  try {
    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/rest/v1/site_traffic`,
      {
        method: "POST",
        keepalive: true,
        headers: {
          "Content-Type": "application/json",
          apikey: anonKey,
          Authorization: `Bearer ${anonKey}`,
          Prefer: "return=minimal",
        },
        body: JSON.stringify({
          page_path: pathname,
          user_agent: navigator.userAgent,
          referrer: document.referrer || null,
          screen_width: window.screen.width,
          screen_height: window.screen.height,
          city: geoData?.city || null,
          region: geoData?.region || null,
          country: geoData?.country_name || null,
          country_code: geoData?.country_code || null,
          latitude: geoData?.latitude || null,
          longitude: geoData?.longitude || null,
          timestamp: new Date().toISOString(),
        }),
      },
    );
    if (!response.ok) {
      console.error(`Page view write rejected: HTTP ${response.status}`);
    }
  } catch {
    // A lost page view from someone leaving isn't worth reporting.
  }
};
/* Logs one page view per route visited, including returns to a route already seen. */
export const useTrafficLogger = (pathname) => {
  useEffect(() => {
    /* Written once the page has arrived: the geo lookup's new connection would slow the hero photo. */
    const view = { written: false };
    const waiting = whenSettled(() => logPageView(pathname, view));
    /* Leaving during that wait writes the view right away, without the geo lookup. */
    const leaving = () => logPageView(pathname, view, false);
    window.addEventListener("pagehide", leaving);
    return () => {
      waiting();
      window.removeEventListener("pagehide", leaving);
    };
  }, [pathname]);
};
