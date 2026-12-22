import { useState } from "react";
import ContactForm from "../../components/forms/ContactForm.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import Button from "../../components/ui/Button.jsx";
import FactList from "../../components/ui/FactList.jsx";
import OpenState from "../../components/ui/OpenState.jsx";
import {
  BUSINESS_HOURS,
  CLOSED_DAYS_NOTE,
  CONTACT_INFO,
} from "../../constants/businesses/BusinessConstants.js";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Contact & Directions | Speedway 146 Baytown TX",
  description:
    "Call, email or drive out to 6750 TX-146 in Baytown. Opening hours, directions and an email form for Speedway 146 go-karts.",
  canonical: "/contact",
  heroImage: "/images/14.webp",
  robots: "index, follow",
  crumbs: [{ name: "Contact", path: "/contact" }],
  openGraph: {
    "og:title": "Contact & Directions | Speedway 146 Baytown TX",
    "og:description":
      "Call, email or drive out to 6750 TX-146 in Baytown. Opening hours, directions and an email form for Speedway 146 go-karts.",
    "og:url": SITE_URL + "/contact",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const HOURS = BUSINESS_HOURS.map(({ day, hours }) => ({
  label: day,
  value: hours,
}));

/* The reserved box keeps the section below from moving when the map embed arrives. */
const MapPanel = () => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative h-80 overflow-hidden rounded-md bg-concrete-300 lg:h-96">
      {!loaded && (
        <div
          data-map-placeholder
          aria-hidden="true"
          className="placeholder-pulse absolute inset-0 bg-concrete-300"
        />
      )}
      <iframe
        data-map-frame
        className={`relative h-full w-full border-0 transition-opacity duration-slow ease-snap ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT_INFO.address)}&output=embed`}
        allowFullScreen
        loading="lazy"
        onLoad={() => setLoaded(true)}
        referrerPolicy="no-referrer-when-downgrade"
        title={`Speedway 146 map: ${CONTACT_INFO.address}`}
      />
    </div>
  );
};

const ContactView = () => (
  <>
    <RouteMeta metadata={metadata} />
    <PageHero
      surface="night"
      heading="Call the track"
      crumbs={metadata.crumbs}
      description="Parties and group bookings are made by phone. Walk-ins are welcome whenever the track is open."
      photo="grid"
    >
      <a
        href={CONTACT_INFO.phoneTel}
        className="text-section inline-block whitespace-nowrap font-display underline decoration-race-500 decoration-4 underline-offset-8 hover:decoration-chalk"
      >
        {CONTACT_INFO.phone}
      </a>
      <address className="mt-6 text-xl not-italic leading-snug">
        {CONTACT_INFO.addressLine1}
        <span className="block">{CONTACT_INFO.addressCityState}</span>
      </address>
      <OpenState className="mt-4" />
    </PageHero>

    <div data-theme="concrete">
      <div className="page-wrap grid gap-16 py-14 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20 lg:py-24">
        <section aria-labelledby="write">
          <h2 id="write" className="text-section">
            Write to us
          </h2>
          <ContactForm />
        </section>
        <section aria-labelledby="find">
          <h2 id="find" className="text-section">
            Hours and map
          </h2>
          <FactList items={HOURS} className="mt-8" />
          <p className="mb-8 mt-4 text-[var(--fg-muted)]">{CLOSED_DAYS_NOTE}</p>
          <MapPanel />
          <Button
            href={CONTACT_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            className="mt-5"
          >
            Get directions
          </Button>
        </section>
      </div>
    </div>
  </>
);

export default ContactView;
