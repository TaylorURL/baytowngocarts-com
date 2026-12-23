import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import Photo from "../../components/ui/Photo.jsx";
import Wing from "../../components/ui/Wing.jsx";
import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import { SPLIT_HERO_SIZES } from "../../utils/images/ImageUtility.js";
import RouteMeta from "../../components/shell/RouteMeta.jsx";

export const metadata = {
  title: "Page Not Found | Speedway 146 Baytown",
  description:
    "That page is not on our track. Head back to the pit lane for racing prices, party bookings and opening hours at Speedway 146 in Baytown.",
  canonical: "/404",
  robots: "noindex, follow",
  heroImage: "/images/18.webp",
  crumbs: [{ name: "Page Not Found", path: "/404" }],
};

const NotFoundView = () => (
  <>
    <RouteMeta metadata={metadata} />
    <Band surface="concrete" className="lg:grid lg:grid-cols-2">
      <div className="page-half page-half-start grid gap-8 py-14 lg:gap-14 lg:py-20">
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
      <div className="photo-fill aspect-[16/9] lg:aspect-auto">
        <Photo
          {...PHOTOS.starKart}
          sizes={SPLIT_HERO_SIZES}
          loading="eager"
          fetchpriority="high"
          className="object-[50%_65%] lg:object-[50%_30%]"
        />
      </div>
    </Band>
  </>
);

export default NotFoundView;
