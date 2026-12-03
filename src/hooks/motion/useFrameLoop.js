import { useEffect, useRef, useState } from "react";

/* False while the tab is hidden or the element is off screen, so loops don't compete with interaction.
   @param {{current: Element|null}} ref - the element the loop draws into */
export default function useFrameLoop(ref) {
  const [onScreen, setOnScreen] = useState(true);
  const stateRef = useRef({ visible: true, intersecting: true });

  useEffect(() => {
    const state = stateRef.current;
    const settle = () => setOnScreen(state.visible && state.intersecting);

    const onVisibility = () => {
      state.visible = document.visibilityState !== "hidden";
      settle();
    };
    document.addEventListener("visibilitychange", onVisibility);

    let observer;
    const node = ref.current;
    if (node) {
      observer = new IntersectionObserver(
        ([entry]) => {
          state.intersecting = entry.isIntersecting;
          settle();
        },
        { rootMargin: "200px" },
      );
      observer.observe(node);
    }

    onVisibility();

    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      observer?.disconnect();
    };
  }, [ref]);

  return onScreen;
}
