import HeroSection from "../../components/sections/HeroSection.jsx";
import RacingSection from "../../components/sections/RacingSection.jsx";
import PricesSection from "../../components/sections/PricesSection.jsx";
import GallerySection from "../../components/sections/GallerySection.jsx";
import PartySection from "../../components/sections/PartySection.jsx";
import TestimonialSection from "../../components/sections/TestimonialSection.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { FULL_HERO_SIZES } from "../../utils/images/ImageUtility.js";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Speedway 146 | Go-Kart Racing in Baytown, TX",
  description:
    "Outdoor go-kart racing on TX-146 in Baytown. Five-minute heats, bounce houses and party rooms, open Friday through Sunday, walk-ins welcome.",
  canonical: "/",
  heroImage: "/images/14.webp",
  heroImageTall: "/images/16-phone.webp",
  heroSizes: FULL_HERO_SIZES,
  robots: "index, follow",
  crumbs: [],
  openGraph: {
    "og:title": "Speedway 146 | Go-Kart Racing in Baytown, TX",
    "og:description":
      "Outdoor go-kart racing on TX-146 in Baytown. Five-minute heats, bounce houses and party rooms, open Friday through Sunday, walk-ins welcome.",
    "og:url": SITE_URL + "/",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

/* Sections under the hero skip layout until scrolled toward, so load stays light. */
const HomeView = () => (
  <>
    <RouteMeta metadata={metadata} />
    <HeroSection />
    <div className="section-defer">
      <RacingSection />
    </div>
    <div className="section-defer">
      <PartySection />
    </div>
    <div className="section-defer">
      <PricesSection />
    </div>
    <div className="section-defer">
      <GallerySection />
    </div>
    <div className="section-defer">
      <TestimonialSection />
    </div>
  </>
);
export default HomeView;
