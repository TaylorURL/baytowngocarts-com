export const KINDS = [
  "checkout_reminder",
  "checkout_offer",
  "first_race",
  "come_back",
  "come_back_offer",
] as const;

export type Kind = (typeof KINDS)[number];

export const CHECKOUT_KINDS: readonly Kind[] = [
  "checkout_reminder",
  "checkout_offer",
];

export const OFFER_KINDS: readonly Kind[] = [
  "checkout_offer",
  "come_back_offer",
];

/* Receipts go to every buyer, unsubscribed or not, at any hour, with no unsubscribe link. */
export const ORDER_KIND = "order_confirmation" as const;

/* Sent by email-offer right away, once per inbox ever, never by the sweep, so it stays out of KINDS. */
export const SIGNUP_KIND = "site_offer" as const;

export type EmailKind = Kind | typeof ORDER_KIND;

/* Every kind renderEmail and the mailer know, the sign-up's included. */
export type MailKind = EmailKind | typeof SIGNUP_KIND;

export type CartLine = { id: string; quantity: number };

export type Offer = { code: string; percentOff: number; expiresAt: Date };

/* Amounts in cents, as in the purchases table. */
export type OrderSummary = {
  number: string;
  items: { product_name: string; price: number; quantity: number }[];
  total: number;
  placedAt: Date;
};

export type EmailInput = {
  kind: MailKind;
  items?: CartLine[] | null;
  offer?: Offer | null;
  order?: OrderSummary | null;
  unsubscribeUrl?: string | null;
  // Which week's hours to print. Defaults to now.
  now?: Date;
};

export type Email = { subject: string; html: string; text: string };

export type Block =
  | { type: "p"; text: string }
  | { type: "cart"; items: CartLine[] }
  | { type: "order"; order: OrderSummary }
  | { type: "offer"; offer: Offer; url: string; fine?: string }
  | { type: "special" }
  | { type: "hours"; rows: string[][]; note: string }
  | { type: "button"; label: string; url: string };

export type Content = {
  subject: string;
  preheader: string;
  hero: { src: string; alt: string };
  eyebrow: string;
  heading: string;
  blocks: Block[];
  signoff: string;
  reason: string;
};
