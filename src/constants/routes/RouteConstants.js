import { lazy } from "react";
import { withBuildRefresh } from "../../services/routes/ChunkRecoveryService.js";

/* One route table for the client router, the build-time render and the prerender list,
   so they can't drift. `load` lets the build resolve a lazy route before rendering. */
const page = (loader) => {
  const load = withBuildRefresh(loader);
  return { load, Component: lazy(load) };
};

/* Home ships with the shell: most visits land there, and a split would add a round trip. */
export { default as HomeView } from "../../views/home/HomeView.jsx";

export const ROUTES = [
  {
    path: "about",
    prerender: "/about",
    ...page(() => import("../../views/companies/AboutView.jsx")),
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
    ...page(() => import("../../views/companies/ContactView.jsx")),
  },
  {
    path: "faq",
    prerender: "/faq",
    ...page(() => import("../../views/companies/FAQView.jsx")),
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
  { path: "cart", ...page(() => import("../../views/carts/CartView.jsx")) },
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

/* Rendered outside the site chrome. */
export const BARE_ROUTES = [
  { path: "/login", ...page(() => import("../../views/auth/LoginView.jsx")) },
  { path: "/signup", ...page(() => import("../../views/auth/SignupView.jsx")) },
  {
    path: "/success",
    ...page(() => import("../../views/checkout/SuccessView.jsx")),
  },
  {
    path: "/unsubscribe",
    ...page(() => import("../../views/emails/UnsubscribeView.jsx")),
  },
];

export const ALL_ROUTES = [...ROUTES, ...BARE_ROUTES];

/* Every route a crawler indexes gets a prerendered document. */
export const PRERENDER_PATHS = [
  "/",
  ...ROUTES.filter((r) => r.prerender).map((r) => r.prerender),
];
