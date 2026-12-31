import {
  newPromoCode,
  type Offer,
} from "../../utils/emails/MailTemplateUtility.ts";

/* Draws the single-use codes that offer emails carry, for email-sweep and email-offer. */

// deno-lint-ignore no-explicit-any
type Db = any;

export type MintedOffer = Offer & { id: string };

type Terms = {
  user_id: string | null;
  // The address a code belongs to while it has no account.
  email?: string;
  percent_off: number;
  reason: string;
};

export function promoCodes(db: Db) {
  async function mintOffer(
    terms: Terms,
    lifetimeMs: number,
  ): Promise<MintedOffer> {
    const expiresAt = new Date(Date.now() + lifetimeMs);
    // A clash on the unique code is a one-in-a-billion draw; one more try covers it.
    for (let tries = 0; tries < 2; tries += 1) {
      const code = newPromoCode();
      const { data, error } = await db
        .from("promo_codes")
        .insert({ ...terms, code, expires_at: expiresAt.toISOString() })
        .select("id")
        .single();
      if (!error)
        return { id: data.id, code, percentOff: terms.percent_off, expiresAt };
      if (error.code !== "23505") throw error;
    }
    throw new Error("could not mint a unique promo code");
  }

  /* The code an earlier try may have mailed, so a retry sends the same one. */
  async function keptOffer(id: string): Promise<MintedOffer | null> {
    const { data, error } = await db
      .from("promo_codes")
      .select("id, code, percent_off, expires_at")
      .eq("id", id)
      .maybeSingle();
    if (error) throw error;
    if (!data) return null;
    return {
      id: data.id,
      code: data.code,
      percentOff: data.percent_off,
      expiresAt: new Date(data.expires_at),
    };
  }

  return { mintOffer, keptOffer };
}
