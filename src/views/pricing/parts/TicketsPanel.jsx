import { STRIPE_PRODUCTS } from "../../../constants/checkout/StripeConstants.js";
import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import { UNLIMITED_WRISTBAND_SPECIAL } from "../../../constants/promos/SpecialConstants.js";
import Band from "../../../components/ui/Band.jsx";
import Button from "../../../components/ui/Button.jsx";
import FactList from "../../../components/ui/FactList.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import PriceTable from "../../../components/ui/PriceTable.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";

const TICKET_FACTS = [
  { label: "One ticket", value: "One five-minute race, adult or kid kart." },
  { label: "Timer", value: "Stops for a breakdown or a caution." },
  {
    label: "When to race",
    value:
      "The same day, or within seven days if you speak to the front desk before you leave.",
  },
  {
    label: "Double-seater",
    value: "Two tickets, exchanged at the front desk.",
  },
  {
    label: "At the track",
    value: "Cards carry a 4% service fee. Cash does not.",
  },
];

const RIDER_FACTS = [
  { label: "Kiddie karts", value: "40 inches or taller." },
  { label: "Adult karts", value: "53 inches or taller." },
  {
    label: "Double-seater",
    value: "Driver 53 inches or taller, passenger 33 inches or taller.",
  },
  {
    label: "Pregnancy and medical conditions",
    value:
      "Pregnant women and people with medical conditions cannot race. It is your responsibility to tell our staff about any restriction or concern.",
  },
  { label: "Safety glasses", value: "Provided for every rider." },
  { label: "Helmets", value: "Recommended. Bring your own." },
  {
    label: "Long hair",
    value: "Tied back. The front desk has hair ties.",
  },
  { label: "Waiver", value: "Signed in person before you ride." },
];

const WristbandBand = () => (
  <Band surface="royal" labelledBy="wristband" className="py-12 lg:py-16">
    <div className="page-wrap flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between lg:gap-16">
      <SectionHeading id="wristband" title={UNLIMITED_WRISTBAND_SPECIAL.title}>
        {UNLIMITED_WRISTBAND_SPECIAL.description}
      </SectionHeading>
      <p className="shrink-0">
        <span className="block font-display text-6xl leading-none">
          {UNLIMITED_WRISTBAND_SPECIAL.price}
        </span>
        <span className="mt-2 block">
          {UNLIMITED_WRISTBAND_SPECIAL.perPerson}
        </span>
      </p>
    </div>
  </Band>
);

const TicketsPanel = ({ renderStepper }) => (
  <>
    <Band labelledBy="tickets" className="py-8 lg:py-12">
      <div className="page-wrap grid gap-12 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          <h2 id="tickets" className="sr-only">
            Race tickets
          </h2>
          <PriceTable
            caption="Race ticket prices"
            columns={["Tickets", "Per race", "Price", "Quantity"]}
            rows={STRIPE_PRODUCTS.map((product) => ({
              key: product.id,
              label: (
                <span className="whitespace-nowrap">
                  {product.name.toLowerCase()}
                </span>
              ),
              detail: (
                <span className="min-[360px]:whitespace-nowrap">
                  {product.perRace}
                  <span className="sm:hidden"> each</span>
                </span>
              ),
              price: product.price,
              action: renderStepper(product),
            }))}
          />
        </div>
        <div className="lg:col-span-5">
          <h2 className="text-block mb-5">Using your tickets</h2>
          <FactList items={TICKET_FACTS} />
        </div>
      </div>
    </Band>

    {UNLIMITED_WRISTBAND_SPECIAL.isOffered && <WristbandBand />}

    <Band
      surface="concrete"
      labelledBy="riders"
      className="lg:grid lg:grid-cols-2"
    >
      <div className="photo-fill photo-top aspect-[4/5] lg:aspect-auto">
        <Photo
          {...PHOTOS.blackKart}
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="page-half py-16 lg:py-24">
        <SectionHeading id="riders" title="Who can drive" className="mb-8">
          Karts go by height. Kids race kids, and adults race adults.
        </SectionHeading>
        <FactList items={RIDER_FACTS} />
        <Button to="/faq#rules" variant="secondary" className="mt-6">
          Read the track rules
        </Button>
      </div>
    </Band>
  </>
);

export default TicketsPanel;
