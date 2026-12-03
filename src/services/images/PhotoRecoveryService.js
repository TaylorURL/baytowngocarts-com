/* Shared by every photo: a failed image is asked for again under a new URL,
   because /images is cached for a year and the browser would replay the failure. */

/* How many times a photo is asked for before the page gives up. */
export const PHOTO_ATTEMPTS = 2;

/* The same candidates under a new URL, so the browser can't reuse the failed answer. */
export const retrySrcSet = (set, attempt) =>
  set.replace(/\.webp /g, `.webp?attempt=${attempt} `);

/* Tells the error reporter a held photo failure recovered, so it isn't reported.
   Sends the candidate that loaded, since failures are held per candidate URL. */
export const announceRecovered = (url) => {
  try {
    window.dispatchEvent(
      new CustomEvent("speedway146:asset-recovered", { detail: { url } }),
    );
  } catch {
    /* If it can't announce, the held failure expires and gets reported. */
  }
};
