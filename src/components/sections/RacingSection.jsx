import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import {
  KART_CLASSES,
  RACING_FACTS,
} from "../../constants/home/RacingConstants.js";
import Band from "../ui/Band.jsx";
import Photo from "../ui/Photo.jsx";
import SectionHeading from "../ui/SectionHeading.jsx";
import Wing from "../ui/Wing.jsx";

const RacingSection = () => (
  <Band
    surface="concrete"
    labelledBy="racing"
    className="lg:grid lg:grid-cols-2"
  >
    <div className="photo-fill aspect-[4/5] lg:aspect-auto">
      <Photo
        {...PHOTOS.redKart}
        sizes="(min-width: 1024px) 50vw, 100vw"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div className="page-half py-16 lg:py-24">
      <SectionHeading id="racing" title="Five full minutes, every race">
        If a kart breaks down or there is a caution, the timer stops. You get
        all five minutes on the track.
      </SectionHeading>

      <div className="mt-8 grid grid-cols-2 gap-5 sm:gap-8">
        {KART_CLASSES.map(({ name, minHeight }, index) => (
          <Wing
            key={name}
            tone={index ? "black" : "white"}
            figure={minHeight}
            unit="in"
            title={name}
            note="or taller"
          />
        ))}
      </div>

      <dl className="mt-10">
        {RACING_FACTS.map(({ term, detail }) => (
          <div
            key={term}
            className="grid grid-cols-[8.5rem_1fr] gap-4 border-t border-[var(--border-default)] py-4 sm:grid-cols-[11rem_1fr]"
          >
            <dt className="font-semibold">{term}</dt>
            <dd className="text-[var(--fg-muted)]">{detail}</dd>
          </div>
        ))}
      </dl>
    </div>
  </Band>
);

export default RacingSection;
