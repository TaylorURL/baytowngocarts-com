/* Carries TrackDivider's verge onto the section above it, starting at the shadow value the divider ends on.
   Blades come from a fixed seed so server and browser match, then merge into one path per tone. */

const HEIGHT = 22;
const WIDTH = 1440;

const TONES = [
  { tone: 700, width: 2.1, opacity: 1 },
  { tone: 600, width: 1.7, opacity: 0.9 },
  { tone: 500, width: 1.3, opacity: 0.75 },
];

const seeded = (seed) => () => {
  seed = (seed * 1664525 + 1013904223) % 4294967296;
  return seed / 4294967296;
};

const BLADES = (() => {
  const rand = seeded(20260905);
  const runs = TONES.map(() => "");
  for (let x = -8; x < WIDTH + 8; x += 5 + rand() * 7) {
    const length = HEIGHT * (0.35 + rand() * 0.65);
    const lean = (rand() - 0.5) * 11;
    const base = Math.round(x * 10) / 10;
    const bucket = Math.floor(rand() * TONES.length);
    runs[bucket] +=
      `M${base} 0 C ${base + lean * 0.25} ${length * 0.45} ` +
      `${base + lean * 0.7} ${length * 0.78} ${base + lean} ${length} `;
  }
  return runs;
})();

const TurfFringe = ({ className = "" }) => (
  /* Scenery: takes no clicks from the section under it. */
  <div className={`pointer-events-none ${className}`} aria-hidden="true">
    <div className="h-28 bg-gradient-to-b from-asphalt-950/50 to-transparent" />
    <svg
      className="absolute inset-x-0 top-0 h-5 w-full md:h-6"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="none"
      focusable="false"
    >
      <g fill="none" strokeLinecap="round">
        {TONES.map(({ tone, width, opacity }, i) => (
          <path
            key={tone}
            d={BLADES[i]}
            stroke={`var(--color-turf-${tone})`}
            strokeWidth={width}
            opacity={opacity}
            vectorEffect="non-scaling-stroke"
          />
        ))}
      </g>
    </svg>
  </div>
);

export default TurfFringe;
