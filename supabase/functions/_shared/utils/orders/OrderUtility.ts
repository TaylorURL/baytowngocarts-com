/* Builds the purchases row for a paid checkout from what Stripe says was bought.
   The success page writes the same row; both are keyed on the session, so the order is recorded once. */

// Tax and fee lines create-checkout adds: part of total_amount, but not items bought.
const CHARGE_LINES = new Set(["sales tax", "transaction fee"]);

// Every host this site's checkouts return to. The Stripe account also carries other sites' checkouts.
const SITE_HOSTS = new Set([
  "baytowngokarts.com",
  "www.baytowngokarts.com",
  "baytowngocarts.com",
  "www.baytowngocarts.com",
]);

export type StripeLineItem = {
  description: string | null;
  quantity: number | null;
  amount_total: number;
  price?: { unit_amount: number | null } | null;
};

export type StripeSession = {
  id: string;
  status: string | null;
  payment_status: string;
  amount_total: number | null;
  created: number;
  success_url: string | null;
  customer_email: string | null;
  customer_details?: { email: string | null } | null;
  metadata?: Record<string, string> | null;
  payment_intent?:
    string | { id: string; created: number; status?: string } | null;
};

export type PurchaseItem = {
  product_name: string;
  price: number;
  quantity: number;
  subtotal: number;
};

export type PurchaseRow = {
  user_id: string;
  order_number: string;
  items: PurchaseItem[];
  total_amount: number;
  total_quantity: number;
  status: "completed";
  stripe_session_id: string;
  stripe_payment_intent_id: string | null;
  customer_email: string | null;
  created_at: string;
};

/* Finished and paid. A bank debit can finish a session before it pays. */
export const isPaid = (
  session: Pick<StripeSession, "status" | "payment_status">,
) =>
  session.status === "complete" &&
  (session.payment_status === "paid" ||
    session.payment_status === "no_payment_required");

/* Finished, but the payment then failed. One still on its way is neither paid nor failed. */
export function paymentFailed(
  session: Pick<StripeSession, "status" | "payment_status" | "payment_intent">,
): boolean {
  const intent = session.payment_intent;
  return (
    session.status === "complete" &&
    session.payment_status === "unpaid" &&
    !!intent &&
    typeof intent === "object" &&
    ["requires_payment_method", "canceled"].includes(intent.status ?? "")
  );
}

/* Whether this site opened the session, judged by where it sends the buyer. */
export function isSiteSession(session: StripeSession): boolean {
  try {
    return SITE_HOSTS.has(new URL(session.success_url ?? "").hostname);
  } catch {
    return false;
  }
}

/* When the money moved: the payment intent's time, not when the buyer reached Stripe. */
export function paidAt(session: StripeSession): Date {
  const intent = session.payment_intent;
  const seconds =
    intent && typeof intent === "object" ? intent.created : session.created;
  return new Date(seconds * 1000);
}

/* "SPW146-2026-482913", the shape the success page writes. */
export function orderNumber(at: Date, digits?: string): string {
  const year = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Chicago",
    year: "numeric",
  }).format(at);
  const draw =
    digits ??
    String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(
      6,
      "0",
    );
  return `SPW146-${year}-${draw}`;
}

/* The products bought, each with its own unit price. */
export function purchaseItems(lines: StripeLineItem[]): PurchaseItem[] {
  return lines
    .filter(
      (line) =>
        (line.quantity ?? 0) > 0 &&
        !CHARGE_LINES.has((line.description ?? "").trim().toLowerCase()),
    )
    .map((line) => {
      const quantity = line.quantity ?? 0;
      const price =
        line.price?.unit_amount ?? Math.round(line.amount_total / quantity);
      return {
        product_name: line.description ?? "",
        price,
        quantity,
        subtotal: price * quantity,
      };
    });
}

export function purchaseRow(
  session: StripeSession,
  lines: StripeLineItem[],
  userId: string,
  number: string,
): PurchaseRow {
  const items = purchaseItems(lines);
  const intent = session.payment_intent;
  return {
    user_id: userId,
    order_number: number,
    items,
    total_amount: session.amount_total ?? 0,
    total_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
    status: "completed",
    stripe_session_id: session.id,
    stripe_payment_intent_id:
      typeof intent === "string" ? intent : (intent?.id ?? null),
    customer_email:
      session.customer_details?.email || session.customer_email || null,
    created_at: paidAt(session).toISOString(),
  };
}
