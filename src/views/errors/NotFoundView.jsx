import Button from "../../components/ui/Button.jsx";
import Wing from "../../components/ui/Wing.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Page Not Found | Speedway 146 Baytown",
  description:
    "That page is not on our track. Head back to the pit lane for racing prices, party bookings and opening hours at Speedway 146 in Baytown.",
  canonical: "/404",
  robots: "noindex, follow",
  crumbs: [{ name: "Page Not Found", path: "/404" }],
  openGraph: {
    "og:title": "Page Not Found | Speedway 146 Baytown",
    "og:description":
      "That page is not on our track. Head back to the pit lane for racing prices, party bookings and opening hours at Speedway 146 in Baytown.",
    "og:url": SITE_URL + "/404",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const NotFoundView = () => (
  <>
    <RouteMeta metadata={metadata} />
    <section data-theme="concrete" className="relative overflow-hidden">
      <div className="page-wrap grid items-center gap-8 py-14 lg:min-h-[34rem] lg:grid-cols-2 lg:gap-20 lg:py-20">
        <Wing
          settles
          tone="black"
          size="lg"
          figure="404"
          title="Wrong turn"
          note="Page not found"
        />
        <div>
          <h1 className="text-section">That page isn&rsquo;t on our track</h1>
          <p className="mt-5 text-lg text-[var(--fg-muted)]">
            Check the address, or pick up the race from here.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button to="/">Back to home</Button>
            <Button to="/pricing" variant="secondary">
              See pricing
            </Button>
          </div>
        </div>
      </div>
    </section>
  </>
);

export default NotFoundView;
