import { CONTACT_INFO } from "../../../constants/businesses/BusinessConstants.js";
import {
  PARTY_ROOM,
  STRIPE_PARTY_PACKAGES,
} from "../../../constants/checkout/StripeConstants.js";
import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import Band from "../../../components/ui/Band.jsx";
import Button from "../../../components/ui/Button.jsx";
import FactList from "../../../components/ui/FactList.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";
import OrderLine from "../../../components/pricing/OrderLine.jsx";

const PACKAGES = STRIPE_PARTY_PACKAGES.filter((p) => !p.isUpgrade);
const UPGRADES = STRIPE_PARTY_PACKAGES.filter((p) => p.isUpgrade);

const UPGRADE_DETAILS = {
  prod_party_bounce_upgrade: "A bounce house for the kids, plus game tables.",
  prod_party_race_together:
    "Your group races at the same time, not split with the public.",
  prod_party_private_track: "Two hours of track time with no public riders.",
};

const INCLUDED = [
  {
    label: "Racing",
    value: "20 racing wristbands and 2 hours of organized racing.",
  },
  {
    label: "Track",
    value: "Shared with public riders. Our staff runs the heats.",
  },
  {
    label: "Party room",
    value: `Private party room for ${PARTY_ROOM.hours} hours, for up to ${PARTY_ROOM.guests} guests.`,
  },
  {
    label: "Seating",
    value:
      "Tables and chairs already set up, with outdoor overflow at no charge.",
  },
  { label: "Extra wristbands", value: "Available on the day." },
];

const BOOKING_FACTS = [
  { label: "Deposit", value: "20% of the total holds your date and time." },
  { label: "Reconfirm", value: "24 hours before the party." },
  {
    label: "Cancelling",
    value: "The deposit is refunded with seven business days' notice.",
  },
  { label: "Decorating", value: "From 30 minutes before your booking." },
  {
    label: "Catering",
    value: "Onsite packages. Call for the menu and prices.",
  },
];

const PartyLine = ({ product, detail, renderStepper }) => (
  <OrderLine name={product.name} detail={detail} price={product.price}>
    {renderStepper(product)}
  </OrderLine>
);

const PartyPanel = ({ renderStepper }) => (
  <>
    <Band surface="royal" labelledBy="party" className="py-12 lg:py-16">
      <div className="page-wrap grid gap-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <SectionHeading id="party" title="All-Access Family Race Party">
            Book by phone. Call and we will set your date.
          </SectionHeading>
          <Button
            href={CONTACT_INFO.phoneTel}
            variant="light"
            className="mt-6 w-full sm:w-auto"
          >
            Call {CONTACT_INFO.phone}
          </Button>
          <FactList items={INCLUDED} className="mt-8" />
        </div>

        <div>
          <h2 className="text-block">Package and upgrades</h2>
          <p className="mb-5 mt-3 text-[var(--fg-muted)]">
            Paying online? We set the date by phone.
          </p>
          <ul>
            {PACKAGES.map((product) => (
              <PartyLine
                key={product.id}
                product={product}
                detail={product.description}
                renderStepper={renderStepper}
              />
            ))}
            {UPGRADES.map((product) => (
              <PartyLine
                key={product.id}
                product={product}
                detail={UPGRADE_DETAILS[product.id]}
                renderStepper={renderStepper}
              />
            ))}
          </ul>
        </div>
      </div>
    </Band>

    <Band
      surface="concrete"
      labelledBy="booking"
      className="lg:grid lg:grid-cols-2"
    >
      <div className="photo-fill photo-crew aspect-[4/5] lg:aspect-auto">
        <Photo
          {...PHOTOS.crew}
          sizes="(min-width: 1024px) 75vw, 130vw"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="page-half py-16 lg:py-24">
        <SectionHeading
          id="booking"
          title="Before the party"
          className="mb-8"
        />
        <FactList items={BOOKING_FACTS} />
        <Button to="/faq#events" variant="secondary" className="mt-6">
          Read the party FAQs
        </Button>
      </div>
    </Band>
  </>
);

export default PartyPanel;
