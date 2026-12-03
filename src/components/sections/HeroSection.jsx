import { useEffect, useState } from "react";
import Button from "../ui/Button.jsx";
import Icon from "../ui/Icon.jsx";
import StatTile from "../ui/StatTile.jsx";
import TrackDivider from "../decor/TrackDivider.jsx";
import { NOVEMBER_PROMO } from "../../constants/promos/NovemberPromoConstants.js";
import useNovemberPromo from "../../hooks/promos/useNovemberPromo.js";
import Pill from "../ui/Pill.jsx";
import ParticleField from "../reactbits/ParticleField.jsx";
/* A headline that decorates itself is never worth the whole page. Anything
   thrown while the rotating line is mounted stops here and leaves the phrase
   the document was written with standing, rather than reaching the boundary
   around the app and putting an error screen over a page that had loaded. */
import ErrorBoundary from "../shell/ErrorBoundary.jsx";
import RotatingText from "../reactbits/RotatingText.jsx";
import BlurText from "../reactbits/BlurText.jsx";
import Magnet from "../reactbits/Magnet.jsx";
import useImageSlideshow from "../../hooks/media/useImageSlideshow.js";
import { whenStill } from "../../utils/timing/IdleUtility.js";
import { srcSet } from "../../utils/images/ImageUtility.js";
import {
  HERO_BACKGROUND_IMAGES,
  HERO_STATS,
  SLIDESHOW_INTERVAL_MS,
} from "../../constants/home/HeroConstants.js";
import { CONTACT_INFO } from "../../constants/business/BusinessConstants.js";
/* The retry and the recovery announcement are the same two pieces every
   photograph on the site needs, so they live beside the component the rest of
   them are mounted through rather than here. */
import {
  PHOTO_ATTEMPTS as FRAME_ATTEMPTS,
  announceRecovered,
  retrySrcSet,
} from "../../services/images/PhotoRecoveryService.js";

const HeroSection = () => {
  /* The pill is the first hours claim on the page, so it reads the exception
     rather than the standing week alone. */
  const novemberOn = useNovemberPromo();
  const [currentImageIndex, setCurrentImageIndex] = useImageSlideshow(
    HERO_BACKGROUND_IMAGES,
    SLIDESHOW_INTERVAL_MS,
  );
  const [readAhead, setReadAhead] = useState(false);
  /* Frames whose file did not arrive, counted by how many times it did not.
     A phone loses a request for reasons that have nothing to do with the file
     - an in-app browser suspending the page behind its host, a handover
     between cells - and this is the largest thing on the first screen, so a
     fetch nobody asks for twice leaves a reader looking at bare asphalt for
     the length of a slide. The second request goes past the first answer,
     because a browser that recorded a broken response for a file served
     immutable replays it from disk for a year otherwise. A frame that misses
     twice leaves the rotation rather than coming round empty again. */
  const [misses, setMisses] = useState({});

  const missed = (index) =>
    setMisses((prev) =>
      (prev[index] || 0) >= FRAME_ATTEMPTS
        ? prev
        : { ...prev, [index]: (prev[index] || 0) + 1 },
    );

  const usable = (index) => (misses[index] || 0) < FRAME_ATTEMPTS;
  const nextUsable = (from) => {
    for (let step = 1; step <= HERO_BACKGROUND_IMAGES.length; step += 1) {
      const index = (from + step) % HERO_BACKGROUND_IMAGES.length;
      if (usable(index)) return index;
    }
    return from;
  };

  /* The rotation counts through indexes of its own, so a frame dropped while
     it is the one on screen is stepped past here rather than waited out. */
  useEffect(() => {
    if (usable(currentImageIndex)) return;
    const next = nextUsable(currentImageIndex);
    if (next !== currentImageIndex) setCurrentImageIndex(next);
  });

  /* The frame after this one is worth having in hand before it is wanted, and
     worth nothing while the first one is still being painted. It rides the
     same wait the rotation does, so the file is asked for once the page is no
     longer competing with it and still lands with an interval left to arrive
     in. */
  useEffect(
    () => whenStill(() => setReadAhead(true), SLIDESHOW_INTERVAL_MS / 2),
    [],
  );

  return (
    <div
      data-hero
      className="relative flex min-h-[var(--hero-height)] flex-col overflow-hidden bg-asphalt-900"
    >
      {/* Only the slide on screen and the one after it are mounted. Giving all
          five a file at once fetches every photograph before the first one has
          painted. The frames are elements rather than backgrounds so the
          preload scanner finds the first one in the markup and can be told it
          outranks everything else the parser is queueing. */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {HERO_BACKGROUND_IMAGES.map((image, index) => {
          const isCurrent = index === currentImageIndex;
          const isNext = index === nextUsable(currentImageIndex);
          if (!isCurrent && !(isNext && readAhead)) return null;
          if (!usable(index)) return null;
          const attempt = misses[index] || 0;
          const set = srcSet(image.src, image.width);
          return (
            /* The attempt is part of the key, so a retry is a new element with
               a new request rather than the same one being asked to try
               again. */
            <img
              key={`${index}:${attempt}`}
              src={attempt ? `${image.src}?attempt=${attempt}` : image.src}
              srcSet={attempt ? retrySrcSet(set, attempt) : set}
              onError={() => missed(index)}
              onLoad={
                attempt
                  ? (event) =>
                      announceRecovered(
                        event.currentTarget.currentSrc || image.src,
                      )
                  : undefined
              }
              sizes="100vw"
              width={image.width}
              height={image.height}
              alt=""
              loading="eager"
              fetchpriority={isCurrent ? "high" : "low"}
              decoding={isCurrent ? "sync" : "async"}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-ambient ease-snap ${
                isCurrent ? "opacity-45" : "opacity-0"
              }`}
            />
          );
        })}
      </div>
      <div
        className="hero-overlay absolute inset-0 pointer-events-none z-[1] asphalt-grain opacity-70"
        aria-hidden="true"
      />
      <div
        className="hero-overlay absolute inset-0 z-[2] opacity-[0.06] checker-overlay"
        aria-hidden="true"
      />
      <ParticleField
        layer="absolute inset-0 z-[2] pointer-events-none opacity-70"
        particleCount={180}
        particleSpread={14}
        speed={0.07}
        particleBaseSize={80}
        alphaParticles
        disableRotation
      />
      <div
        className="hero-overlay absolute inset-0 z-[3] bg-gradient-to-b from-asphalt-950/55 via-transparent to-asphalt-950/85"
        aria-hidden="true"
      />
      {/* Corners only — darkening the centre would dull the photography. */}
      <div
        className="hero-overlay absolute inset-0 z-[3] pointer-events-none"
        aria-hidden="true"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 55%, color-mix(in srgb, var(--color-asphalt-950) 70%, transparent) 100%)",
        }}
      />
      <div
        className="hero-overlay absolute top-0 left-0 right-0 h-1.5 z-[5] race-stripe"
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto w-full max-w-7xl px-4 pb-6 pt-[5.5rem] sm:px-6 md:pt-28 lg:px-8 lg:pb-14">
          <div className="grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-12 lg:items-end lg:gap-12">
            <div className="lg:col-span-7">
              <div className="flex items-center gap-3 mb-5" data-aos="fade">
                <Pill variant="race" size="sm">
                  Outdoor Speedway ·{" "}
                  {novemberOn
                    ? NOVEMBER_PROMO.shortHoursNote
                    : "Open Fri to Sun"}
                </Pill>
              </div>
              <h1
                className="text-[2.75rem] md:text-6xl lg:text-7xl font-bold text-chalk leading-[0.92] tracking-tight hero-text-shadow"
                data-aos="fade"
                data-aos-delay="100"
              >
                {/* The first line is an element rather than the bare text it
                    reads as. A browser's own page translation rewrites the
                    text it finds in a heading and reparents the inline
                    elements standing beside it, and the second line here is
                    swapped for the animated one once the page has settled -
                    an insertion React positions against the node it recorded.
                    A loose text node alongside it is the thing translation
                    moves, and the heading it was recorded in is then no
                    longer that node's parent. Wrapped, each line is
                    translated inside itself and the heading keeps the
                    children React wrote. */}
                <span className="block">Real Karts.</span>
                <ErrorBoundary
                  fallback={
                    <span className="block text-race-500 tracking-[-0.01em]">
                      Real Speed.
                    </span>
                  }
                >
                  <RotatingText
                    texts={["Real Speed.", "Real Racing.", "Full Throttle."]}
                    rotationInterval={2600}
                    staggerDuration={0.02}
                    splitLevelClassName="overflow-hidden"
                    mainClassName="block text-race-500 tracking-[-0.01em]"
                  />
                </ErrorBoundary>
              </h1>
              <BlurText
                text="Speedway 146 is Baytown's outdoor go-kart speedway on TX-146. 5-minute heats, family-friendly track, open Friday through Sunday."
                animateBy="words"
                delay={30}
                className="mt-5 text-base md:text-xl text-gray-300 max-w-xl leading-relaxed"
              />
              <div
                className="mt-7 flex flex-col sm:flex-row gap-3"
                data-aos="fade"
                data-aos-delay="300"
              >
                <Magnet
                  padding={70}
                  magnetStrength={4}
                  innerClassName="w-full sm:w-auto"
                >
                  <Button
                    to="/pricing"
                    size="lg"
                    variant="primary"
                    className="group"
                  >
                    See Pricing
                    <Icon
                      name="arrow-right"
                      className="h-5 w-5 transition-transform duration-base ease-snap group-hover:translate-x-1.5"
                    />
                  </Button>
                </Magnet>
                <Button to="/contact" size="md" variant="outlineLight">
                  Book a Party
                </Button>
              </div>
            </div>

            <div className="flex flex-col gap-5 lg:col-span-5">
              <div
                className="inline-flex flex-wrap items-stretch gap-0 rounded-md border border-chalk/10 bg-asphalt-950/55 backdrop-blur-sm divide-x divide-chalk/10"
                data-aos="fade"
                data-aos-delay="400"
              >
                <a
                  href={CONTACT_INFO.phoneTel}
                  className="group inline-flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-200 hover:text-chalk transition-colors duration-base ease-snap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-race-500 focus-visible:ring-offset-2 focus-visible:ring-offset-asphalt-950 rounded-md"
                >
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-race-600/15 text-race-500 group-hover:bg-race-600/25 transition-colors duration-base ease-snap">
                    <Icon name="phone" className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-display tracking-speedway text-[13px] tabular-nums">
                    {CONTACT_INFO.phone}
                  </span>
                </a>
                <span className="inline-flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-200">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-sm bg-race-600/15 text-race-500">
                    <Icon name="map-pin" className="h-3.5 w-3.5" />
                  </span>
                  <span className="font-display tracking-speedway text-[13px]">
                    {CONTACT_INFO.addressLine1} · Baytown
                  </span>
                </span>
              </div>
              <div
                className="hidden md:block"
                data-aos="fade"
                data-aos-delay="500"
              >
                <div className="flex items-center gap-3 mb-3">
                  <span
                    className="block h-[2px] w-10 bg-gradient-to-r from-chalk/0 via-chalk/70 to-chalk/0 rounded-full"
                    aria-hidden="true"
                  />
                  <span className="font-display tracking-speedway text-[10px] text-chalk/60 uppercase">
                    Track Telemetry
                  </span>
                  <span
                    className="block h-px flex-1 bg-chalk/10"
                    aria-hidden="true"
                  />
                  <span className="inline-flex items-center gap-1.5 font-display tracking-speedway text-[10px] text-race-500 uppercase">
                    Live
                  </span>
                </div>
                <div className="relative rounded-md border border-chalk/10 bg-asphalt-950/55 backdrop-blur-sm shadow-track overflow-hidden">
                  <span
                    className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-chalk/40 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="grid grid-cols-2 md:grid-cols-3 divide-x divide-chalk/10">
                    {HERO_STATS.map(({ value, label, className }, idx) => (
                      <div key={label} className="px-4 py-5 md:py-6">
                        <StatTile
                          value={value}
                          label={label}
                          accent={
                            idx === 0 ? "race" : idx === 1 ? "ignite" : "chalk"
                          }
                          className={className ?? ""}
                        />
                      </div>
                    ))}
                  </div>
                  <span
                    className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-chalk/20 to-transparent"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <TrackDivider sign className="relative z-20 w-full" />
    </div>
  );
};

export default HeroSection;
