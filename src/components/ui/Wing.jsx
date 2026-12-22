/* A painted kart wing: a big figure with its caption, on a board tilted at the one site-wide rake.
   Captions stay short; body text never goes on a wing. */

const PAINT = {
  red: "wing-red",
  blue: "wing-blue",
  white: "wing-white",
  black: "wing-black",
};

const SIZES = { hero: "wing-hero", md: "wing-md", lg: "wing-lg" };

const Wing = ({
  figure,
  unit,
  title,
  note,
  tone = "red",
  size = "md",
  settles = false,
  className = "",
}) => (
  <div
    className={`wing ${PAINT[tone]} ${SIZES[size]} ${settles ? "wing-settles" : ""} ${className}`}
  >
    <span className="wing-end" aria-hidden="true" />
    <div className="wing-face">
      <svg
        className="wing-paint"
        viewBox="0 0 400 130"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path className="wing-sweep" d="M0 88C70 128 210 116 400 92V130H0Z" />
        <path className="wing-line" d="M0 97C80 136 220 122 400 100V130H0Z" />
        <path className="wing-base" d="M0 107C90 140 230 128 400 108V130H0Z" />
      </svg>
      <p className="wing-figure">
        {figure}
        {unit && <span className="wing-unit">{unit}</span>}
      </p>
      <p className="wing-copy">
        <span className="wing-title">{title}</span>
        {note && <span className="wing-note">{note}</span>}
      </p>
    </div>
  </div>
);

export default Wing;
