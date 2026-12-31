import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import {
  STRIPE_PARTY_PACKAGES,
  STRIPE_PRODUCTS,
} from "../../../constants/checkout/StripeConstants.js";
import { FULL_HERO_SIZES } from "../../../utils/images/ImageUtility.js";
import Button from "../../../components/ui/Button.jsx";
import OpenState from "../../../components/ui/OpenState.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import Wing from "../../../components/ui/Wing.jsx";

const [SINGLE_RACE] = STRIPE_PRODUCTS;
const [PARTY] = STRIPE_PARTY_PACKAGES;

/* The headline and the price wings hang in the photo's own black sky, so nothing covers the karts. */
const HeroSection = () => (
  <section data-theme="dark" className="relative overflow-hidden">
    <div className="page-wrap relative z-raised pt-7 lg:grid lg:grid-cols-12 lg:gap-8 lg:pt-10">
      <div className="lg:col-span-7">
        <h1 className="text-hero">
          Race under <span className="block">the lights</span>
        </h1>
        <p className="mt-3 max-w-md text-lg leading-snug text-asphalt-200 lg:mt-5 lg:text-xl">
          Outdoor go-karts on TX-146 in Baytown.{" "}
          <span className="whitespace-nowrap">Walk-ins</span> welcome.
        </p>
        <OpenState className="mt-3 lg:mt-4" />
        <div className="mt-4 flex gap-3 sm:mt-5 lg:mt-7">
          <Button to="/pricing" className="flex-1 sm:flex-none">
            See pricing
          </Button>
          <Button
            to="/pricing?tab=parties"
            variant="outlineLight"
            className="flex-1 sm:flex-none"
          >
            Plan a party
          </Button>
        </div>
      </div>

      <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 lg:col-span-5 lg:mt-0 lg:block">
        <Wing
          settles
          tone="red"
          size="hero"
          figure={SINGLE_RACE.price}
          title="One race"
          note="5 minutes"
        />
        <Wing
          settles
          tone="blue"
          size="hero"
          figure={PARTY.price.replace(".00", "")}
          title="Race party"
          note="20 wristbands"
          className="lg:-ml-10 lg:mr-10"
        />
      </div>
    </div>

    <div className="hero-photo">
      <Photo
        {...PHOTOS.grid}
        tall={PHOTOS.sams}
        alt="Drivers in blue winged karts on the floodlit track"
        sizes={FULL_HERO_SIZES}
        loading="eager"
        fetchpriority="high"
        decoding="async"
      />
    </div>
  </section>
);

export default HeroSection;
