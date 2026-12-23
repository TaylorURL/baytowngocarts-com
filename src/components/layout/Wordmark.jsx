import { Link } from "react-router-dom";
import { logoSrcSet } from "../../utils/images/ImageUtility.js";

const Wordmark = ({ to, onNavigate }) => {
  const inner = (
    <span className="flex items-center gap-2.5">
      <img
        src="/images/logo.webp"
        srcSet={logoSrcSet("/images/logo.webp", 512)}
        sizes="64px"
        alt=""
        loading="eager"
        width="512"
        height="560"
        className="h-12 w-auto lg:h-14"
      />
      <span className="whitespace-nowrap font-display text-xl leading-none text-chalk xl:text-2xl">
        Speedway 146
      </span>
    </span>
  );

  if (!to) return inner;
  return (
    <Link to={to} onClick={onNavigate} aria-label="Speedway 146 home">
      {inner}
    </Link>
  );
};

export default Wordmark;
