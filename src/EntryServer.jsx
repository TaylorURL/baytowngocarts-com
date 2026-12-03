import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import AppRoutes from "./components/routes/AppRoutes.jsx";
import ErrorBoundary from "./components/shell/ErrorBoundary.jsx";
import ScrollToTop from "./components/shell/ScrollToTop.jsx";
import { ToastProvider } from "./context/toasts/ToastContext.jsx";
import { ALL_ROUTES } from "./constants/routes/RouteConstants.js";
import { takeHead } from "./utils/seo/HeadSinkUtility.js";

/**
 * Renders one route to markup and head at build time.
 *
 * The tree here is the tree `main.jsx` attaches to it, component for component
 * and sibling for sibling, down to the pieces that draw nothing. `useId` reads
 * a component's position in the tree, so a boundary or a null-rendering
 * sibling standing on one side and not the other hands the same element two
 * different ids; React finds them disagreeing, gives up on the markup it was
 * attaching to and draws the whole page again from an empty root. Every
 * component `main.jsx` and `App.jsx` put above the routes belongs here, in the
 * same order.
 *
 * React.lazy resolves asynchronously, so a first pass only reaches each
 * boundary's fallback. That pass is what starts the imports; awaiting them and
 * rendering again reaches the real page, since a resolved lazy renders
 * synchronously from then on.
 *
 * @returns {Promise<{html: string, head: object|null}>}
 */
export async function render(url) {
  const element = (
    <StrictMode>
      <ErrorBoundary>
        <StaticRouter location={url}>
          <ToastProvider>
            <ScrollToTop />
            <AppRoutes />
          </ToastProvider>
        </StaticRouter>
      </ErrorBoundary>
    </StrictMode>
  );
  renderToString(element);
  await Promise.all(ALL_ROUTES.map((route) => route.load()));
  // The first pass only reached the fallbacks, so whatever head it recorded
  // belongs to no page. Drain it before the real render writes its own.
  takeHead();
  const html = renderToString(element);
  return { html, head: takeHead() };
}

export { PRERENDER_PATHS } from "./constants/routes/RouteConstants.js";
