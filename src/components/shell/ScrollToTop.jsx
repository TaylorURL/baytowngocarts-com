import { useEffect } from "react";
import { useLocation } from "react-router-dom";
export default function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
    // Focus moves to the new page, so a screen reader isn't left at the top of the menu.
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname]);
  return null;
}
