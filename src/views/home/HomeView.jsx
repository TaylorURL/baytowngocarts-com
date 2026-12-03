import HeroSection from "../../components/sections/HeroSection.jsx";
import NovemberSpecialSection from "../../components/sections/NovemberSpecialSection.jsx";
import PartySection from "../../components/sections/PartySection.jsx";
import GallerySection from "../../components/sections/GallerySection.jsx";
import FeatureSection from "../../components/sections/FeatureSection.jsx";
import AttractionsSection from "../../components/sections/AttractionsSection.jsx";
import TestimonialSection from "../../components/sections/TestimonialSection.jsx";
import ActionSection from "../../components/sections/ActionSection.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Speedway 146 | Go-Kart Racing in Baytown, TX",
  description:
    "Outdoor go-kart racing on TX-146 in Baytown. Five-minute heats, bounce houses and party rooms, open Friday through Sunday, walk-ins welcome.",
  canonical: "/",
  heroImage: "/images/14.webp",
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

/* Sections under the hero skip layout until scrolled toward, so load doesn't pay for seven unseen bands. */
const HomeView = () => (
  <div className="w-full -mt-20">
    <RouteMeta metadata={metadata} />
    <HeroSection />
    {/* Not deferred: the dated November band must be seen on arrival. */}
    <NovemberSpecialSection />
    <div className="section-defer">
      <PartySection />
    </div>
    <div className="section-defer">
      <GallerySection />
    </div>
    <div className="section-defer">
      <FeatureSection />
    </div>
    <div className="section-defer">
      <AttractionsSection />
    </div>
    <div className="section-defer">
      <TestimonialSection />
    </div>
    <div className="section-defer">
      <ActionSection />
    </div>
  </div>
);
export default HomeView;
