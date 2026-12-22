import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import FactList from "../../components/ui/FactList.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import Photo from "../../components/ui/Photo.jsx";
import SectionHeading from "../../components/ui/SectionHeading.jsx";
import Wing from "../../components/ui/Wing.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { STRIPE_PARTY_PACKAGES } from "../../constants/checkout/StripeConstants.js";
import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Birthday Parties & Group Events | Speedway 146",
  description:
    "Book a birthday party, corporate outing or group event at Speedway 146. Private party room, racing wristbands and staff who run the heats.",
  canonical: "/events",
  robots: "index, follow",
  crumbs: [{ name: "Events", path: "/events" }],
  openGraph: {
    "og:title": "Birthday Parties & Group Events | Speedway 146",
    "og:description":
      "Book a birthday party, corporate outing or group event at Speedway 146. Private party room, racing wristbands and staff who run the heats.",
    "og:url": SITE_URL + "/events",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const [PARTY, ...ADD_ONS] = STRIPE_PARTY_PACKAGES;

const dollars = (price) => price.replace(".00", "");

const ADD_ON_DETAILS = {
  prod_party_bounce_upgrade: "A bounce house and game tables between races.",
  prod_party_race_together:
    "Your whole group races at the same time, not split with the public.",
  prod_party_private_track: "No public riders on the track.",
};

const INCLUDED = [
  {
    label: "Wristbands",
    value:
      "20 for racing, one per rider. Extra wristbands are available on the day.",
  },
  {
    label: "Party room",
    value: "Private, with tables and chairs set up. Extra seating is outdoors.",
  },
  { label: "Staff", value: "We run the races and the safety briefing." },
  { label: "You bring", value: "Your own cake and decorations." },
];

const PARTY_DAY = [
  { time: "30 min", what: "before your booking to decorate" },
  { time: "2 hours", what: "of organized racing" },
  { time: "3 hours", what: "in the private party room" },
];

const OUTING_FACTS = [
  { label: "Track", value: "Private track windows" },
  { label: "Format", value: "Bracket or open" },
  { label: "Heats", value: "Run by our staff, lineups included" },
  { label: "Food", value: "Catering on request" },
];

const BOOKING_STEPS = [
  {
    title: "Call us",
    text: "Tell us your date and how many people are coming.",
  },
  {
    title: "Pay the deposit",
    text: "20% of the total holds your date and time.",
  },
  {
    title: "Reconfirm",
    text: "Call again 24 hours ahead to confirm your event.",
  },
];

/* The router doesn't follow a hash, so the menu's section links are followed here. */
const useSectionLink = () => {
  const { hash, key } = useLocation();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);
};

const EventsView = () => {
  useSectionLink();
  return (
    <>
      <RouteMeta metadata={metadata} />
      <PageHero
        surface="royal"
        heading="Parties and group events"
        crumbs={metadata.crumbs}
        description="Birthdays and company outings, with the races run by our staff. Book by phone."
        aside={
          <div className="grid grid-cols-2 gap-4 sm:gap-6 lg:block">
            <Wing
              settles
              tone="white"
              size="hero"
              figure="60"
              title="Guests"
              note="Fit in the room"
            />
            <Wing
              settles
              tone="red"
              size="hero"
              figure={dollars(PARTY.price)}
              title="Race party"
              note="20 wristbands"
              className="lg:-ml-10 lg:mr-10"
            />
          </div>
        }
      >
        <div className="flex flex-wrap gap-3">
          <Button href={CONTACT_INFO.phoneTel} variant="light">
            Call {CONTACT_INFO.phone}
          </Button>
          <Button to="/events#groups" variant="outlineLight">
            Corporate outings
          </Button>
        </div>
      </PageHero>

      <Band surface="concrete" labelledBy="parties-title">
        <div id="parties" className="page-wrap scroll-mt-20">
          <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
            <div>
              <SectionHeading id="parties-title" title="The race party">
                Your group shares the track with public riders. To race
                together, or have the track to yourselves, add it on.
              </SectionHeading>
              <FactList items={INCLUDED} className="mt-10" />
            </div>
            <div>
              <h3 className="text-block">Add to the party</h3>
              <ul className="mt-6">
                {ADD_ONS.map(({ id, name, price }) => (
                  <li
                    key={id}
                    className="flex items-start justify-between gap-6 border-t border-[var(--border-default)] py-5"
                  >
                    <div>
                      <p className="text-lg font-semibold">{name}</p>
                      <p className="mt-1 text-[var(--fg-muted)]">
                        {ADD_ON_DETAILS[id]}
                      </p>
                    </div>
                    <p className="font-display text-3xl leading-none">
                      {dollars(price)}
                    </p>
                  </li>
                ))}
              </ul>
              <p className="border-t border-[var(--border-default)] pt-5 text-[var(--fg-muted)]">
                Onsite catering packages are available. Call for the menu and
                prices. All prices are before tax.
              </p>
              <Button to="/pricing?tab=parties" className="mt-8">
                See party packages
              </Button>
            </div>
          </div>

          <h3 className="text-block mt-20">How the day runs</h3>
          <ul className="mt-6 grid gap-x-10 gap-y-8 sm:grid-cols-3">
            {PARTY_DAY.map(({ time, what }) => (
              <li
                key={time}
                className="border-t-4 border-[var(--fg-default)] pt-5"
              >
                <span className="block font-display text-5xl leading-none lg:text-6xl">
                  {time}
                </span>
                <span className="mt-2 block text-lg">{what}</span>
              </li>
            ))}
          </ul>
        </div>
      </Band>

      <Band labelledBy="groups-title" className="lg:grid lg:grid-cols-2">
        <div id="groups" className="page-half page-half-start py-16 lg:py-28">
          <SectionHeading id="groups-title" title="Corporate outings">
            Bring the team out to race. Tell us how many are coming and we plan
            the heats with you.
          </SectionHeading>
          <FactList items={OUTING_FACTS} className="mt-10" />
          <Button href={CONTACT_INFO.phoneTel} className="mt-10">
            Call to plan an outing
          </Button>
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

      <Band surface="concrete" labelledBy="booking-title">
        <div className="page-wrap grid gap-12 lg:grid-cols-2 lg:gap-20">
          <div>
            <SectionHeading id="booking-title" title="Book by phone">
              Give us seven business days&rsquo; notice if you cancel, and we
              refund the deposit.
            </SectionHeading>
            <Button href={CONTACT_INFO.phoneTel} className="mt-8">
              Call {CONTACT_INFO.phone}
            </Button>
          </div>
          <ol>
            {BOOKING_STEPS.map(({ title, text }, index) => (
              <li
                key={title}
                className="grid grid-cols-[3.5rem_1fr] border-t border-[var(--border-default)] py-6"
              >
                <span
                  className="font-display text-5xl leading-none text-race-700"
                  aria-hidden="true"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-block">{title}</h3>
                  <p className="mt-2 text-lg text-[var(--fg-muted)]">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Band>
    </>
  );
};

export default EventsView;
