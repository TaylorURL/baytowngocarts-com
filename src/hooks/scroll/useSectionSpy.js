import { useEffect, useState } from "react";

/* Returns the id of the section crossing the line where an anchor lands (the page's scroll padding plus
   the section's own scroll margin), null above the first section, and the last section at the bottom. */
export default function useSectionSpy(ids) {
  const [active, setActive] = useState(null);
  /* The ids array is rebuilt every render, so the effect keys on the joined ids. */
  const key = ids.join("|");

  useEffect(() => {
    const list = key ? key.split("|") : [];
    if (!list.length) {
      setActive(null);
      return;
    }

    let frame = 0;

    const read = () => {
      frame = 0;
      const scroller = document.documentElement;
      const atBottom =
        window.scrollY + window.innerHeight >= scroller.scrollHeight - 2;
      const padding =
        parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;

      let found = null;
      for (const id of list) {
        const node = document.getElementById(id);
        if (!node) continue;
        const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
        if (node.getBoundingClientRect().top - padding - margin <= 1)
          found = id;
        else break;
      }

      if (atBottom) {
        const last = [...list]
          .reverse()
          .find((id) => document.getElementById(id));
        if (last) found = last;
      }

      setActive(found);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };

    read();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [key]);

  return active;
}
