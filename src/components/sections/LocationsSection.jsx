import { useState } from "react";
import {
  CLOSED_DAYS_NOTE,
  CONTACT_INFO,
  HOLIDAY_HOURS_NOTE,
} from "../../constants/business/BusinessConstants.js";
import {
  NOVEMBER_PROMO,
  hoursToPrint,
} from "../../constants/promos/NovemberPromoConstants.js";
import useNovemberPromo from "../../hooks/promos/useNovemberPromo.js";
import Icon from "../ui/Icon.jsx";

/**
 * The map, with its box held while the embed loads.
 *
 * A third-party frame measures its container on mount and paints a frame or
 * two later. The reserved box and the placeholder inside it mean the section
 * below does not move once the map arrives.
 */
const MapPanel = () => {
  const [loaded, setLoaded] = useState(false);
  return (
    <div className="relative rounded-md overflow-hidden border border-asphalt-200 h-64 bg-asphalt-100">
      {!loaded && (
        <div
          data-map-placeholder
          aria-hidden="true"
          className="absolute inset-0 placeholder-pulse bg-asphalt-200"
        />
      )}
      <iframe
        data-map-frame
        className={`relative border-0 h-full w-full transition-opacity duration-slow ease-snap ${
          loaded ? "opacity-100" : "opacity-0"
        }`}
        src={`https://www.google.com/maps?q=${encodeURIComponent(CONTACT_INFO.address)}&output=embed`}
        allowFullScreen
        loading="lazy"
        onLoad={() => setLoaded(true)}
        referrerPolicy="no-referrer-when-downgrade"
        title={`Speedway 146 map: ${CONTACT_INFO.address}`}
      />
    </div>
  );
};

const ContactRow = ({ icon, label, children }) => (
  <div className="flex items-start gap-4">
    <div className="bg-asphalt-100 p-3 rounded-md text-race-600">
      <Icon name={icon} className="h-5 w-5" />
    </div>
    <div>
      <h3 className="text-xs font-display tracking-speedway uppercase text-asphalt-500 mb-1">
        {label}
      </h3>
      <div className="text-asphalt-800 font-medium">{children}</div>
    </div>
  </div>
);

const LocationsSection = () => {
  /* One list, with November's extra night appended while it runs, rather than
     a second hard-written copy of the week that can fall out of step. */
  const novemberOn = useNovemberPromo();
  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <ContactRow icon="map-pin" label="Address">
          <p>{CONTACT_INFO.address}</p>
          <a
            href={CONTACT_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-1.5 text-sm text-race-600 hover:text-race-700 transition-colors duration-base font-semibold"
          >
            Get Directions
            <Icon
              name="arrow-right"
              className="h-4 w-4 transition-transform duration-base ease-snap group-hover:translate-x-0.5"
            />
          </a>
        </ContactRow>
        <ContactRow icon="phone" label="Phone">
          <a
            href={CONTACT_INFO.phoneTel}
            className="tabular-nums hover:text-race-600 transition-colors duration-base"
          >
            {CONTACT_INFO.phone}
          </a>
        </ContactRow>
        <ContactRow icon="mail" label="Email">
          <a
            href={CONTACT_INFO.emailMailto}
            className="hover:text-race-600 transition-colors duration-base break-all"
          >
            {CONTACT_INFO.email}
          </a>
        </ContactRow>
        <ContactRow icon="clock" label="Hours">
          <ul className="space-y-1 text-sm tabular-nums">
            {hoursToPrint(novemberOn).map(({ day, hours, note }) => (
              <li
                key={day}
                className="flex flex-wrap items-baseline justify-between gap-x-4"
              >
                <span className="font-semibold">{day}</span>
                <span className="text-asphalt-600">{hours}</span>
                {note && (
                  <span className="w-full font-display text-[10px] uppercase not-italic tracking-speedway text-race-600">
                    {note}
                  </span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-asphalt-500 italic">
            {novemberOn ? NOVEMBER_PROMO.closedDaysNote : CLOSED_DAYS_NOTE}
          </p>
          <p className="mt-1 text-xs text-asphalt-500 leading-relaxed">
            {HOLIDAY_HOURS_NOTE}
          </p>
        </ContactRow>
      </div>
      <MapPanel />
    </div>
  );
};

export default LocationsSection;
