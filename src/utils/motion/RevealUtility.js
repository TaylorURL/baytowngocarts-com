/* Fades in elements marked `data-aos="fade"` (optional `data-aos-delay` in ms). The hiding styles
   need a class this file sets, so without script everything shows; every failure removes that class. */

const SELECTOR = "[data-aos]";
const REVEALED = "aos-animate";
/* An attribute, not a class: it is written during hydration, which rewrites classes it didn't render. */
const SHOWN = "data-aos-shown";
/* A section counts as arriving once its top is 100px inside the viewport. */
const MARGIN = "0px 0px -100px 0px";
/* How long the observer has to deliver before everything is shown anyway. */
const PATIENCE_MS = 1500;

export function startReveals() {
  const root = document.documentElement;

  if (
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  let observer = null;
  let tree = null;
  let fold = 0;
  let frame = 0;
  let timer = 0;
  let open = false;
  let handed = false;
  let delivered = false;

  const waiting = (el) =>
    !el.classList.contains(REVEALED) && !el.hasAttribute(SHOWN);

  const onScreen = (box) =>
    box.bottom > 0 && box.top < (window.innerHeight || root.clientHeight);

  /* A section skipped by `content-visibility: auto` is below the fold, so don't measure it
     (that would force its layout). Engines without `checkVisibility` measure as before. */
  const skipped = (el) =>
    typeof el.checkVisibility === "function" &&
    el.checkVisibility() &&
    !el.checkVisibility({ contentVisibilityAuto: true });

  /* What the first screen already shows stays visible, never faded in. Read from the document each time,
     because a client render can replace the nodes. */
  const settle = () => {
    frame = 0;
    const pending = [];
    for (const el of document.querySelectorAll(SELECTOR)) {
      if (!waiting(el)) continue;
      if (skipped(el)) {
        observer.observe(el);
        handed = true;
      } else {
        pending.push(el);
      }
    }
    /* Measure every box before writing any mark, to avoid repeated layout. */
    const boxes = pending.map((el) => el.getBoundingClientRect());
    const scrolled = window.scrollY;
    pending.forEach((el, index) => {
      if (boxes[index].top + scrolled < fold) {
        el.setAttribute(SHOWN, "");
      } else {
        observer.observe(el);
        handed = true;
      }
    });
    arm();
  };

  const schedule = () => {
    if (open || frame) return;
    frame = requestAnimationFrame(settle);
  };

  const arm = () => {
    if (open || document.visibilityState === "hidden") return;
    if (timer) clearTimeout(timer);
    timer = setTimeout(audit, PATIENCE_MS);
  };

  /* Shows everything if the observer reported nothing, and shows anything on screen that is still hidden. */
  const audit = () => {
    timer = 0;
    const dead = handed && !delivered;
    const stuck =
      dead ||
      [...document.querySelectorAll(SELECTOR)].some(
        (el) => waiting(el) && onScreen(el.getBoundingClientRect()),
      );
    if (stuck) release();
  };

  const release = () => {
    open = true;
    root.classList.remove("js-reveal");
    observer.disconnect();
    tree.disconnect();
    if (timer) clearTimeout(timer);
    timer = 0;
  };

  const begin = () => {
    fold = window.innerHeight || root.clientHeight;

    observer = new IntersectionObserver(
      (entries) => {
        delivered = true;
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const { aosDelay } = entry.target.dataset;
          entry.target.style.transitionDelay = aosDelay ? `${aosDelay}ms` : "";
          entry.target.classList.add(REVEALED);
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: MARGIN },
    );

    /* Marked before the hiding class lands, so nothing on screen flashes to zero. */
    settle();
    root.classList.add("js-reveal");

    /* New and replaced sections arrive as mutations, handled in one batched pass. */
    tree = new MutationObserver(schedule);
    tree.observe(document.body, { childList: true, subtree: true });
  };

  /* Hidden tabs run no transitions or observer callbacks, so nothing is hidden until the page is visible. */
  document.addEventListener("visibilitychange", () => {
    if (open || document.visibilityState === "hidden") {
      if (timer) clearTimeout(timer);
      timer = 0;
      return;
    }
    if (observer) schedule();
    else begin();
  });

  if (document.visibilityState !== "hidden") begin();
}
