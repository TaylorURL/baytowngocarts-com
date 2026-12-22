import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/* Brings a link's section into view. Rendered beside the page, so it runs once that section exists. */
export const HashTarget = () => {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [pathname, hash]);
  return null;
};

export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    // Focus moves to the new page, so a screen reader isn't left at the top of the menu.
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}
