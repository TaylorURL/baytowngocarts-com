import { useEffect, useRef } from "react";

/* Plain anchors, so the page works without script, find-in-page reaches every answer,
   and a topic link can be shared. */

const TopicRail = ({ sections, activeId, emptyIds = [], railRef }) => {
  const listRef = useRef(null);

  /* Below lg the rail scrolls sideways. `nearest` keeps it still while the active item is already in view. */
  useEffect(() => {
    if (!activeId || !listRef.current) return;
    const link = listRef.current.querySelector(`[data-topic="${activeId}"]`);
    link?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [activeId]);

  return (
    <div
      ref={railRef}
      className="sticky top-[var(--header-height)] z-docked border-b border-asphalt-200"
      data-theme="light"
    >
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <nav aria-label="FAQ topics">
          <ul
            ref={listRef}
            className="-mx-1 flex items-stretch gap-6 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                    className="group relative flex h-11 items-center whitespace-nowrap focus-visible:outline-none"
                  >
                    <span
                      className={`font-display text-sm uppercase leading-none tracking-speedway transition-colors duration-fast ease-snap group-focus-visible:underline group-focus-visible:decoration-2 group-focus-visible:underline-offset-4 ${
                        isEmpty
                          ? "text-asphalt-400"
                          : isActive
                            ? "text-race-600"
                            : "text-asphalt-500 group-hover:text-asphalt-900"
                      }`}
                    >
                      {label}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 left-1/2 h-[3px] w-full origin-center -translate-x-1/2 rounded-pill bg-race-600 transition-transform duration-slow ease-snap ${
                        isActive
                          ? "scale-x-100"
                          : isEmpty
                            ? "scale-x-0"
                            : "scale-x-0 group-hover:scale-x-50"
                      }`}
                    />
                  </As>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </div>
  );
};

export default TopicRail;
