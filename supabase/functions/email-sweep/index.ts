// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import {
  promoCodes,
  type MintedOffer,
} from "../_shared/services/checkout/PromoCodeService.ts";
import { checkouts } from "../_shared/services/checkout/CheckoutService.ts";
import {
  CHECKOUT_KINDS,
  KINDS,
  OFFER_KINDS,
  ORDER_KIND,
  centralHour,
  renderEmail,
  type CartLine,
  type EmailKind,
  type Kind,
} from "../_shared/utils/emails/MailTemplateUtility.ts";
import {
  CUT_OFF_CODE,
  MAX_ATTEMPTS,
  MailRefused,
  mailer,
  type OrderDue,
} from "../_shared/services/emails/MailService.ts";

/* pg_cron posts every 30 s (orders only: settle open checkouts with Stripe, confirm new orders) and every 15 min (all kinds).
   The caller proves itself with x-sweep-secret from the database vault. */

// @ts-ignore
const env = (name: string) => Deno.env.get(name) ?? "";

const SUPABASE_URL = env("SUPABASE_URL");
const STRIPE_SECRET_KEY = env("STRIPE_SECRET_KEY");
const RESEND_API_KEY = env("RESEND_API_KEY");
const SWEEP_SECRET = env("EMAIL_SWEEP_SECRET");
// A test naming its own inbox, or a call naming one order, confirms either way.
const CONFIRMATIONS_ON = env("ORDER_CONFIRMATIONS") === "on";

const db = createClient(SUPABASE_URL, env("SUPABASE_SERVICE_ROLE_KEY"), {
  auth: { autoRefreshToken: false, persistSession: false },
});

const { claim, deliver, deliverCoded, releaseCutOff, sendConfirmation } =
  mailer(db, {
    resendKey: RESEND_API_KEY,
    from: env("EMAIL_FROM") || "Speedway 146 <hello@baytowngokarts.com>",
    // Replies go to the domain, and email-inbound forwards them to the track's Gmail.
    replyTo: env("EMAIL_REPLY_TO") || "hello@baytowngokarts.com",
    confirmationsOn: CONFIRMATIONS_ON,
  });

const { mintOffer } = promoCodes(db);

const { recover, settleOpen } = checkouts(db, STRIPE_SECRET_KEY);

const OFFER_PERCENT = 10;
const HOUR_MS = 60 * 60 * 1000;
const OFFER_LIFETIME_MS: Partial<Record<Kind, number>> = {
  checkout_offer: 72 * HOUR_MS,
  come_back_offer: 14 * 24 * HOUR_MS,
};

// Hours on the track's clock an email may go out in, end exclusive.
const SEND_WINDOW: Record<"checkout" | "lifecycle", [number, number]> = {
  checkout: [8, 21],
  lifecycle: [10, 18],
};

// Resend allows two requests a second across the whole account, so sends are spaced and capped.
const SEND_SPACING_MS = 600;
const PER_SWEEP: Record<"checkout" | "lifecycle", number> = {
  checkout: 40,
  lifecycle: 20,
};
const ORDER_PER_SWEEP = 40;

const SESSION_ID = /^cs_(live|test)_[A-Za-z0-9]+$/;

// How far back a given-up email keeps the answer failed. Job Watch tickets three failed answers in a row.
const GIVEN_UP_DAYS = 3;

type Candidate = {
  user_id: string;
  email: string;
  ref: string;
  attempt_id: string | null;
  items: CartLine[] | null;
  unsubscribe_token: string;
};

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function sameSecret(presented: string): boolean {
  if (!SWEEP_SECRET || presented.length !== SWEEP_SECRET.length) return false;
  let diff = 0;
  for (let i = 0; i < presented.length; i += 1) {
    diff |= presented.charCodeAt(i) ^ SWEEP_SECRET.charCodeAt(i);
  }
  return diff === 0;
}

const groupOf = (kind: Kind) =>
  CHECKOUT_KINDS.includes(kind) ? "checkout" : "lifecycle";

function inWindow(kind: Kind, now: Date): boolean {
  const [start, end] = SEND_WINDOW[groupOf(kind)];
  const hour = centralHour(now);
  return hour >= start && hour < end;
}

const unsubscribePage = (token: string) =>
  `https://baytowngokarts.com/unsubscribe?token=${encodeURIComponent(token)}`;
const unsubscribeOneClick = (token: string) =>
  `${SUPABASE_URL}/functions/v1/email-unsubscribe?token=${encodeURIComponent(token)}`;

const WRITE_TRIES = 3;

/* Runs one database write, trying again after a short pause when it errors. */
async function withRetries(
  write: () => PromiseLike<{ error: unknown }>,
): Promise<void> {
  let lastError: unknown = null;
  for (let tries = 0; tries < WRITE_TRIES; tries += 1) {
    if (tries > 0) await pause(500 * tries);
    const { error } = await write();
    if (!error) return;
    lastError = error;
  }
  throw lastError;
}

async function sendOne(
  kind: Kind,
  candidate: Candidate,
  deliverTo: string | null,
): Promise<"sent" | "held" | "failed"> {
  // A test names the account's rows and a separate inbox, so the real pipeline runs without mailing the customer.
  const to = deliverTo ?? candidate.email;
  const held = await claim(kind, candidate, to);
  if (!held) return "held";

  let offer: MintedOffer | null = null;
  let posted = false;
  let delivered = false;
  try {
    if (OFFER_KINDS.includes(kind)) {
      const minted = await mintOffer(
        {
          user_id: candidate.user_id,
          percent_off: OFFER_PERCENT,
          reason: kind,
        },
        OFFER_LIFETIME_MS[kind] ?? 72 * HOUR_MS,
      );
      offer = minted;
      await withRetries(() =>
        db
          .from("email_log")
          .update({ promo_code_id: minted.id })
          .eq("id", held.id),
      );
    }
    const email = renderEmail({
      kind,
      items: candidate.items,
      offer,
      unsubscribeUrl: unsubscribePage(candidate.unsubscribe_token),
    });
    posted = true;
    const providerId = await (offer ? deliverCoded : deliver)(
      to,
      kind,
      email,
      unsubscribeOneClick(candidate.unsubscribe_token),
      held.key,
    );
    delivered = true;
    const sentAt = new Date().toISOString();
    await withRetries(() =>
      db
        .from("email_log")
        .update({
          status: "sent",
          sent_at: sentAt,
          provider_id: providerId,
          promo_code_id: offer?.id ?? null,
        })
        .eq("id", held.id),
    );
    if (candidate.attempt_id) {
      const column =
        kind === "checkout_reminder" ? "reminder_sent_at" : "offer_sent_at";
      await withRetries(() =>
        db
          .from("checkout_attempts")
          .update({ [column]: sentAt })
          .eq("id", candidate.attempt_id),
      );
    }
    return "sent";
  } catch (cause) {
    const message = cause instanceof Error ? cause.message : String(cause);
    // Once mailed, the code must keep working and the row must not be retried, so a log failure is only reported.
    if (delivered) {
      console.error(
        "email-sweep: %s %s went out but was not stamped: %s",
        kind,
        candidate.ref,
        message,
      );
      return "sent";
    }
    console.error(
      "email-sweep: %s %s failed: %s",
      kind,
      candidate.ref,
      message,
    );
    // The customer may hold this code, so it keeps working and the send is raised instead of minting another.
    if (offer && posted && !(cause instanceof MailRefused)) {
      await db
        .from("email_log")
        .update({
          status: "failed",
          attempts: MAX_ATTEMPTS,
          error: CUT_OFF_CODE,
        })
        .eq("id", held.id);
      return "failed";
    }
    // A code nobody received is withdrawn, so the retry mints a fresh one and the 90-day limit isn't spent.
    if (offer) await db.from("promo_codes").delete().eq("id", offer.id);
    await db
      .from("email_log")
      .update({ status: "failed", error: message.slice(0, 1000) })
      .eq("id", held.id);
    return "failed";
  }
}

/* Emails that failed their last allowed try. Each keeps every answer failed until its attempts are set
   back to 0, so the next sweep sends it, or its row is deleted. */
async function givenUp() {
  const since = new Date(Date.now() - GIVEN_UP_DAYS * 24 * HOUR_MS);
  const { data, error } = await db
    .from("email_log")
    .select("kind")
    .eq("status", "failed")
    .gte("attempts", MAX_ATTEMPTS)
    .gte("created_at", since.toISOString());
  if (error) throw error;
  const kinds: Record<string, number> = {};
  for (const row of (data ?? []) as { kind: string }[]) {
    kinds[row.kind] = (kinds[row.kind] ?? 0) + 1;
  }
  return { count: data?.length ?? 0, kinds };
}

/* Confirms orders from the last day that checkout-complete didn't confirm. */
async function confirmOrders(options: Options) {
  const named = options.deliverTo !== null || options.orderId !== null;
  if (!CONFIRMATIONS_ON && !named && !options.dryRun) {
    return { skipped: "order confirmations are switched off" };
  }
  const { data, error } = await db.rpc("order_confirmations_due", {
    p_limit: options.dryRun ? 500 : ORDER_PER_SWEEP,
    p_user_id: options.onlyUserId,
    p_purchase_id: options.orderId,
  });
  if (error) throw error;
  const due = (data ?? []) as OrderDue[];

  if (options.dryRun) {
    return {
      switchedOn: CONFIRMATIONS_ON,
      due: due.length,
      orders: due.map((order) => order.order_number),
    };
  }
  const tally = { sent: 0, held: 0, failed: 0 };
  for (const order of due) {
    tally[await sendConfirmation(order, options.deliverTo)] += 1;
    await pause(SEND_SPACING_MS);
  }
  return tally;
}

type Options = {
  dryRun: boolean;
  kinds: EmailKind[];
  onlyUserId: string | null;
  deliverTo: string | null;
  orderId: string | null;
  ignoreWindow: boolean;
};

const ADDRESS = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ALL_KINDS: readonly EmailKind[] = [ORDER_KIND, ...KINDS];

function readOptions(body: Record<string, unknown>): Options | string {
  const kinds = Array.isArray(body.kinds) ? body.kinds : ALL_KINDS;
  if (
    !kinds.every((kind) =>
      (ALL_KINDS as readonly string[]).includes(String(kind)),
    )
  ) {
    return `kinds must be drawn from ${ALL_KINDS.join(", ")}`;
  }
  const onlyUserId =
    typeof body.onlyUserId === "string" ? body.onlyUserId : null;
  const deliverTo =
    typeof body.deliverTo === "string" ? body.deliverTo.trim() : null;
  if (deliverTo && (!onlyUserId || !ADDRESS.test(deliverTo))) {
    return "deliverTo needs a valid address and an onlyUserId";
  }
  const orderId = typeof body.orderId === "string" ? body.orderId : null;
  if (orderId && !UUID.test(orderId)) return "orderId must be a purchase id";
  return {
    dryRun: body.dryRun === true,
    kinds: kinds as EmailKind[],
    onlyUserId,
    deliverTo,
    // Confirms that one order at any age, and nothing else this run.
    orderId,
    // Only with one named account, so a mistyped body can't mail the whole list at midnight.
    ignoreWindow: body.ignoreWindow === true && onlyUserId !== null,
  };
}

/* Renders every kind with sample content and sends it to one address. */
async function preview(to: string, kinds: EmailKind[]) {
  const sent: Record<string, string> = {};
  for (const kind of kinds) {
    const email =
      kind === ORDER_KIND
        ? renderEmail({
            kind,
            order: {
              number: "SPW146-2026-482913",
              items: [
                { product_name: "15 Tickets", price: 14999, quantity: 1 },
              ],
              total: 17016,
              placedAt: new Date(),
            },
          })
        : renderEmail({
            kind,
            items: [
              { id: "prod_single_kart_15", quantity: 2 },
              { id: "prod_party_bounce_upgrade", quantity: 1 },
            ],
            offer: OFFER_KINDS.includes(kind)
              ? {
                  code: "RACE-K7M2QX",
                  percentOff: OFFER_PERCENT,
                  expiresAt: new Date(
                    Date.now() + (OFFER_LIFETIME_MS[kind] ?? 0),
                  ),
                }
              : null,
            unsubscribeUrl:
              "https://baytowngokarts.com/unsubscribe?token=preview",
          });
    sent[kind] = await deliver(
      to,
      kind,
      { ...email, subject: `[Preview] ${email.subject}` },
      kind === ORDER_KIND
        ? null
        : `${SUPABASE_URL}/functions/v1/email-unsubscribe?token=preview`,
      crypto.randomUUID(),
    );
    await pause(SEND_SPACING_MS);
  }
  return sent;
}

serve(async (req: Request) => {
  if (req.method !== "POST") return json({ error: "POST only." }, 405);
  if (!sameSecret(req.headers.get("x-sweep-secret") ?? "")) {
    return json({ error: "That secret does not open this sweep." }, 401);
  }
  if (!RESEND_API_KEY || !STRIPE_SECRET_KEY) {
    console.error(
      "email-sweep: RESEND_API_KEY or STRIPE_SECRET_KEY is not set",
    );
    return json({ error: "The sweep is not configured." }, 503);
  }

  const body = await req.json().catch(() => ({}));
  const options = readOptions(body ?? {});
  if (typeof options === "string") return json({ error: options }, 400);

  try {
    if (typeof body?.previewTo === "string") {
      return json({ preview: await preview(body.previewTo, options.kinds) });
    }

    if (Array.isArray(body?.recoverSessions)) {
      const ids = body.recoverSessions.map(String);
      if (
        !ids.length ||
        ids.length > 20 ||
        !ids.every((id: string) => SESSION_ID.test(id))
      ) {
        return json(
          { error: "recoverSessions takes 1 to 20 Checkout session ids" },
          400,
        );
      }
      return json({
        dryRun: options.dryRun,
        recovered: await recover(ids, options.dryRun),
      });
    }

    const settled = await settleOpen(options.dryRun);
    const cutOff = options.dryRun ? null : await releaseCutOff();
    const now = new Date();
    const report: Record<string, unknown> = {};
    const budget = { ...PER_SWEEP };

    for (const kind of options.kinds) {
      if (kind === ORDER_KIND) {
        report[kind] = await confirmOrders(options);
        continue;
      }
      if (options.orderId) continue;
      const group = groupOf(kind);
      if (!options.ignoreWindow && !inWindow(kind, now) && !options.dryRun) {
        report[kind] = { skipped: "outside sending hours" };
        continue;
      }
      const { data, error } = await db.rpc("email_candidates", {
        p_kind: kind,
        p_limit: options.dryRun ? 500 : budget[group],
        p_user_id: options.onlyUserId,
      });
      if (error) throw error;
      const due = (data ?? []) as Candidate[];

      if (options.dryRun) {
        report[kind] = { due: due.length, users: due.map((c) => c.user_id) };
        continue;
      }

      const tally = { sent: 0, held: 0, failed: 0 };
      for (const candidate of due) {
        if (budget[group] <= 0) break;
        const outcome = await sendOne(kind, candidate, options.deliverTo);
        tally[outcome] += 1;
        if (outcome === "sent") budget[group] -= 1;
        await pause(SEND_SPACING_MS);
      }
      report[kind] = tally;
    }

    const dropped = await givenUp();
    const answer: Record<string, unknown> = {
      dryRun: options.dryRun,
      settled,
      cutOff,
      report,
      givenUp: dropped,
    };
    // Job Watch reads a top-level error in this answer as a failed call, so a dropped email is raised.
    if (dropped.count > 0) {
      answer.error = `${dropped.count} email(s) failed ${MAX_ATTEMPTS} times in the last ${GIVEN_UP_DAYS} days and will not be sent: ${Object.entries(
        dropped.kinds,
      )
        .map(([kind, n]) => `${n} ${kind}`)
        .join(", ")}`;
    }
    return json(answer);
  } catch (cause) {
    console.error(
      "email-sweep: %s",
      cause instanceof Error ? cause.message : cause,
    );
    return json({ error: "The sweep stopped early." }, 500);
  }
});
