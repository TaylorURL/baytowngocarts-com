import { lazy } from "react";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";

/*
 * One route table, read by three things: the client router, the build-time
 * render, and the prerender step that decides which documents to write. A
 * route added here reaches all three; a route added to only one of them is the
 * bug this table exists to prevent.
 *
 * `load` is kept beside the component because a build-time render has to be
 * able to resolve a lazy route before it can render past the fallback.
 */
const page = (loader) => {
  const load = withBuildRefresh(loader);
  return { load, Component: lazy(load) };
};

/* The home page ships with the shell: it is where most arrivals land, and a
   split there costs a round trip before anything paints. */
export { default as HomeView } from "../../views/home/HomeView.jsx";

export const ROUTES = [
  {
    path: "about",
    prerender: "/about",
    ...page(() => import("../../views/company/AboutView.jsx")),
  },
  {
    path: "pricing",
    prerender: "/pricing",
    ...page(() => import("../../views/pricing/PricingView.jsx")),
  },
  {
    path: "events",
    prerender: "/events",
    ...page(() => import("../../views/events/EventsView.jsx")),
  },
  {
    path: "contact",
    prerender: "/contact",
    ...page(() => import("../../views/company/ContactView.jsx")),
  },
  {
    path: "faq",
    prerender: "/faq",
    ...page(() => import("../../views/company/FAQView.jsx")),
  },
  {
    path: "privacy",
    prerender: "/privacy",
    ...page(() => import("../../views/legal/PrivacyView.jsx")),
  },
  {
    path: "terms",
    prerender: "/terms",
    ...page(() => import("../../views/legal/TermsView.jsx")),
  },
  {
    path: "dashboard",
    ...page(() => import("../../views/accounts/PurchasesView.jsx")),
  },
  { path: "cart", ...page(() => import("../../views/checkout/CartView.jsx")) },
  {
    path: "purchase/:orderId",
    ...page(() => import("../../views/accounts/PurchaseDetailsView.jsx")),
  },
  {
    path: "staff",
    ...page(() => import("../../views/staff/StaffPanelView.jsx")),
  },
  {
    path: "traffic",
    ...page(() => import("../../views/staff/TrafficView.jsx")),
  },
  { path: "*", ...page(() => import("../../views/errors/NotFoundView.jsx")) },
];

/* These render outside the site chrome, so they sit beside the layout
   rather than inside it. */
export const BARE_ROUTES = [
  { path: "/login", ...page(() => import("../../views/auth/LoginView.jsx")) },
  { path: "/signup", ...page(() => import("../../views/auth/SignupView.jsx")) },
  {
    path: "/success",
    ...page(() => import("../../views/checkout/SuccessView.jsx")),
  },
  {
    path: "/unsubscribe",
    ...page(() => import("../../views/email/UnsubscribeView.jsx")),
  },
];

export const ALL_ROUTES = [...ROUTES, ...BARE_ROUTES];

/** The routes the build writes a document for: everything a crawler indexes. */
export const PRERENDER_PATHS = [
  "/",
  ...ROUTES.filter((r) => r.prerender).map((r) => r.prerender),
];
