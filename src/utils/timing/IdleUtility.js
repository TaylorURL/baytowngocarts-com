/* How long the first screen stays still after the first idle moment; long enough for a slow phone to finish loading. */
const QUIET_MS = 3000;

/* Runs `run` after load, first paint and an idle moment, for work the arriving page doesn't need.
   `timeout` caps the idle wait. Returns a cancel function. */
export function whenSettled(run, timeout = 2000) {
  return wait(run, timeout, 0);
}

/* Like whenSettled, but waits for a second idle moment after a quiet stretch,
   for work that would repaint the first screen. Returns a cancel function. */
export function whenStill(run, timeout = 2000) {
  return wait(run, timeout, QUIET_MS);
}

function wait(run, timeout, quietMs) {
  let idle;
  let quiet;
  let spare;
  let paintTimer;
  let observer;
  let painted = false;
  let loaded = document.readyState === "complete";

  const whenSpare = (then) => {
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(then, { timeout });
    } else {
      spare = setTimeout(then, 0);
    }
  };

  const queue = () => {
    if (!painted || !loaded) return;
    if (!quietMs) {
      whenSpare(run);
      return;
    }
    whenSpare(() => {
      idle = undefined;
      spare = undefined;
      quiet = setTimeout(() => {
        quiet = undefined;
        whenSpare(run);
      }, quietMs);
    });
  };
  const onLoad = () => {
    loaded = true;
    queue();
  };
  const onPaint = () => {
    if (painted) return;
    painted = true;
    if (observer) observer.disconnect();
    queue();
  };

  // Also wait for first contentful paint: on a slow device load can fire while the screen is blank.
  // The timeout is the ceiling if the observer is missing.
  try {
    observer = new PerformanceObserver((list) => {
      if (list.getEntriesByName("first-contentful-paint").length) onPaint();
    });
    observer.observe({ type: "paint", buffered: true });
    paintTimer = setTimeout(onPaint, timeout);
  } catch {
    onPaint();
  }

  if (loaded) queue();
  else window.addEventListener("load", onLoad, { once: true });

  return () => {
    window.removeEventListener("load", onLoad);
    if (observer) observer.disconnect();
    if (idle !== undefined) window.cancelIdleCallback(idle);
    if (quiet !== undefined) clearTimeout(quiet);
    if (spare !== undefined) clearTimeout(spare);
    if (paintTimer !== undefined) clearTimeout(paintTimer);
  };
}
