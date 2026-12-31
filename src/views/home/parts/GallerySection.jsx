import { PHOTOS } from "../../../constants/galleries/PhotoConstants.js";
import Photo from "../../../components/ui/Photo.jsx";

const PAIR = [
  { photo: PHOTOS.blackKart, number: "41", sponsor: "KV Weld Motorsports" },
  { photo: PHOTOS.blueKart, sponsor: "Sam's Express" },
];

const GallerySection = () => (
  <section
    data-theme="dark"
    aria-label="Karts and their sponsors"
    className="grid grid-cols-2 gap-1.5"
  >
    {PAIR.map(({ photo, number, sponsor }) => (
      <figure key={photo.src} className="flex flex-col">
        <div className="photo-fill photo-top aspect-[3/4] md:aspect-[4/5]">
          <Photo {...photo} sizes="50vw" loading="lazy" decoding="async" />
        </div>
        <figcaption className="flex min-h-16 flex-1 items-center gap-3 px-4 py-3 leading-tight md:px-8 md:py-5 md:text-lg">
          {number && (
            <span className="font-display text-3xl leading-none md:text-5xl">
              {number}
            </span>
          )}
          <span className="font-semibold">{sponsor}</span>
        </figcaption>
      </figure>
    ))}
  </section>
);

export default GallerySection;
