const VARIANTS = {
  race: "bg-race-600 text-chalk",
  ignite: "bg-ignite-500 text-asphalt-950",
  caution: "bg-caution-500 text-asphalt-950",
  asphalt: "bg-asphalt-800 text-chalk",
  light: "bg-race-100 text-race-700",
  muted: "bg-asphalt-100 text-asphalt-700",
  chalk: "bg-chalk text-asphalt-900 ring-1 ring-asphalt-200",
};

const SIZES = {
  sm: "px-2 py-0.5 text-sm",
  md: "px-2.5 py-1 text-[0.9375rem]",
  lg: "px-3.5 py-1.5 text-base",
};

const Pill = ({
  children,
  variant = "race",
  size = "md",
  className = "",
  as: As = "span",
}) => (
  <As
    className={`inline-flex items-center gap-1.5 rounded-md font-semibold ${VARIANTS[variant] ?? VARIANTS.race} ${SIZES[size]} ${className}`}
  >
    {children}
  </As>
);

export default Pill;
