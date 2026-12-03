import { useState } from "react";
import { srcSet } from "../../utils/images/ImageUtility.js";
import {
  PHOTO_ATTEMPTS,
  announceRecovered,
  retrySrcSet,
} from "../../services/images/PhotoRecoveryService.js";

/* A photo that fails is asked for once more; after two misses it is removed and its placeholder stays. */
const Photo = ({ src, width, height, ...rest }) => {
  const [misses, setMisses] = useState(0);
  if (misses >= PHOTO_ATTEMPTS) return null;
  const set = srcSet(src, width);
  return (
    /* The attempt is in the key, so a retry is a new element with a new request. */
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
};

export default Photo;
