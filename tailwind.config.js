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
          [50, 100, 200, 300, 500, 600, 700, 800, 900, 950],
        ),
        race: ramp("race", [50, 100, 300, 400, 500, 600, 700]),
        ignite: ramp("ignite", [100, 400, 500, 600, 700]),
        caution: ramp("caution", [100, 700]),

        // Tailwind draws every border that names no colour in gray 200.
        gray: ramp("gray", [200, 300, 400]),
        green: ramp("green", [50, 500, 600, 700]),
        concrete: ramp("concrete", [300]),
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
