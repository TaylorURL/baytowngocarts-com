import {
  isPaid,
  paymentFailed,
  type StripeSession,
} from "../../utils/orders/OrderUtility.ts";

/* Keeps a single-use code on one payable checkout at a time. A code is only spent once a checkout is paid,
   so without this two checkouts opened with it could both be paid at the discount. */

// deno-lint-ignore no-explicit-any
type Db = any;

type StripeSessions = {
  expire: (id: string) => Promise<unknown>;
  retrieve: (
    id: string,
    params: { expand: string[] },
  ) => Promise<
    Pick<StripeSession, "status" | "payment_status" | "payment_intent">
  >;
};

export type Attempt = {
  id: string;
  stripe_session_id: string;
  status: string;
  created_at: string;
};

type Closing = "closed" | "used" | "settling";

export type Hold = "held" | "used" | "settling" | "superseded";

const isNewer = (one: Attempt, other: Attempt) =>
  one.created_at === other.created_at
    ? one.id > other.id
    : one.created_at > other.created_at;

export function promoHolds(db: Db, sessions: StripeSessions) {
  /* Closes a session so it can't be paid, unless it was finished first: paid is "used",
     and a payment still on its way is "settling". */
  async function close(sessionId: string): Promise<Closing> {
    try {
      await sessions.expire(sessionId);
    } catch (cause) {
      // Stripe refuses to expire a session that is already expired or finished.
      const session = await sessions.retrieve(sessionId, {
        expand: ["payment_intent"],
      });
      if (isPaid(session)) return "used";
      if (session.status === "complete" && !paymentFailed(session))
        return "settling";
      if (session.status !== "complete" && session.status !== "expired")
        throw cause;
    }
    // Void, not expired, so no cart reminder goes out for it.
    const { error } = await db
      .from("checkout_attempts")
      .update({ status: "void", closed_at: new Date().toISOString() })
      .eq("stripe_session_id", sessionId)
      .in("status", ["open", "expired"]);
    if (error) console.error("checkout: could not void %s", sessionId, error);
    return "closed";
  }

  /* Run after `own` is saved: every checkout sees the ones saved before it, so of two opened at once
     the newer always closes the older. Anything but "held" means `own` was closed. */
  async function hold(promoCodeId: string, own: Attempt): Promise<Hold> {
    const { data, error } = await db
      .from("checkout_attempts")
      .select("id, stripe_session_id, status, created_at")
      .eq("promo_code_id", promoCodeId)
      .in("status", ["open", "completed"])
      .neq("id", own.id);
    if (error) throw error;
    const others = (data ?? []) as Attempt[];

    let outcome: Hold = "held";
    if (others.some(({ status }) => status === "completed")) outcome = "used";
    else if (others.some((other) => isNewer(other, own)))
      outcome = "superseded";
    else {
      for (const other of others) {
        const closing = await close(other.stripe_session_id);
        if (closing !== "closed" && outcome !== "used") outcome = closing;
      }
    }
    if (outcome !== "held") await close(own.stripe_session_id);
    return outcome;
  }

  return { close, hold };
}
