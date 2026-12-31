import { CONTACT_INFO } from "../../../constants/businesses/BusinessConstants.js";
import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import { STRIPE_PARTY_PACKAGES } from "../../../constants/checkout/StripeConstants.js";
import Band from "../../../components/ui/Band.jsx";
import Button from "../../../components/ui/Button.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";
import Wing from "../../../components/ui/Wing.jsx";

const [PARTY, ...UPGRADES] = STRIPE_PARTY_PACKAGES;

const ADD_ONS = UPGRADES.map(({ id, name, price }) => ({
  id,
  name: name.replace(" Upgrade", ""),
  price: price.replace(".00", ""),
}));

const INCLUDED = [
  { count: "20", what: "racing wristbands" },
  { count: "2", what: "hours of organized racing" },
  { count: "3", what: "hours in the private party room" },
  { count: "60", what: "guests fit in the room" },
];

const PartySection = () => (
  <Band surface="royal" labelledBy="party" className="lg:grid lg:grid-cols-2">
    <div className="page-half page-half-start py-12 lg:py-24">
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
      <dl className="mt-8 border-b border-[var(--border-default)]">
        {ADD_ONS.map(({ id, name, price }) => (
          <div
            key={id}
            className="flex items-center justify-between gap-4 border-t border-[var(--border-default)] py-3"
          >
            <dt className="text-lg font-semibold">{name}</dt>
            <dd className="font-display text-2xl leading-none">+{price}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-base text-[var(--fg-muted)]">
        Parties share the track with public riders unless you add Race Together
        or Private Track. Book by phone. A 20% deposit holds the date.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Button to="/pricing?tab=parties" variant="light">
          See party packages
        </Button>
        <Button href={CONTACT_INFO.phoneTel} variant="outlineLight">
          Call {CONTACT_INFO.phone}
        </Button>
      </div>
    </div>
    <div className="photo-fill photo-crew aspect-[5/4] lg:aspect-auto">
      <Photo
        {...PHOTOS.crew}
        sizes="(min-width: 1024px) 75vw, 100vw"
        loading="lazy"
        decoding="async"
      />
    </div>
  </Band>
);

export default PartySection;
