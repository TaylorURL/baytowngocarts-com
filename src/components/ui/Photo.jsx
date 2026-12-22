import { useState } from "react";
import {
  TALL_HERO_SIZES,
  TALL_MEDIA,
  srcSet,
} from "../../utils/images/ImageUtility.js";
import {
  PHOTO_ATTEMPTS,
  announceRecovered,
  retrySrcSet,
} from "../../services/images/PhotoRecoveryService.js";

/* `tall` is an upright photo shown instead under 640 wide.
   A photo that fails is asked for once more; after two misses it is removed and its placeholder stays. */
const Photo = ({ src, width, height, tall, ...rest }) => {
  const [misses, setMisses] = useState(0);
  if (misses >= PHOTO_ATTEMPTS) return null;
  const set = srcSet(src, width);
  /* The attempt is in the key, so a retry is a new element with a new request. */
  const image = (
    <img
      {...rest}
      key={misses}
      src={misses ? `${src}?attempt=${misses}` : src}
      srcSet={misses ? retrySrcSet(set, misses) : set}
      width={width}
      height={height}
      onError={() => setMisses((n) => (n >= PHOTO_ATTEMPTS ? n : n + 1))}
      onLoad={
        misses
          ? (event) => announceRecovered(event.currentTarget.currentSrc || src)
          : undefined
      }
    />
  );
  if (!tall) return image;
  const tallSet = srcSet(tall.src, tall.width);
  return (
    <picture key={misses}>
      <source
        media={TALL_MEDIA}
        srcSet={misses ? retrySrcSet(tallSet, misses) : tallSet}
        sizes={TALL_HERO_SIZES}
      />
      {image}
    </picture>
  );
};

export default Photo;
