import { BOUNCE_PRICING } from "../../../constants/attractions/BounceConstants.js";
import { CONTACT_INFO } from "../../../constants/businesses/BusinessConstants.js";
import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import Band from "../../../components/ui/Band.jsx";
import Button from "../../../components/ui/Button.jsx";
import FactList from "../../../components/ui/FactList.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import PriceTable from "../../../components/ui/PriceTable.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";

const PASS_ROWS = BOUNCE_PRICING.map(({ title, description, price }) => ({
  key: title,
  label: title,
  detail: description,
  price,
}));

const PASS_FACTS = [
  ...BOUNCE_PRICING.map(({ title, includes }) => ({
    label: title,
    value: includes,
  })),
  { label: "Where", value: "Indoors, climate-controlled and supervised." },
];

const BouncePanel = () => (
  <>
    <Band labelledBy="bounce" className="py-8 pb-16 lg:py-12 lg:pb-16">
      <div className="page-wrap grid gap-12 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-7">
          <h2 id="bounce" className="sr-only">
            Bounce house passes
          </h2>
          <PriceTable
            caption="Bounce house pass prices"
            columns={["Pass", "Days", "Price"]}
            rows={PASS_ROWS}
          />
          <p className="border-t border-[var(--border-default)] pt-5 text-lg">
            Prices are per person. Buy bounce passes at the track.
          </p>
        </div>
        <div className="lg:col-span-5">
          <h2 className="text-block mb-5">What each pass covers</h2>
          <FactList items={PASS_FACTS} />
        </div>
      </div>
    </Band>

    <Band
      surface="concrete"
      labelledBy="rentals"
      className="lg:grid lg:min-h-[34rem] lg:grid-cols-2"
    >
      <div className="photo-fill aspect-[5/4] lg:aspect-auto">
        <Photo
          {...PHOTOS.sams}
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="lazy"
          decoding="async"
        />
      </div>
      <div className="page-half py-16 lg:self-center lg:py-24">
        <SectionHeading id="rentals" title="Rent a bounce house">
          Off-site rentals include setup. Call for units and pricing.
        </SectionHeading>
        <Button href={CONTACT_INFO.phoneTel} className="mt-8 w-full sm:w-auto">
          Call {CONTACT_INFO.phone}
        </Button>
      </div>
    </Band>
  </>
);

export default BouncePanel;
