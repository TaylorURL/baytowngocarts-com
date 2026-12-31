import { useEffect, useRef } from "react";

/* Plain anchors, so the page works without script, find-in-page reaches every answer,
   and a topic link can be shared. A sideways bar on phones, a column beside the answers from lg. */

const TopicRail = ({ sections, activeId, emptyIds = [] }) => {
  const listRef = useRef(null);

  /* Moves only the bar: scrollIntoView would also stop a page scroll in progress. */
  useEffect(() => {
    const list = listRef.current;
    const link = list?.querySelector(`[data-topic="${activeId}"]`);
    if (!link) {
      if (list) list.scrollLeft = 0;
      return;
    }
    const bar = list.getBoundingClientRect();
    const box = link.getBoundingClientRect();
    if (box.left < bar.left) list.scrollLeft += box.left - bar.left - 20;
    if (box.right > bar.right) list.scrollLeft += box.right - bar.right + 20;
  }, [activeId]);

  return (
    <nav
      aria-label="FAQ topics"
      className="sticky top-[var(--header-height)] z-docked -mx-[clamp(1.25rem,4vw,3.5rem)] border-b border-[var(--border-default)] bg-[var(--bg-default)] lg:top-[calc(var(--header-height)+2.5rem)] lg:z-base lg:mx-0 lg:self-start lg:border-b-0"
    >
      <ul
        ref={listRef}
        className="flex gap-5 overflow-x-auto px-[clamp(1.25rem,4vw,3.5rem)] [scrollbar-width:none] lg:-ml-5 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 [&::-webkit-scrollbar]:hidden"
      >
        {sections.map(({ id, label }) => {
          const isActive = activeId === id;
          const isEmpty = emptyIds.includes(id);
          /* A topic a search emptied stays on the rail, so topics don't shuffle, but stops being a link. */
          const As = isEmpty ? "span" : "a";
          return (
            <li key={id} className="shrink-0">
              <As
                href={isEmpty ? undefined : `#${id}`}
                data-topic={id}
                aria-current={isActive ? "true" : undefined}
                className={`flex h-12 items-center whitespace-nowrap border-b-4 border-transparent pt-1 font-semibold focus-visible:-outline-offset-2 aria-[current]:border-race-600 lg:border-b-0 lg:border-l-4 lg:pl-4 lg:pt-0 lg:text-lg ${
                  isEmpty
                    ? "text-[var(--fg-muted)] line-through decoration-1"
                    : "hover:border-asphalt-500"
                }`}
              >
                {label}
              </As>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default TopicRail;
