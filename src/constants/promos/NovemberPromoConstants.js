import { partsAt } from "../../utils/dates/TimeZoneUtility.js";
import { BUSINESS_HOURS } from "../businesses/BusinessConstants.js";

/* November opens Thursday too. Every mention of the promotion reads this one object, so they can't drift.
   `extraDay` is shaped like a BUSINESS_HOURS row so lists can append it. */

/* The last day the promotion runs, on the track's clock. */
const LAST_DAY = { year: 2026, month: 11, day: 30 };

const asNumber = ({ year, month, day }) => year * 10000 + month * 100 + day;

export const NOVEMBER_PROMO = {
  badge: "November Only",
  eyebrow: "November Only",
  title: "$5 Go-Kart Rides",
  price: "$5",
  unit: "per ride, plus tax",
  days: "Every Thursday & Friday",
  time: "5:00 PM to 10:30 PM",
  description:
    "For November only we open an extra night. Every Thursday and Friday in November, a go-kart ride is $5 from 5:00 PM to 10:30 PM. The gate goes back to Friday through Sunday in December.",
  highlights: [
    "November only",
    "Every Thursday and Friday",
    "5:00 PM to 10:30 PM",
    "$5 a ride, no wristband needed",
  ],

  hoursNote: "Open Thursday to Sunday in November",
  shortHoursNote: "Open Thu to Sun in November",
  closedDaysNote: "Closed Monday to Wednesday in November",

  extraDay: {
    day: "Thursday",
    hours: "5:00 PM to 10:30 PM",
    note: "November only",
  },

  /* The window Google is told the extra night is good for. */
  validFrom: "2026-11-01",
  validThrough: "2026-11-30",
};

/* True once the day in Baytown is past the last day. Uses the track's clock, so a visitor
   in a time zone ahead of Baytown keeps the last night. */
export const novemberPromoOver = (now = new Date()) => {
  const at = partsAt(now);
  return at ? asNumber(at) > asNumber(LAST_DAY) : false;
};

export const hoursToPrint = (promoOn) =>
  promoOn ? [NOVEMBER_PROMO.extraDay, ...BUSINESS_HOURS] : BUSINESS_HOURS;
