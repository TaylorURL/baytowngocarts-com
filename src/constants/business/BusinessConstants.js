/*
 * The standing week, which is the week the Google listing publishes.
 *
 * Every surface that prints hours reads this list rather than spelling the
 * days out in its own copy, so a change to the gate is one edit and the
 * footer, the contact panel, the FAQ and the JSON-LD cannot disagree about
 * which days a visitor can turn up on. A month that opens an extra night is
 * the exception stacked on top of this - see `NovemberPromoConstants.js` - not a second
 * copy of the week.
 */
export const BUSINESS_HOURS = [
  { day: "Friday", hours: "5:00 PM to 10:30 PM" },
  { day: "Saturday", hours: "10:30 AM to 10:30 PM" },
  { day: "Sunday", hours: "10:30 AM to 10:30 PM" },
];

export const CLOSED_DAYS_NOTE = "Closed Monday to Thursday";

export const HOLIDAY_HOURS_NOTE =
  "Holiday hours vary. Check our Google page for the latest schedule and any changes.";

export const CONTACT_INFO = {
  phone: "(281) 722-4468",
  phoneTel: "tel:(281) 722-4468",
  email: "speedsway146@gmail.com",
  emailMailto: "mailto:speedsway146@gmail.com",
  address: "6750 TX-146, Baytown, TX 77523",
  addressLine1: "6750 TX-146",
  addressCityState: "Baytown, TX 77523",
  mapsUrl: "https://maps.google.com/?q=6750+TX-146+Baytown+TX+77523",
  directionsUrl:
    "https://www.google.com/maps/dir/?api=1&destination=6750+TX-146+Baytown+TX+77523",
};

const FACEBOOK_PAGE_ID = "61575710985956";

export const SOCIAL_URLS = {
  facebook: `https://www.facebook.com/p/Speedway146-${FACEBOOK_PAGE_ID}/`,
  instagram: "https://www.instagram.com/Speedway146/",
  tiktok: "https://www.tiktok.com/@Speedway146",
};
