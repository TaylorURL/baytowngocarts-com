/* Hand-drawn icons, no library. New paths must match: 24x24 box, no fill, 1.75 stroke, round caps.
   They use currentColor and size like any inline SVG. */

const SVG_PROPS = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

const PATHS = {
  "arrow-left": "M20 12H5M11 19l-7-7 7-7",
  "chevron-down": "M5 9l7 7 7-7",
  "chevron-right": "M9 6l7 6-7 6",

  close: "M6 6l12 12M18 6L6 18",
  menu: "M4 7h16M4 12h16M4 17h16",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  search: "M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14zM16 16l5 5",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z M12 9.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z",
  "eye-off":
    "M3 3l18 18 M10.6 6.2A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17.7 17.7 0 0 1-3 3.5 M6.3 7.5A18 18 0 0 0 2 12s3.5 6 10 6c1 0 2-.1 2.9-.4 M9.9 9.9a3 3 0 0 0 4.2 4.2",

  check: "M5 12l4.5 4.5L20 6",
  "check-circle": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M8 12l3 3 5-5.5",
  "alert-circle": "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 8v5 M12 16h.01",

  clock: "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M12 7v5l3.5 2",
  calendar:
    "M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M4 10h16 M9 3v4 M15 3v4",

  "map-pin":
    "M12 22s-7-6.4-7-12.5A7 7 0 0 1 12 2.5a7 7 0 0 1 7 7C19 15.6 12 22 12 22z M12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  mail: "M3 6.5h18v11H3z M3 7l9 7 9-7",
  globe:
    "M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z M3 12h18 M12 3a13.5 13.5 0 0 1 0 18 M12 3a13.5 13.5 0 0 0 0 18",

  "shopping-cart":
    "M3 4h2.5L7 16h11.5L21 7H7 M9 21a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z M17 21a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z",
  "shopping-bag":
    "M5 7h14l-1.2 13.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 7z M9 7V5a3 3 0 0 1 6 0v2",
  "dollar-sign":
    "M12 2v20 M17 6.5C15 5 13.5 4.5 12 4.5c-3 0-4 2-4 3.2 0 4 8 2.6 8 6.8 0 1.2-1 3.5-4 3.5-1.7 0-3.5-.7-5-2.3",

  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7",
  users:
    "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M2 21c0-3.6 3.1-6 7-6s7 2.4 7 6 M17 4a3 3 0 1 1 0 6 M22 19c0-2.6-1.5-4.5-4-5.5",
  "log-out": "M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4 M14 12H4 M8 8l-4 4 4 4",
  shield:
    "M12 3l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10V6l8-3z M9 12.5l2.2 2.2L15.5 10",

  "bar-chart": "M4 21V10 M10 21V4 M16 21v-8 M22 21v-5",
  "trending-up": "M3 17l6-6 4 4 8-9 M14 6h7v7",
  activity: "M3 12h4l3-9 4 18 3-9h4",
  monitor: "M3 5h18v11H3z M3 5h18v11H3z M9 20h6 M12 16v4",
  pointer: "M5 3l3.5 18 4-7 7-3.5L5 3z",

  // Social icons are redrawn, not imported, so the set stays consistent.
  facebook:
    "M14 7h2V4h-3a3 3 0 0 0-3 3v2H8v3h2v8h3v-8h2.5l.5-3H13V7.5A.5.5 0 0 1 13.5 7H14z",
  instagram: "M5 5h14v14H5z M16 8.01v.01 M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8z",
  tiktok: "M16 3v9.5a4 4 0 1 1-4-4M16 3a4 4 0 0 0 4 4",
};

const Icon = ({ name, className = "", ...rest }) => {
  const d = PATHS[name];
  if (!d) {
    if (import.meta.env.DEV) {
      console.warn(`Icon: unknown name "${name}"`);
    }
    return null;
  }
  const paths = d.split(/\s(?=M)/);
  return (
    <svg {...SVG_PROPS} className={className} aria-hidden="true" {...rest}>
      {paths.map((segment, i) => (
        <path key={i} d={segment} />
      ))}
    </svg>
  );
};

export default Icon;
