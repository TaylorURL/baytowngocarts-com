import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import App from "./App.jsx";
import "./styles/fonts.css";
import "./styles/Theme.css";
import "./styles/index.css";
import ErrorBoundary from "./components/shell/ErrorBoundary.jsx";
import { startFontWeights } from "./services/fonts/FontService.js";
import { startReveals } from "./utils/motion/RevealUtility.js";
import { PRERENDER_PATHS } from "./constants/routes/RouteConstants.js";
const root = document.getElementById("root");

/* If something else rewrites the DOM (translation, injected scripts), React's commit throws;
   the page is redrawn from an empty root once only, so it can't loop. */
let spent = false;
const redraw = () => {
  if (spent) return;
  spent = true;
  try {
    mounted?.unmount();
  } catch {
    // A torn root can't always unmount itself; the container is emptied either way.
  }
  root.textContent = "";
  createRoot(root).render(tree);
};

const tree = (
  <StrictMode>
    <ErrorBoundary onDetached={redraw}>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
let mounted = null;

/* Hydrate only on a prerendered path, never just because the root has markup. In-app browsers
   (Facebook, Instagram, Line) change the markup first and break hydration, so they render fresh. */
const currentPath = location.pathname.replace(/\/+$/, "") || "/";
const isPrerendered = PRERENDER_PATHS.includes(currentPath);
const ua = navigator.userAgent || "";
const rewritesMarkup = /\bFBAN\/|\bFBAV\/|\bFB_IAB\b|Instagram|Line\//.test(ua);
if (isPrerendered && root.firstChild && !rewritesMarkup) {
  mounted = hydrateRoot(root, tree);
} else {
  if (root.firstChild) root.textContent = "";
  mounted = createRoot(root);
  mounted.render(tree);
}

startFontWeights();
startReveals();
