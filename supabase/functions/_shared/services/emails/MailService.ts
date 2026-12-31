import {
  OFFER_KINDS,
  ORDER_KIND,
  SIGNUP_KIND,
  renderEmail,
  type MailKind,
} from "../../utils/emails/MailTemplateUtility.ts";
import type { PurchaseItem } from "../../utils/orders/OrderUtility.ts";

/* Sends through Resend with email_log as the ledger. The log row is written first, and its unique
   (kind, ref) stops double sends; later sweeps retry a failed send up to three times. */

// deno-lint-ignore no-explicit-any
type Db = any;

// `key` is the Idempotency-Key, the same on every try of one row, so Resend mails it once.
// `offerId` is the code an earlier try may have mailed.
export type Claim = {
  id: string;
  attempts: number;
  key: string;
  offerId: string | null;
};

export type OrderDue = {
  purchase_id: string;
  user_id: string;
  email: string;
  order_number: string;
  items: PurchaseItem[];
  total_amount: number;
  placed_at: string;
};

export type MailConfig = {
  resendKey: string;
  from: string;
  replyTo: string;
  // Confirmations stay off until ORDER_CONFIRMATIONS is "on".
  confirmationsOn: boolean;
};

export const MAX_ATTEMPTS = 3;

/* Resend refused the message, so it is certain this try sent nothing. */
export class MailRefused extends Error {}

// No function run lasts this long, so a row still claimed after it belongs to a send that was cut off.
const CUT_OFF_MS = 10 * 60 * 1000;
const CUT_OFF = "cut off midway";
export const CUT_OFF_CODE =
  "cut off midway with a discount code: check whether the mail service sent it before sending it again";

export function mailer(db: Db, config: MailConfig) {
  /* Writes the log row for this send, or retakes one a failed send left. Null if someone else holds it. */
  async function claim(
    kind: MailKind,
    // A sign-up with no account has no user id.
    candidate: { user_id: string | null; ref: string },
    to: string,
  ): Promise<Claim | null> {
    const inserted = await db
      .from("email_log")
      .insert({
        user_id: candidate.user_id,
        email: to,
        kind,
        ref: candidate.ref,
      })
      .select("id, attempts")
      .single();
    if (!inserted.error) {
      const { id, attempts } = inserted.data;
      return { id, attempts, key: id, offerId: null };
    }
    if (inserted.error.code !== "23505") throw inserted.error;

    const held = await db
      .from("email_log")
      .select("id, attempts, status")
      .eq("kind", kind)
      .eq("ref", candidate.ref)
      .single();
    if (held.error) throw held.error;
    if (held.data.status !== "failed" || held.data.attempts >= MAX_ATTEMPTS) {
      return null;
    }
    const retaken = await db
      .from("email_log")
      .update({
        status: "claimed",
        attempts: held.data.attempts + 1,
        email: to,
        error: null,
      })
      .eq("id", held.data.id)
      .eq("status", "failed")
      .eq("attempts", held.data.attempts)
      .select("id, attempts, promo_code_id")
      .maybeSingle();
    if (retaken.error) throw retaken.error;
    if (!retaken.data) return null;
    const { id, attempts, promo_code_id } = retaken.data;
    return { id, attempts, key: id, offerId: promo_code_id ?? null };
  }

  /* Hands back sends that were cut off midway. One with no discount code is retried by a later sweep.
     One with a code counts as given up, because a retry would mint a second code. */
  async function releaseCutOff(): Promise<{ retried: number; raised: number }> {
    const before = new Date(Date.now() - CUT_OFF_MS).toISOString();
    const coded = `(${[...OFFER_KINDS, SIGNUP_KIND].join(",")})`;
    const raised = await db
      .from("email_log")
      .update({
        status: "failed",
        attempts: MAX_ATTEMPTS,
        error: CUT_OFF_CODE,
      })
      .eq("status", "claimed")
      .lt("updated_at", before)
      .filter("kind", "in", coded)
      .select("id");
    if (raised.error) throw raised.error;
    const retried = await db
      .from("email_log")
      .update({ status: "failed", error: CUT_OFF })
      .eq("status", "claimed")
      .lt("updated_at", before)
      .not("kind", "in", coded)
      .select("id");
    if (retried.error) throw retried.error;
    return { retried: retried.data.length, raised: raised.data.length };
  }

  /* Hands one message to Resend and returns its id. Any error but MailRefused may still have sent it.
     Confirmations get no one-click unsubscribe: they are receipts, not a list. */
  async function deliver(
    to: string,
    kind: MailKind,
    email: { subject: string; html: string; text: string },
    oneClick: string | null,
    idempotencyKey: string,
  ): Promise<string> {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": idempotencyKey,
      },
      body: JSON.stringify({
        from: config.from,
        to: [to],
        reply_to: config.replyTo,
        subject: email.subject,
        html: email.html,
        text: email.text,
        headers: oneClick
          ? {
              "List-Unsubscribe": `<${oneClick}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            }
          : {},
        tags: [
          { name: "site", value: "speedway146" },
          { name: "kind", value: kind },
        ],
      }),
    });
    const answer = await response.json().catch(() => ({}));
    if (response.ok && answer.id) return answer.id;
    const message = `resend answered ${response.status}: ${answer.message ?? "no id"}`;
    // A 409 means an earlier try under this key was taken; a 408, a 5xx or a cut-short answer proves nothing.
    const refused =
      response.status >= 400 &&
      response.status < 500 &&
      ![408, 409].includes(response.status);
    throw refused ? new MailRefused(message) : new Error(message);
  }

  /* `deliver` for a sweep's discount code: an unclear answer is asked again at once under the same key,
     because the kept code stops email_candidates from offering this send to a later sweep. */
  async function deliverCoded(
    ...message: Parameters<typeof deliver>
  ): Promise<string> {
    let unclear: unknown = null;
    for (let tries = 0; tries < MAX_ATTEMPTS; tries += 1) {
      if (tries > 0) {
        await new Promise((resolve) => setTimeout(resolve, 1000 * tries));
      }
      try {
        return await deliver(...message);
      } catch (cause) {
        // A refusal says nothing about an earlier try that was unclear.
        if (cause instanceof MailRefused && !unclear) throw cause;
        if (!(cause instanceof MailRefused)) unclear = cause;
      }
    }
    throw unclear;
  }

  async function sendConfirmation(
    order: OrderDue,
    deliverTo: string | null,
  ): Promise<"sent" | "held" | "failed"> {
    const to = deliverTo ?? order.email;
    const held = await claim(
      ORDER_KIND,
      { user_id: order.user_id, ref: order.purchase_id },
      to,
    );
    if (!held) return "held";
    try {
      const email = renderEmail({
        kind: ORDER_KIND,
        order: {
          number: order.order_number,
          items: order.items,
          total: order.total_amount,
          placedAt: new Date(order.placed_at),
        },
      });
      const providerId = await deliver(to, ORDER_KIND, email, null, held.key);
      const stamped = await db
        .from("email_log")
        .update({
          status: "sent",
          sent_at: new Date().toISOString(),
          provider_id: providerId,
        })
        .eq("id", held.id);
      if (stamped.error) throw stamped.error;
      return "sent";
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : String(cause);
      console.error(
        "mail: %s %s failed: %s",
        ORDER_KIND,
        order.purchase_id,
        message,
      );
      await db
        .from("email_log")
        .update({ status: "failed", error: message.slice(0, 1000) })
        .eq("id", held.id);
      return "failed";
    }
  }

  /* Confirms one order now, if confirmations are on and it hasn't been.
     "done" means it was already confirmed, here or by the sweep. */
  async function confirmPurchase(
    purchaseId: string,
  ): Promise<"sent" | "held" | "failed" | "done" | "off"> {
    if (!config.confirmationsOn) return "off";
    const { data, error } = await db.rpc("order_confirmations_due", {
      p_limit: 1,
      p_purchase_id: purchaseId,
    });
    if (error) throw error;
    const order = (data ?? [])[0] as OrderDue | undefined;
    return order ? await sendConfirmation(order, null) : "done";
  }

  return {
    claim,
    deliver,
    deliverCoded,
    releaseCutOff,
    sendConfirmation,
    confirmPurchase,
  };
}
