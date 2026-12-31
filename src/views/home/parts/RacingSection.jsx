import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import {
  KART_CLASSES,
  RACING_FACTS,
} from "../../../constants/home/RacingConstants.js";
import Band from "../../../components/ui/Band.jsx";
import FactList from "../../../components/ui/FactList.jsx";
import Photo from "../../../components/ui/Photo.jsx";
import SectionHeading from "../../../components/ui/SectionHeading.jsx";
import Wing from "../../../components/ui/Wing.jsx";

const RacingSection = () => (
  <Band
    surface="concrete"
    labelledBy="racing"
    className="lg:grid lg:grid-cols-2"
  >
    <div className="photo-fill hidden lg:block">
      <Photo
        {...PHOTOS.redKart}
        sizes="(min-width: 1024px) 50vw, 100vw"
        loading="lazy"
        decoding="async"
      />
    </div>
    <div className="page-half py-12 lg:py-24">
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

      <FactList items={RACING_FACTS} className="mt-8 lg:mt-10" />
    </div>
  </Band>
);

export default RacingSection;
