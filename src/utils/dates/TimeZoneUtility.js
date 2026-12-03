/* The track's clock. Staff totals count days in Baytown, wherever the reader is.
   A named zone, not a fixed offset, because daylight saving moves the offset. */
export const ZONE = "America/Chicago";

const PARTS = new Intl.DateTimeFormat("en-CA", {
  timeZone: ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

/* An instant broken into the numbers the track's clock showed. */
export const partsAt = (value) => {
  const at = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(at.getTime())) return null;
  const found = {};
  for (const part of PARTS.formatToParts(at)) {
    if (part.type !== "literal") found[part.type] = Number(part.value);
  }
  if (found.hour === 24) found.hour = 0;
  return found;
};

/* The hour of the day an instant fell in here, 0 to 23. */
export const hourAt = (value) => partsAt(value)?.hour ?? 0;

const offsetAt = (instant) => {
  const found = partsAt(instant);
  return (
    Date.UTC(
      found.year,
      found.month - 1,
      found.day,
      found.hour,
      found.minute,
      found.second,
    ) - instant.getTime()
  );
};

/* Midnight in Baytown on that date (month is 1 to 12). The offset is read twice,
   so the answer is right across a daylight saving change. */
export const midnightOn = (year, month, day) => {
  const wall = Date.UTC(year, month - 1, day);
  const first = new Date(wall - offsetAt(new Date(wall)));
  return new Date(wall - offsetAt(first));
};

/* Midnight in Baytown on the Sunday that week started (month is 1 to 12). A calendar week,
   not the last seven days, to match the month, quarter and year ranges. */
export const weekStartOn = (year, month, day) =>
  midnightOn(
    year,
    month,
    day - new Date(Date.UTC(year, month - 1, day)).getUTCDay(),
  );
