import { BUSINESS_HOURS } from "../../constants/businesses/BusinessConstants.js";
import { daysOn, isHolidayDate } from "./HolidayUtility.js";
import { partsAt } from "./TimeZoneUtility.js";

const WEEK = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

/* "5:00 PM" as minutes past midnight. */
const minutesOf = (clock) => {
  const [, hour, minute, half] = clock.match(/(\d+):(\d+) (AM|PM)/);
  return (Number(hour) % 12) * 60 + Number(minute) + (half === "PM" ? 720 : 0);
};

const scheduleFor = (day) => {
  const row = BUSINESS_HOURS.find((entry) => entry.day === day);
  if (!row) return null;
  const [opens, closes] = row.hours.split(" to ");
  return { opens, closes };
};

const HOLIDAY = {
  today: null,
  isOpen: false,
  text: "Open Friday to Sunday. Holiday hours vary. Call before you drive out.",
};

/* Where an instant falls in the standing week, on the track's clock. Around a holiday, or when
   the next opening lands on one, it gives the standing days and no time.
   @returns {{today: string|null, isOpen: boolean, text: string}} */
export const openingAt = (now) => {
  const { year, month, day, hour, minute } = partsAt(now);
  const date = { year, month, day };
  if (isHolidayDate(date)) return HOLIDAY;
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const today = WEEK[weekday];
  const clock = hour * 60 + minute;
  const hours = scheduleFor(today);

  if (hours && clock < minutesOf(hours.opens))
    return { today, isOpen: false, text: `Opens today at ${hours.opens}` };
  if (hours && clock < minutesOf(hours.closes))
    return { today, isOpen: true, text: `Open now until ${hours.closes}` };

  const ahead = [1, 2, 3, 4, 5, 6, 7].find((days) =>
    scheduleFor(WEEK[(weekday + days) % 7]),
  );
  if (isHolidayDate(daysOn(date, ahead))) return { ...HOLIDAY, today };
  const next = WEEK[(weekday + ahead) % 7];
  return {
    today,
    isOpen: false,
    text: `Closed now. Opens ${ahead === 1 ? "tomorrow" : next} at ${scheduleFor(next).opens}`,
  };
};
