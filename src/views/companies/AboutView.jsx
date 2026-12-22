import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import FactList from "../../components/ui/FactList.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import Photo from "../../components/ui/Photo.jsx";
import SectionHeading from "../../components/ui/SectionHeading.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "About Speedway 146 | Baytown Go-Kart Track",
  description:
    "Speedway 146 has run outdoor kart racing in Baytown since 2019. The track, the painted karts, the height each one needs and how a five-minute race is timed.",
  canonical: "/about",
  heroImage: "/images/14.webp",
  robots: "index, follow",
  crumbs: [{ name: "About", path: "/about" }],
  openGraph: {
    "og:title": "About Speedway 146 | Baytown Go-Kart Track",
    "og:description":
      "Speedway 146 has run outdoor kart racing in Baytown since 2019. The track, the painted karts, the height each one needs and how a five-minute race is timed.",
    "og:url": SITE_URL + "/about",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const KARTS = [
  { label: "Kiddie karts", value: "Drivers 40 inches or taller." },
  { label: "Adult karts", value: "Drivers 53 inches or taller." },
  {
    label: "Double-seater",
    value:
      "Driver 53 inches or taller, passenger 33 or taller. One kart, two race tickets.",
  },
  {
    label: "Rain",
    value: "Light rain, we keep running. Heavy rain, we pause.",
  },
];

/* Numbers and names as painted on the wings in these photos. */
const KART_19 = {
  photo: PHOTOS.redKart,
  label: "Kart 19",
  value: "Bay Area Speed & Sport",
};

const KART_41 = {
  photo: PHOTOS.blackKart,
  label: "Kart 41",
  value: "KV Weld Motorsports",
};

const PAINTED_KARTS = [KART_19, KART_41];

const AboutView = () => (
  <>
    <RouteMeta metadata={metadata} />
    <PageHero
      surface="night"
      heading="Racing in Baytown since 2019"
      crumbs={metadata.crumbs}
      description={`Speedway 146 is an outdoor go-kart track at ${CONTACT_INFO.address}. Open Friday through Sunday, no reservation needed.`}
      photo="grid"
    >
      <div className="flex flex-wrap gap-3">
        <Button to="/pricing">See pricing</Button>
        <Button
          href={CONTACT_INFO.directionsUrl}
          target="_blank"
          rel="noopener noreferrer"
          variant="outlineLight"
        >
          Get directions
        </Button>
      </div>
    </PageHero>

    <Band
      surface="concrete"
      labelledBy="racing"
      className="lg:grid lg:grid-cols-2"
    >
      <div className="page-half page-half-start py-16 lg:py-28">
        <SectionHeading id="racing" title="Kids race kids">
          Adults race adults. Every race is five minutes, and the timer stops
          for a breakdown or a caution, so nobody loses track time.
        </SectionHeading>
        <FactList items={KARTS} className="mt-10" />
      </div>
      <figure className="photo-fill aspect-[4/5] lg:aspect-auto">
        <Photo
          {...KART_19.photo}
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="lazy"
          decoding="async"
        />
      </figure>
    </Band>

    <Band
      surface="royal"
      labelledBy="wings"
      className="flex flex-col lg:grid lg:grid-cols-2"
    >
      <figure className="photo-fill photo-top order-last aspect-[4/5] lg:order-none lg:aspect-[6/5]">
        <Photo
          {...KART_41.photo}
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="lazy"
          decoding="async"
        />
      </figure>
      <div className="page-half flex flex-col justify-center py-16 lg:py-28">
        <SectionHeading id="wings" title="Painted like race cars">
          The karts wear big painted wings with a number and a name.
        </SectionHeading>
        <FactList items={PAINTED_KARTS} className="mt-10" />
      </div>
    </Band>
  </>
);

export default AboutView;
