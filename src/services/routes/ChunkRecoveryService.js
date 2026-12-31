/* When a deploy removes the chunk an open tab asks for, reload once per tab instead of showing the error screen.
   The mark records which chunk spent the reload, and only that chunk can release it. */

const RELOAD_MARK = "speedway146:build-refresh";

/* Long enough for a dropped connection to come back, short enough to go unnoticed. */
const RETRY_MS = 400;

/* The error reporter in index.html listens for this name. */
const REFRESH_EVENT = "speedway146:build-refresh";

/* If storage can't be read, treat the reload as spent, or a missing chunk would reload forever. */
function reloadSpent() {
  try {
    return sessionStorage.getItem(RELOAD_MARK) !== null;
  } catch {
    return true;
  }
}

/* Says whether the mark was kept. Without it, the page would reload forever. */
function spendReload(chunk) {
  try {
    sessionStorage.setItem(RELOAD_MARK, chunk);
    return sessionStorage.getItem(RELOAD_MARK) === chunk;
  } catch {
    return false;
  }
}

function releaseReload(chunk) {
  try {
    if (sessionStorage.getItem(RELOAD_MARK) === chunk)
      sessionStorage.removeItem(RELOAD_MARK);
  } catch {
    // sessionStorage can be blocked; then there is no mark to release.
  }
}

/* The built URL of the chunk a loader imports, or "" if it can't be read.
   The loader's import path is relative to this module's own folder. */
function chunkUrl(source) {
  const match = /import\(\s*["']([^"']+)["']/.exec(source);
  if (!match) return "";
  try {
    return new URL(match[1], import.meta.url).href;
  } catch {
    return "";
  }
}

/* Retries under a new URL: the browser caches a failed module import per URL.
   If the URL can't be read, the plain loader is still worth calling. */
function retry(loader, url) {
  return new Promise((resolve) => {
    setTimeout(resolve, RETRY_MS);
  }).then(() => (url ? import(/* @vite-ignore */ `${url}?retry=1`) : loader()));
}

/* Wraps a lazy import: retries a failed chunk once, and reloads the page if the chunk is gone from the build.
   @param {() => Promise<unknown>} loader @returns {() => Promise<unknown>} the same loader with recovery */
export function withBuildRefresh(loader) {
  /* A loader's source text holds its chunk's file name, so it works as a stable id. */
  const chunk = String(loader);
  const arrived = (module) => {
    releaseReload(chunk);
    return module;
  };
  const refresh = (error) => {
    window.dispatchEvent(new Event(REFRESH_EVENT));
    if (reloadSpent() || !spendReload(chunk)) throw error;
    window.location.reload();
    /* The page is reloading, so this promise never settles. */
    return new Promise(() => {});
  };
  /* One failure may just be a dropped request, so retry first.
     Only a chunk that fails twice counts as gone from the build. */
  return () =>
    loader().then(arrived, (error) => {
      if (typeof window === "undefined") throw error;
      return retry(loader, chunkUrl(chunk)).then(arrived, () => refresh(error));
    });
}
