import { ZONE } from "../dates/TimeZoneUtility.js";

/* @example formatCents(1399) // "$13.99" */
export const formatCents = (cents) => `$${(cents / 100).toFixed(2)}`;

/* @example formatDollars(13.99) // "$13.99" */
export const formatDollars = (dollars) => `$${dollars.toFixed(2)}`;

const SHORT_DATETIME_OPTIONS = {
  timeZone: ZONE,
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

const LONG_DATETIME_OPTIONS = {
  timeZone: ZONE,
  year: "numeric",
  month: "long",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

/* "Jun 15, 2026, 02:30 PM" */
export const formatShortDateTime = (dateString) =>
  new Date(dateString).toLocaleDateString("en-US", SHORT_DATETIME_OPTIONS);

/* "June 15, 2026, 02:30 PM" */
export const formatLongDateTime = (dateString) =>
  new Date(dateString).toLocaleDateString("en-US", LONG_DATETIME_OPTIONS);

const decimalPlaces = (value) => {
  const digits = String(value).split(".")[1];
  return digits && parseInt(digits, 10) !== 0 ? digits.length : 0;
};

/* Shared by the static figure and its count-up animation, so both use the same decimals.
   Returns (value) => string; `separator` replaces the thousands comma. */
export const countFormatter = (from, to, separator = "") => {
  const places = Math.max(decimalPlaces(from), decimalPlaces(to));
  const options = {
    useGrouping: !!separator,
    minimumFractionDigits: places,
    maximumFractionDigits: places,
  };
  return (value) => {
    const formatted = Intl.NumberFormat("en-US", options).format(value);
    return separator ? formatted.replace(/,/g, separator) : formatted;
  };
};
