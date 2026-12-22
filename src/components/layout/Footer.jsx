import { Link } from "react-router-dom";
import { NAV_ITEMS } from "../../constants/navigation/NavigationConstants.js";
import {
  BUSINESS_HOURS,
  CLOSED_DAYS_NOTE,
  CONTACT_INFO,
  HOLIDAY_HOURS_NOTE,
  SOCIAL_URLS,
} from "../../constants/businesses/BusinessConstants.js";
import useOpening from "../../hooks/hours/useOpening.js";
import Button from "../ui/Button.jsx";
import Icon from "../ui/Icon.jsx";
import Wordmark from "./Wordmark.jsx";

const SOCIAL_LINKS = [
  { label: "Facebook", href: SOCIAL_URLS.facebook, icon: "facebook" },
  { label: "Instagram", href: SOCIAL_URLS.instagram, icon: "instagram" },
  { label: "TikTok", href: SOCIAL_URLS.tiktok, icon: "tiktok" },
];

const LEGAL_LINKS = [
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

const LINK =
  "inline-flex min-h-11 items-center text-asphalt-200 transition-colors duration-base hover:text-chalk";

const Visit = () => {
  const opening = useOpening();
  return (
    <section
      aria-labelledby="visit"
      className="page-wrap grid gap-12 py-14 lg:grid-cols-2 lg:gap-20 lg:py-28"
    >
      <div>
        <h2 id="visit" className="text-section">
          {CONTACT_INFO.addressLine1}
          <span className="block">{CONTACT_INFO.addressCityState}</span>
        </h2>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            href={CONTACT_INFO.directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Get directions
          </Button>
          <Button href={CONTACT_INFO.phoneTel} variant="outlineLight">
            Call {CONTACT_INFO.phone}
          </Button>
        </div>
        <a href={CONTACT_INFO.emailMailto} className={`${LINK} mt-4 break-all`}>
          {CONTACT_INFO.email}
        </a>
      </div>
      <div>
        <h3 className="text-block mb-4">Track hours</h3>
        <dl>
          {BUSINESS_HOURS.map(({ day, hours }) => (
            <div
              key={day}
              className="flex items-baseline justify-between gap-4 border-t border-white/15 py-4"
            >
              <dt className="text-lg font-semibold">
                {day}
                {opening?.today === day && (
                  <span className="ml-2 text-base text-race-300">Today</span>
                )}
              </dt>
              <dd className="text-right tabular-nums text-asphalt-200">
                {hours}
              </dd>
            </div>
          ))}
        </dl>
        <p className="border-t border-white/15 pt-4 text-base text-asphalt-300">
          {CLOSED_DAYS_NOTE}. {HOLIDAY_HOURS_NOTE}
        </p>
      </div>
    </section>
  );
};

/* Every page ends with where the track is and when it opens. */
const Footer = ({ children }) => {
  /* Set at build: the browser's clock can disagree with the prerendered year and break hydration. */
  const currentYear = __BUILD_YEAR__;
  return (
    /* Carries --docked-reserve, the height of chrome docked to the bottom edge, so that space is footer ground. */
    <footer
      data-theme="dark"
      style={{ paddingBottom: "var(--docked-reserve, 0px)" }}
    >
      <Visit />
      <div className="page-wrap pb-8">
        <div className="flex border-t border-white/15 pt-8 flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <Wordmark />
          <nav aria-label="Footer" className="flex flex-wrap gap-x-6">
            {[...NAV_ITEMS, ...LEGAL_LINKS].map(({ label, href }) => (
              <Link key={label} to={href} className={LINK}>
                {label}
              </Link>
            ))}
          </nav>
          <div className="-ml-3 flex lg:-mr-3 lg:ml-0">
            {SOCIAL_LINKS.map(({ label, href, icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={label}
                className={`${LINK} w-11 justify-center`}
              >
                <Icon name={icon} className="h-5 w-5" />
              </a>
            ))}
          </div>
        </div>
        <p className="mt-6 text-sm text-asphalt-300">
          &copy; {currentYear} Speedway 146. All rights reserved.
        </p>
      </div>
      {children}
    </footer>
  );
};

export default Footer;
