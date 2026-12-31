import { supabaseClient } from "../supabase/SupabaseService";

/* Checks the buyer's code for display only; create-checkout checks it again. A sign-up code
   mailed before the account existed is claimed by the first account with that address. */
export async function lookUpPromo(code) {
  const client = await supabaseClient();
  const { data: own, error } = await client
    .from("promo_codes")
    .select("percent_off, expires_at, redeemed_at")
    .eq("code", code)
    .maybeSingle();
  if (error) return { status: "error", message: "Couldn't check that code." };
  let data = own;
  if (!data) {
    const claimed = await client.rpc("claim_offer_code", { p_code: code });
    if (claimed.error) {
      return { status: "error", message: "Couldn't check that code." };
    }
    data = claimed.data?.[0] ?? null;
  }
  if (!data) {
    return {
      status: "invalid",
      message:
        "That code isn't valid on this account. A code only works on an account with the email it was sent to.",
    };
  }
  if (data.redeemed_at) {
    return { status: "invalid", message: "That code has already been used." };
  }
  if (new Date(data.expires_at).getTime() <= Date.now()) {
    return { status: "invalid", message: "That code has expired." };
  }
  return { status: "valid", percentOff: data.percent_off };
}

/* The buyer's identity comes from the session token, never from the body. */
export async function createCheckoutSession(checkoutItems, promoCode) {
  const { data, error } = await (
    await supabaseClient()
  ).functions.invoke("create-checkout", {
    body: {
      items: checkoutItems,
      successUrl: `${window.location.origin}/success`,
      cancelUrl: `${window.location.origin}/cart`,
      ...(promoCode ? { promoCode } : {}),
    },
  });
  if (error) {
    const refused = await error.context?.json?.().catch(() => null);
    throw new Error(refused?.error || "Please try again.");
  }
  if (!data?.url) {
    throw new Error("No checkout URL returned");
  }
  return { url: data.url, sessionId: data.sessionId };
}
