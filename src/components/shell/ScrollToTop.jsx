import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/* True until the page the visitor landed on has settled, or they go somewhere else. */
let landing = true;

const loaded = () =>
  document.readyState === "complete"
    ? Promise.resolve()
    : new Promise((done) => addEventListener("load", done, { once: true }));

const nextFrame = () => new Promise((done) => requestAnimationFrame(done));

/* The browser jumps to a landing link's section before the bands above it have their real height, so it
   can stop in the wrong place. The section is placed here, and again once photos and fonts are in.
   Nothing moves after the visitor's own input, which index.html records from the first byte. */
const land = async (section) => {
  const input = window.visitorInput;
  const list = section?.parentElement;
  /* A search in the address can empty the linked topic, and then the list it stood in is the target. */
  const place = () => {
    if (landing && !input?.seen)
      (section.isConnected ? section : list).scrollIntoView({
        behavior: "instant",
      });
  };
  if (section) {
    place();
    await Promise.all([loaded(), document.fonts.ready]);
    await nextFrame();
    await nextFrame();
    place();
  }
  landing = false;
  input?.stop();
};

/* Brings a link's section into view: the one in its hash, or the one a menu link names in its state.
   Rendered beside the page, so it runs once that section exists. The location key changes on every
   visit, so choosing the same link again scrolls again. */
export const HashTarget = () => {
  const { pathname, hash, state, key } = useLocation();
  const named = state?.section;
  useEffect(() => {
    const linked = document.getElementById(hash.slice(1));
    if (landing) land(linked);
    else (linked ?? document.getElementById(named))?.scrollIntoView();
  }, [pathname, hash, named, key]);
  return null;
};

export default function ScrollToTop() {
  const { pathname, key } = useLocation();
  const landedOn = useRef(key);
  const shown = useRef(pathname);
  useEffect(() => {
    if (key !== landedOn.current) landing = false;
    if (pathname === shown.current) return;
    shown.current = pathname;
    window.scrollTo(0, 0);
    // Focus moves to the new page, so a screen reader isn't left at the top of the menu.
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname, key]);
  return null;
}
