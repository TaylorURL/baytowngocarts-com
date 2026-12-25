import {
  BUSINESS,
  PRODUCTS,
  SITE_URL,
} from "../../constants/emails/MailConstants.ts";
import type { CartLine } from "../../models/emails/Mail.ts";

export const knownLines = (items: CartLine[] | null | undefined) =>
  (items ?? []).filter(
    (line) =>
      PRODUCTS[line.id] && Number.isInteger(line.quantity) && line.quantity > 0,
  );

/* A site link that rebuilds the cart from `add` and applies `code`. The printed code is the fallback. */
export function siteUrl(
  path: "/cart" | "/pricing",
  items?: CartLine[] | null,
  code?: string,
) {
  const params = new URLSearchParams();
  const lines = knownLines(items);
  if (lines.length) {
    params.set(
      "add",
      lines.map((line) => `${line.id}:${line.quantity}`).join(","),
    );
  }
  if (code) params.set("code", code);
  const query = params.toString();
  return `${SITE_URL}${path}${query ? `?${query}` : ""}`;
}

/* "Friday, October 30", on the track's clock. */
export function formatDay(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(date);
}

/* The hour on the track's clock, 0 to 23. */
export function centralHour(now: Date = new Date()): number {
  return Number(
    new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      hour: "numeric",
      hourCycle: "h23",
    }).format(now),
  );
}

/* The day on the track's clock as 20261130, so days compare as numbers. */
function centralDay(date: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(date);
  const part = (type: string) =>
    parts.find((piece) => piece.type === type)?.value ?? "0";
  return Number(`${part("year")}${part("month")}${part("day")}`);
}

/* Whether the week printed for `now` includes November's Thursday. */
export function novemberOpen(now: Date): boolean {
  const day = centralDay(now);
  return day >= BUSINESS.november.from && day <= BUSINESS.november.through;
}

export const openDays = (now: Date) =>
  novemberOpen(now) ? "Thursday to Sunday" : "Friday to Sunday";

export const dollars = (value: number) =>
  `$${value.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

export const cents = (value: number) => dollars(value / 100);

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
