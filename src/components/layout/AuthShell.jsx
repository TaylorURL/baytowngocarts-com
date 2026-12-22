import { Link } from "react-router-dom";
import SplitRail from "@taylorurl/split-rail";
import Wordmark from "./Wordmark.jsx";

/* The pages outside the site's header and footer: sign in, sign up, order placed, unsubscribe. */
const AuthShell = ({ title, description, children, wide = false }) => (
  <div data-theme="concrete" className="flex min-h-dvh flex-col">
    <header data-theme="dark">
      <div className="page-wrap flex h-[var(--header-height)] items-center justify-between gap-4">
        <Wordmark to="/" />
        <Link to="/" className="nav-link">
          Back to the site
        </Link>
      </div>
    </header>

    <main
      id="main"
      tabIndex={-1}
      className={`mx-auto w-full flex-1 px-4 !pt-8 pb-12 lg:!pt-14 ${wide ? "max-w-2xl" : "max-w-md"}`}
    >
      {title ? (
        <div data-theme="light" className="rounded-lg p-6 sm:p-8">
          <h1 className="text-[2.25rem] leading-none">{title}</h1>
          {description && (
            <p className="mt-3 text-lg leading-snug text-[var(--fg-muted)]">
              {description}
            </p>
          )}
          <div className="mt-6">{children}</div>
        </div>
      ) : (
        children
      )}
    </main>

    <footer data-theme="dark">
      <SplitRail version={__BUILD_VERSION__} year={__BUILD_YEAR__} />
    </footer>
  </div>
);

export default AuthShell;
