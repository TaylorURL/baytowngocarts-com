import { Link } from "react-router-dom";

/* `to` renders a router link and `href` an anchor. Never wrap a <button> in a link:
   the anchor collapses to one text line and the tap target is wrong. */

const BASE =
  "font-sans font-semibold leading-none rounded-md button-hover inline-flex items-center justify-center gap-2 select-none whitespace-nowrap";

const VARIANTS = {
  primary: "bg-race-600 text-chalk hover:bg-race-700",
  secondary: "bg-asphalt-800 text-chalk hover:bg-asphalt-700",
  outline:
    "border-2 border-race-600 text-race-700 hover:bg-race-600 hover:text-chalk",
  light: "bg-chalk text-asphalt-950 hover:bg-asphalt-200",
  outlineLight:
    "border-2 border-chalk text-chalk hover:bg-chalk hover:text-asphalt-950",
  ignite: "bg-ignite-500 text-asphalt-950 hover:bg-ignite-400",
  ghost: "text-asphalt-700 hover:bg-asphalt-100/60 hover:text-asphalt-900",
};

const SIZES = {
  sm: "min-h-11 px-5 text-base",
  md: "min-h-[3.25rem] px-6 text-lg",
  lg: "min-h-14 px-8 text-lg",
  xl: "min-h-16 px-10 text-xl",
};

const Button = ({
  children,
  variant = "primary",
  size = "md",
  fullWidth = false,
  onClick,
  className = "",
  disabled = false,
  type = "button",
  to,
  href,
  ...rest
}) => {
  const widthClass = fullWidth ? "w-full" : "";
  const disabledClass = disabled
    ? "opacity-50 cursor-not-allowed pointer-events-none"
    : "";
  const classes = `${BASE} ${VARIANTS[variant] ?? VARIANTS.primary} ${SIZES[size]} ${widthClass} ${disabledClass} ${className}`;

  if (to) {
    return (
      <Link to={to} onClick={onClick} className={classes} {...rest}>
        {children}
      </Link>
    );
  }

  if (href) {
    return (
      <a href={href} onClick={onClick} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      {...rest}
    >
      {children}
    </button>
  );
};

export default Button;
