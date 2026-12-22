const DAY_MS = 86400000;

const weekdayOf = (year, month, day) =>
  new Date(Date.UTC(year, month - 1, day)).getUTCDay();

/* Gregorian Easter Sunday as { month, day }. */
const easterOf = (year) => {
  const golden = year % 19;
  const century = Math.floor(year / 100);
  const epact =
    (century -
      Math.floor(century / 4) -
      Math.floor((8 * century + 13) / 25) +
      19 * golden +
      15) %
    30;
  const moon =
    epact -
    Math.floor(epact / 28) *
      (1 -
        Math.floor(epact / 28) *
          Math.floor(29 / (epact + 1)) *
          Math.floor((21 - golden) / 11));
  const shift =
    moon -
    ((year +
      Math.floor(year / 4) +
      moon +
      2 -
      century +
      Math.floor(century / 4)) %
      7);
  const month = 3 + Math.floor((shift + 40) / 44);
  return { month, day: shift + 28 - 31 * Math.floor(month / 4) };
};

/* Whether the standing hours may not hold on that Baytown date (month is 1 to 12). */
export const isHolidayDate = ({ year, month, day }) => {
  if (month === 12) return (day >= 24 && day <= 26) || day === 31;
  if (month === 1) return day === 1;
  if (month === 7) return day === 4;
  if (month === 11) {
    const thanksgiving = 22 + ((4 - weekdayOf(year, 11, 22) + 7) % 7);
    return day === thanksgiving || day === thanksgiving + 1;
  }
  const easter = easterOf(year);
  return month === easter.month && day === easter.day;
};

/* The date that many days on, as { year, month, day }. */
export const daysOn = ({ year, month, day }, days) => {
  const then = new Date(Date.UTC(year, month - 1, day) + days * DAY_MS);
  return {
    year: then.getUTCFullYear(),
    month: then.getUTCMonth() + 1,
    day: then.getUTCDate(),
  };
};
