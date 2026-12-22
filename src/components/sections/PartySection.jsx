import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import { STRIPE_PARTY_PACKAGES } from "../../constants/checkout/StripeConstants.js";
import Band from "../ui/Band.jsx";
import Button from "../ui/Button.jsx";
import Photo from "../ui/Photo.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Wing from "../ui/Wing.jsx";

const [PARTY, ...UPGRADES] = STRIPE_PARTY_PACKAGES;

const upgradePrice = (id) =>
  UPGRADES.find((upgrade) => upgrade.id === id).price.replace(".00", "");

const INCLUDED = [
  { count: "20", what: "racing wristbands" },
  { count: "2", what: "hours of organized racing" },
  { count: "3", what: "hours in the private party room" },
  { count: "60", what: "guests fit in the room" },
];

const PartySection = () => (
  <Band surface="royal" labelledBy="party" className="lg:grid lg:grid-cols-2">
    <div className="page-half page-half-start py-16 lg:py-24">
      <SectionHeading id="party" title="Have the party at the track">
        We set up the tables and chairs and run the races. You bring the guests.
      </SectionHeading>
      <div className="py-8">
        <Wing
          size="lg"
          tone="white"
          figure={PARTY.price.replace(".00", "")}
          title="Race party"
          note="All-access package"
        />
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-x-6 gap-y-7">
        {INCLUDED.map(({ count, what }) => (
          <li key={what}>
            <span className="block font-display text-5xl leading-none">
              {count}
            </span>
            <span className="mt-2 block leading-snug">{what}</span>
          </li>
        ))}
      </ul>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Button to="/pricing?tab=parties" variant="light">
          See party packages
        </Button>
        <Button href={CONTACT_INFO.phoneTel} variant="outlineLight">
          Call {CONTACT_INFO.phone}
        </Button>
      </div>
      <p className="mt-5 text-base text-[var(--fg-muted)]">
        Parties share the track with public riders. Racing only with your group
        is {upgradePrice("prod_party_race_together")} more, and two hours of
        private track is {upgradePrice("prod_party_private_track")} more. Book
        by phone. A 20% deposit holds the date.
      </p>
    </div>
    <div className="photo-fill photo-low aspect-[4/5] lg:aspect-auto">
      <Photo
        {...PHOTOS.crew}
        sizes="(min-width: 1024px) 50vw, 100vw"
        loading="lazy"
        decoding="async"
      />
    </div>
  </Band>
);

export default PartySection;
