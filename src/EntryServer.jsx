import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import AppRoutes from "./components/routes/AppRoutes.jsx";
import ErrorBoundary from "./components/shell/ErrorBoundary.jsx";
import ScrollToTop from "./components/shell/ScrollToTop.jsx";
import { ToastProvider } from "./context/toasts/ToastContext.jsx";
import { ALL_ROUTES } from "./constants/routes/RouteConstants.js";
import { takeHead } from "./utils/seo/HeadSinkUtility.js";

/* Build-time render of one route. Keep this tree identical to main.jsx and App.jsx above the routes, or useId ids
   differ and hydration redraws. The first render starts the lazy imports; the second reaches the real page. */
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
  // The first pass only reached fallbacks, so drop the head it recorded.
  takeHead();
  const html = renderToString(element);
  return { html, head: takeHead() };
}

export { PRERENDER_PATHS } from "./constants/routes/RouteConstants.js";
