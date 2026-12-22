import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import Photo from "../ui/Photo.jsx";

const PAIR = [PHOTOS.blackKart, PHOTOS.blueKart];

const GallerySection = () => (
  <section
    data-theme="dark"
    aria-label="Photos from the track"
    className="grid gap-1.5 md:grid-cols-2"
  >
    {PAIR.map((photo) => (
      <div key={photo.src} className="photo-fill photo-top aspect-[4/5]">
        <Photo
          {...photo}
          sizes="(min-width: 768px) 50vw, 100vw"
          loading="lazy"
          decoding="async"
        />
      </div>
    ))}
  </section>
);

export default GallerySection;
