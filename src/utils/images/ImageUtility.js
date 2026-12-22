/* Each photo has 480, 720, 768 and 960 wide copies beside it (`/images/20-480.webp`).
   720 fits gallery thumbnails and 768 fits a common phone hero (721 px); without them phones get the 960. */

const VARIANT_WIDTHS = [480, 720, 768, 960];
const LOGO_WIDTHS = [128, 256];

/* How wide each hero paints its photo: the home page full width, PageHero in a split.
   The split is 42vw wide but tall, so a wide photo is cropped from about 52rem.
   The painted photo and its preload both read these, so they ask for the same file. */
export const FULL_HERO_SIZES = "100vw";
/* A hair under full width, so a 390 wide phone at 2x takes the 768 file, not the 960. */
export const TALL_HERO_SIZES = "98vw";
export const SPLIT_HERO_SIZES = "(min-width: 1024px) max(42vw, 52rem), 100vw";

/* Where an upright photo replaces the wide one, and the rest. */
export const TALL_MEDIA = "(max-width: 639.98px)";
export const WIDE_MEDIA = "(min-width: 640px)";

/* The srcset for the wordmark, which ships at its own smaller widths. */
export function logoSrcSet(src, intrinsicWidth) {
  const stem = src.replace(/\.webp$/, "");
  return [
    ...LOGO_WIDTHS.map((width) => `${stem}-${width}.webp ${width}w`),
    `${src} ${intrinsicWidth}w`,
  ].join(", ");
}

/* Photo sizes, so a component given only a path can reserve the right box. */
const PHOTO_SIZES = {
  "/images/14.webp": { width: 1800, height: 1200 },
  "/images/15.webp": { width: 1600, height: 2400 },
  "/images/16.webp": { width: 1600, height: 2400 },
  "/images/16-phone.webp": { width: 1200, height: 1538 },
  "/images/18.webp": { width: 1200, height: 1800 },
  "/images/19.webp": { width: 1200, height: 1800 },
  "/images/20.webp": { width: 1600, height: 2400 },
  "/images/21.webp": { width: 1600, height: 2400 },
};

/* The intrinsic box of a photo, falling back to the most common shape. */
export function photoSize(src) {
  return PHOTO_SIZES[src] || { width: 1600, height: 2400 };
}

/* The srcset for a photo, its own file last and widest. */
export function srcSet(src, intrinsicWidth) {
  const stem = src.replace(/\.webp$/, "");
  const widths = VARIANT_WIDTHS.filter((width) => width < intrinsicWidth);
  return [
    ...widths.map((width) => `${stem}-${width}.webp ${width}w`),
    `${src} ${intrinsicWidth}w`,
  ].join(", ");
}
