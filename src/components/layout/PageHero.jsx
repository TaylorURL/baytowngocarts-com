import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import { SPLIT_HERO_SIZES } from "../../utils/images/ImageUtility.js";
import Band from "../ui/Band.jsx";
import Photo from "../ui/Photo.jsx";
import Breadcrumbs from "./Breadcrumbs.jsx";

/* Every inner page's opening: short, so what the visitor came for starts on the first screen.
   `photo` is a key of PHOTOS and fills the right side; `aside` takes that side when there is no photo. */
const PageHero = ({
  heading,
  description,
  crumbs,
  surface = "night",
  photo,
  aside,
  children,
  compact = false,
}) => {
  const shot = PHOTOS[photo];
  const split = shot
    ? "lg:grid lg:min-h-[26rem] lg:grid-cols-[minmax(0,1fr)_42%]"
    : "";
  return (
    <Band surface={surface} className={split}>
      <div
        className={`page-wrap w-full ${shot ? "page-half-start lg:mx-0 lg:max-w-none" : ""} ${
          compact ? "py-8 lg:py-10" : "py-10 lg:py-14"
        } ${aside && !shot ? "lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:items-center lg:gap-16" : ""}`}
      >
        <div>
          <Breadcrumbs crumbs={crumbs} className="mb-4" />
          {typeof heading === "string" ? (
            <h1 className={compact ? "text-section" : "text-page"}>
              {heading}
            </h1>
          ) : (
            heading
          )}
          {description && (
            <p className="mt-4 max-w-[36rem] text-lg leading-relaxed text-[var(--fg-muted)]">
              {description}
            </p>
          )}
          {children && <div className="mt-6">{children}</div>}
        </div>
        {aside && <div className="mt-6 lg:mt-0">{aside}</div>}
      </div>
      {shot && (
        <div className="photo-fill aspect-[16/9] lg:aspect-auto">
          <Photo
            {...shot}
            sizes={SPLIT_HERO_SIZES}
            loading="eager"
            fetchpriority="high"
          />
        </div>
      )}
    </Band>
  );
};

export default PageHero;
