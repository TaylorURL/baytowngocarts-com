import { BOUNCE_PRICING } from "../../../constants/attractions/BounceConstants.js";
import { STRIPE_PRODUCTS } from "../../../constants/checkout/StripeConstants.js";
import Band from "../../../components/ui/Band.jsx";
import Button from "../../../components/ui/Button.jsx";
import PriceTable from "../../../components/ui/PriceTable.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";
import Wing from "../../../components/ui/Wing.jsx";

const RACE_ROWS = STRIPE_PRODUCTS.map(({ id, tickets, perRace, price }) => ({
  key: id,
  label: tickets === 1 ? "1 race" : `${tickets} races`,
  detail: perRace,
  price,
}));

const BOUNCE_ROWS = BOUNCE_PRICING.map(({ title, description, price }) => ({
  key: title,
  label: title,
  detail: description,
  price,
}));

const BIGGEST_BUNDLE = STRIPE_PRODUCTS.at(-1);

const PricesSection = () => (
  <Band labelledBy="prices">
    <div className="page-wrap">
      <SectionHeading id="prices" title="Prices">
        One ticket is one five-minute race in an adult or kid kart. Prices are
        before tax.
      </SectionHeading>

      <div className="mt-8 grid gap-10 lg:mt-14 lg:grid-cols-2 lg:gap-20">
        <div>
          <h3 className="text-block mb-5">Race tickets</h3>
          <PriceTable
            caption="Race ticket prices"
            columns={["Races", "Per race", "Price"]}
            rows={RACE_ROWS}
          />
          <Button to="/pricing" className="mt-8 w-full sm:w-auto">
            Buy race tickets
          </Button>
        </div>

        <div>
          <h3 className="text-block">Buy more, pay less per race</h3>
          <div className="pb-3 pt-8 lg:py-6">
            <Wing
              size="lg"
              tone="red"
              figure={BIGGEST_BUNDLE.perRace}
              title="A race"
              note={`With ${BIGGEST_BUNDLE.tickets} tickets`}
            />
          </div>
          <p className="max-w-[32rem] text-[var(--fg-muted)]">
            Use tickets the same day, or within seven days if you speak to the
            front desk before you leave.
          </p>

          <h3 className="text-block mb-3 mt-10 lg:mb-5 lg:mt-14">
            Bounce house
          </h3>
          <PriceTable
            caption="Bounce house prices"
            columns={["Pass", "Days", "Price"]}
            rows={BOUNCE_ROWS}
          />
        </div>
      </div>
    </div>
  </Band>
);

export default PricesSection;
