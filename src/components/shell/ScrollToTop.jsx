import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

const FIELD = "input, select, textarea, [contenteditable]";

/* True until the visitor's first navigation. The page they landed on may have been read, scrolled
   or typed in for seconds before the scripts arrive, so nothing here may move it. */
let landing = true;

/* The browser reaches a section in the served page by itself; one drawn later still needs the scroll. */
const isUntouched = () =>
  window.scrollY === 0 && !document.activeElement?.matches(FIELD);

/* Brings a link's section into view. Rendered beside the page, so it runs once that section exists.
   The location key changes on every visit, so choosing the same link again scrolls again. */
export const HashTarget = () => {
  const { pathname, hash, key } = useLocation();
  useEffect(() => {
    if (!hash || (landing && !isUntouched())) return;
    document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash, key]);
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
