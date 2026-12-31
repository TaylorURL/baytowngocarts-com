// @ts-ignore
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
// @ts-ignore
import Stripe from "https://esm.sh/stripe@13.10.0?target=deno";
// @ts-ignore
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { orderNumber } from "../_shared/utils/orders/OrderUtility.ts";

// Server-to-server, so no CORS origin; Allow-Headers stays so Stripe's signature header gets through.
const corsHeaders = {
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, stripe-signature",
};
// @ts-ignore
const stripe = new Stripe(Deno.env.get("STRIPE_SECRET_KEY") || "", {
  apiVersion: "2023-10-16",
  httpClient: Stripe.createFetchHttpClient(),
});

const supabaseClient = createClient(
  // @ts-ignore
  Deno.env.get("SUPABASE_URL") ?? "",
  // @ts-ignore
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  },
);

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  const signature = req.headers.get("stripe-signature");
  // @ts-ignore
  const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET");

  if (!signature || !webhookSecret) {
    console.error("Missing signature or webhook secret");
    return new Response(
      JSON.stringify({
        error: "An internal error occurred. Please try again.",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }

  try {
    const body = await req.text();

    const event = await stripe.webhooks.constructEventAsync(
      body,
      signature,
      webhookSecret,
    );

    if (event.type === "checkout.session.completed") {
      const session = event.data.object;

      const lineItems = await stripe.checkout.sessions.listLineItems(
        session.id,
      );

      const items = [];
      for (const item of lineItems.data) {
        if (!item.description?.includes("fee")) {
          items.push({
            product_name: item.description,
            price: item.amount_total,
            quantity: item.quantity,
            subtotal: item.amount_total * item.quantity,
          });
        }
      }

      const purchaseData = {
        user_id: session.metadata?.user_id,
        items: items,
        total_amount: session.amount_total,
        total_quantity: items.reduce((sum, item) => sum + item.quantity, 0),
        status: "completed",
        stripe_session_id: session.id,
        customer_email:
          session.customer_email || session.customer_details?.email,
      };

      const insertPurchase = () =>
        supabaseClient
          .from("purchases")
          .insert({ ...purchaseData, order_number: orderNumber(new Date()) });
      // deno-lint-ignore no-explicit-any
      const numberTaken = (cause: any) =>
        cause?.code === "23505" &&
        String(cause.message).includes("order_number");

      let { error } = await insertPurchase();
      if (numberTaken(error)) ({ error } = await insertPurchase());

      // Any other 23505 means the success page saved this order first, which is not a failure.
      if (error && (error.code !== "23505" || numberTaken(error))) {
        console.error("Error saving purchase:", error);
        return new Response(
          JSON.stringify({
            error: "An internal error occurred. Please try again.",
          }),
          {
            status: 500,
            headers: { ...corsHeaders, "Content-Type": "application/json" },
          },
        );
      }

      // Close the checkout attempt and spend the code even if this delivery didn't write the order.
      const closedAt = new Date().toISOString();
      const { error: attemptError } = await supabaseClient
        .from("checkout_attempts")
        .update({ status: "completed", closed_at: closedAt })
        .eq("stripe_session_id", session.id)
        .in("status", ["open", "expired", "void"]);
      if (attemptError) {
        console.error("Error closing checkout attempt:", attemptError);
      }

      const promoCodeId = session.metadata?.promo_code_id;
      if (promoCodeId) {
        const { error: promoError } = await supabaseClient
          .from("promo_codes")
          .update({ redeemed_at: closedAt, redeemed_session_id: session.id })
          .eq("id", promoCodeId)
          .is("redeemed_at", null);
        if (promoError) {
          console.error("Error redeeming promo code:", promoError);
        }
      }
    }

    if (event.type === "checkout.session.expired") {
      const session = event.data.object;
      const { error } = await supabaseClient
        .from("checkout_attempts")
        .update({ status: "expired", closed_at: new Date().toISOString() })
        .eq("stripe_session_id", session.id)
        .eq("status", "open");
      if (error) {
        console.error("Error expiring checkout attempt:", error);
      }
    }

    return new Response(JSON.stringify({ received: true }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });
  } catch (err) {
    console.error("Webhook error:", err);
    return new Response(
      JSON.stringify({
        error: "An internal error occurred. Please try again.",
      }),
      {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      },
    );
  }
});
