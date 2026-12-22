/** @type {import('tailwindcss').Config} */
// Colours come from the CSS vars in Theme.css. The function form keeps `/opacity` modifiers
// working; a plain var() string makes Tailwind silently drop utilities like `bg-asphalt-950/80`.
const withAlpha =
  (cssVar) =>
  ({ opacityValue }) =>
    opacityValue === undefined
      ? `var(${cssVar})`
      : `color-mix(in srgb, var(${cssVar}) calc(${opacityValue} * 100%), transparent)`;

const ramp = (name, stops) =>
  Object.fromEntries(stops.map((s) => [s, withAlpha(`--color-${name}-${s}`)]));

export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      maxWidth: { measure: "var(--measure)" },
      fontFamily: {
        display: [
          '"Speedway Display"',
          '"Speedway Display Fallback"',
          "system-ui",
          "sans-serif",
        ],
        sans: [
          "Barlow",
          '"Barlow Fallback"',
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "sans-serif",
        ],
      },
      letterSpacing: { speedway: "0.22em" },
      transitionTimingFunction: {
        snap: "var(--ease-snap)",
      },
      transitionDuration: {
        base: "200ms",
      },
      // Named, widely spaced layers, so a new one can go between two others without renumbering.
      zIndex: {
        base: "0",
        raised: "10",
        docked: "40",
        header: "50",
        drawer: "60",
        overlay: "70",
        toast: "80",
      },
      colors: {
        asphalt: ramp(
          "asphalt",
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
        ),
        race: ramp(
          "race",
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
        ),
        ignite: ramp("ignite", [100, 300, 400, 500, 600, 700]),
        caution: ramp("caution", [100, 300, 400, 500, 700]),

        gray: ramp(
          "gray",
          [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950],
        ),
        amber: {
          400: withAlpha("--color-caution-400"),
          500: withAlpha("--color-caution-500"),
        },
        turf: ramp("turf", [300, 400, 500, 600, 700]),
        green: ramp("green", [50, 200, 500, 600, 700]),
        royal: ramp("royal", [200, 600, 700, 800, 900]),
        concrete: ramp("concrete", [200, 300]),
        silver: {
          light: withAlpha("--color-silver-light"),
          DEFAULT: withAlpha("--color-silver"),
          dark: withAlpha("--color-silver-dark"),
        },
        chalk: withAlpha("--color-chalk"),
        white: withAlpha("--color-white"),
        black: withAlpha("--color-black"),
      },
      boxShadow: {
        race: "var(--shadow-race)",
        track: "var(--shadow-track)",
        lift: "var(--shadow-lift)",
      },
      borderRadius: {
        sm: "var(--radius-sm)",
        md: "var(--radius-md)",
        lg: "var(--radius-lg)",
      },
    },
  },
  plugins: [],
};
