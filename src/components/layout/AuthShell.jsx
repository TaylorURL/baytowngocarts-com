import { Link } from "react-router-dom";
import SplitRail from "@taylorurl/split-rail";
import { PHOTOS } from "../../constants/galleries/PhotoConstants.js";
import Photo from "../ui/Photo.jsx";
import Wordmark from "./Wordmark.jsx";

/* The upright photo is cropped by height in the half, so it is asked for wider than half a small laptop. */
const PHOTO_SIZES = "(min-width: 1024px) max(50vw, 40rem), 100vw";

/* Where each photo's driver sits, so the strip is cropped to the face. */
const STRIP_CROPS = {
  redKart: "object-[50%_63%]",
  crew: "object-[50%_52%]",
  blackKart: "object-[50%_45%]",
};

/* The pages outside the site's header and footer: sign in, sign up, order placed, unsubscribe.
   `photo` is a key of STRIP_CROPS: a strip above the card on phones, the right side of the page from lg. */
const AuthShell = ({ title, description, children, photo, wide = false }) => {
  const shot = PHOTOS[photo];
  const width = wide ? "max-w-2xl" : "max-w-md";
  return (
    <div data-theme="concrete" className="flex min-h-dvh flex-col">
      <header data-theme="dark">
        <div className="page-wrap flex h-[var(--header-height)] items-center justify-between gap-4">
          <Wordmark to="/" />
          <Link to="/" className="nav-link">
            Back to the site
          </Link>
        </div>
      </header>

      <main
        id="main"
        tabIndex={-1}
        className={`flex flex-1 flex-col !pt-0 ${shot ? `lg:grid ${wide ? "lg:grid-cols-[3fr_2fr]" : "lg:grid-cols-2"}` : ""}`}
      >
        {shot && (
          <div className="photo-fill h-[7.5rem] shrink-0 sm:h-56 lg:order-last lg:h-auto">
            <Photo
              {...shot}
              sizes={PHOTO_SIZES}
              loading="eager"
              className={`${STRIP_CROPS[photo]} lg:object-[50%_45%]`}
            />
          </div>
        )}
        <div
          className={
            shot
              ? "page-half-start pb-12 pt-6 max-lg:px-4 lg:py-14 lg:pr-10"
              : `mx-auto w-full px-4 pb-12 pt-8 lg:pt-14 ${width}`
          }
        >
          {title ? (
            <div
              data-theme="light"
              className={`rounded-lg p-6 sm:p-8 ${shot ? `mx-auto lg:mx-0 ${width}` : ""}`}
            >
              <h1 className="text-[2.25rem] leading-none">{title}</h1>
              {description && (
                <p className="mt-3 text-lg leading-snug text-[var(--fg-muted)]">
                  {description}
                </p>
              )}
              <div className="mt-6">{children}</div>
            </div>
          ) : (
            children
          )}
        </div>
      </main>

      <footer data-theme="dark">
        <SplitRail version={__BUILD_VERSION__} year={__BUILD_YEAR__} />
      </footer>
    </div>
  );
};

export default AuthShell;
