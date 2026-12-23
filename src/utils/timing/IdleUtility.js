/* Runs `run` after load, first paint and an idle moment, for work the arriving page doesn't need.
   `timeout` caps the idle wait. Returns a cancel function. */
export function whenSettled(run, timeout = 2000) {
  let idle;
  let spare;
  let paintTimer;
  let observer;
  let painted = false;
  let loaded = document.readyState === "complete";

  const queue = () => {
    if (!painted || !loaded) return;
    if (typeof window.requestIdleCallback === "function") {
      idle = window.requestIdleCallback(run, { timeout });
    } else {
      spare = setTimeout(run, 0);
    }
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
    if (spare !== undefined) clearTimeout(spare);
    if (paintTimer !== undefined) clearTimeout(paintTimer);
  };
}
