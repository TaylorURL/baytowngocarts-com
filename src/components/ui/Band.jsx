/* A full-width band in one of the track's surfaces: night sky, floodlit concrete or royal blue paint. */

const SURFACES = { night: "dark", concrete: "concrete", royal: "royal" };

const Band = ({
  surface = "night",
  labelledBy,
  className = "py-14 lg:py-28",
  children,
}) => (
  <section
    data-theme={SURFACES[surface]}
    aria-labelledby={labelledBy}
    className={`relative overflow-hidden ${className}`}
  >
    {children}
  </section>
);

export default Band;
