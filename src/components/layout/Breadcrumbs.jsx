import { Link } from "react-router-dom";
import Icon from "../ui/Icon.jsx";

const LINK =
  "inline-flex min-h-6 items-center text-[var(--fg-muted)] hover:underline";

/* RouteMeta emits the BreadcrumbList markup from the same crumbs, so page and search result agree. */
const Breadcrumbs = ({ crumbs, className = "" }) => {
  if (!crumbs || crumbs.length === 0) return null;
  return (
    <nav aria-label="Breadcrumb" className={`text-[0.9375rem] ${className}`}>
      <ol className="flex flex-wrap items-center gap-1.5">
        <li>
          <Link to="/" className={LINK}>
            Home
          </Link>
        </li>
        {crumbs.map((crumb, index) => (
          <li key={crumb.path} className="flex items-center gap-1.5">
            <Icon
              name="chevron-right"
              className="h-3 w-3 text-[var(--fg-muted)]"
            />
            {index === crumbs.length - 1 ? (
              <span className="font-semibold" aria-current="page">
                {crumb.name}
              </span>
            ) : (
              <Link to={crumb.path} className={LINK}>
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

export default Breadcrumbs;
