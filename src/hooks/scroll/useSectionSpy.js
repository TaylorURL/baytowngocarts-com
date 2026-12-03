import { useEffect, useState } from "react";

/* Returns the id of the section crossing the line under the sticky header (lineRef's bottom edge),
   null above the first section, and the last section once scrolled to the bottom. */
export default function useSectionSpy(ids, lineRef) {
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
      const offset = lineRef?.current?.getBoundingClientRect().bottom ?? 0;
      /* An anchor lands its section a little under the line, so count it from there;
         otherwise following a topic's link wouldn't mark it. */
      const padding =
        parseFloat(getComputedStyle(scroller).scrollPaddingTop) || 0;

      let found = null;
      for (const id of list) {
        const node = document.getElementById(id);
        if (!node) continue;
        const margin = parseFloat(getComputedStyle(node).scrollMarginTop) || 0;
        const line = Math.max(offset, padding + margin);
        if (node.getBoundingClientRect().top - line <= 1) found = id;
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
  }, [key, lineRef]);

  return active;
}
