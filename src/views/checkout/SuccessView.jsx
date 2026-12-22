import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import FactList from "../../components/ui/FactList.jsx";
import { Skeleton, SkeletonRegion } from "../../components/ui/Skeleton.jsx";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import AuthShell from "../../components/layout/AuthShell.jsx";
import { useAuth } from "../../hooks/auth/useAuth";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import { useCart } from "../../hooks/carts/useCart";
import { priceStringToCents } from "../../utils/pricing/PricingUtility.js";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Order Confirmed | Speedway 146 Baytown",
  description:
    "Your Speedway 146 order is confirmed. Bring the receipt and a valid ID to the gate, and sign the waiver in person before you race.",
  canonical: "/success",
  robots: "noindex, nofollow",
  crumbs: [{ name: "Order Confirmed", path: "/success" }],
  openGraph: {
    "og:title": "Order Confirmed | Speedway 146 Baytown",
    "og:description":
      "Your Speedway 146 order is confirmed. Bring the receipt and a valid ID to the gate, and sign the waiver in person before you race.",
    "og:url": SITE_URL + "/success",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const ACTIONS = "mt-6 flex flex-col gap-3";

const EMAIL_LINE = "Your order confirmation is sent to you.";

const BEFORE_YOU_COME = [
  {
    label: "Photo ID",
    value: "Bring a valid ID. Waivers are signed at the front desk.",
  },
  {
    label: "Race tickets",
    value: "One ticket is one five-minute race. A double seater takes two.",
  },
  {
    label: "Parties",
    value: (
      <>
        Call{" "}
        <a
          href={CONTACT_INFO.phoneTel}
          className="whitespace-nowrap font-semibold underline underline-offset-4"
        >
          {CONTACT_INFO.phone}
        </a>{" "}
        to set your date.
      </>
    ),
  },
];

/* Asks the server to save the order and send its confirmation from what Stripe says was paid.
   Returns true once saved. */
async function completeOnServer(sessionId) {
  try {
    const { data, error } = await (
      await supabaseClient()
    ).functions.invoke("checkout-complete", { body: { sessionId } });
    return !error && Boolean(data?.order);
  } catch {
    return false;
  }
}

const SuccessView = () => {
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { clearCart } = useCart();
  const serverCall = useRef(null);
  const purchaseAttempted = useRef(false);

  /* The server saves and confirms the order; only if that fails does the page write it from the cart.
     stripe_session_id is unique, so the order is recorded once whoever writes first. */
  useEffect(() => {
    const createPurchase = async () => {
      const sessionId = searchParams.get("session_id");
      if (!sessionId) {
        setLoading(false);
        return;
      }
      if (!serverCall.current) serverCall.current = completeOnServer(sessionId);
      if (await serverCall.current) {
        localStorage.removeItem("pendingPurchase");
        clearCart();
        setLoading(false);
        return;
      }
      if (!user) {
        setLoading(false);
        return;
      }
      if (purchaseAttempted.current) return;
      purchaseAttempted.current = true;

      try {
        const { data: existingPurchase } = await (
          await supabaseClient()
        )
          .from("purchases")
          .select("id")
          .eq("stripe_session_id", sessionId)
          .limit(1);

        if (existingPurchase && existingPurchase.length > 0) {
          localStorage.removeItem("pendingPurchase");
          clearCart();
          setLoading(false);
          return;
        }

        const pendingPurchaseStr = localStorage.getItem("pendingPurchase");
        if (!pendingPurchaseStr) {
          setLoading(false);
          return;
        }

        const pendingPurchase = JSON.parse(pendingPurchaseStr);
        const orderNumber = `SPW146-${new Date().getFullYear()}-${Date.now().toString().slice(-6)}`;

        const purchaseData = {
          user_id: user.id,
          order_number: orderNumber,
          items: pendingPurchase.items.map((item) => {
            const priceCents = priceStringToCents(item.price);
            return {
              product_name: item.name,
              price: priceCents,
              quantity: item.quantity,
              subtotal: priceCents * item.quantity,
            };
          }),
          total_amount: Math.round(pendingPurchase.total * 100),
          total_quantity: pendingPurchase.totalQuantity,
          status: "completed",
          stripe_session_id: sessionId,
          customer_email: user.email,
        };

        const { error } = await (
          await supabaseClient()
        )
          .from("purchases")
          .insert(purchaseData);
        if (error && error.code !== "23505") {
          console.error("Error creating purchase:", error);
        }

        localStorage.removeItem("pendingPurchase");
        clearCart();
      } catch (error) {
        console.error("Error in createPurchase:", error);
      }

      setLoading(false);
    };

    createPurchase();
  }, [searchParams, user]);

  /* Both states share one card, so nothing moves when the reply comes. The two descriptions wrap alike. */
  const email = loading ? (
    <span aria-hidden="true" className="grid">
      <span className="invisible [grid-area:1/1]">{EMAIL_LINE}</span>
      <Skeleton className="h-full [grid-area:1/1]" />
    </span>
  ) : (
    EMAIL_LINE
  );

  return (
    <AuthShell
      wide
      photo="sams"
      title={loading ? "One moment." : "You're in."}
      description={
        loading
          ? "Processing your payment. Stay on this page."
          : "Payment confirmed. We'll see you trackside."
      }
    >
      {!loading && <RouteMeta metadata={metadata} />}
      <FactList
        items={[{ label: "Email", value: email }, ...BEFORE_YOU_COME]}
      />
      {loading ? (
        <SkeletonRegion label="Processing your payment…" className={ACTIONS}>
          <Skeleton className="h-[3.25rem]" />
          <Skeleton className="h-[3.25rem]" />
        </SkeletonRegion>
      ) : (
        <div className={ACTIONS}>
          <Button to="/dashboard" fullWidth>
            View my purchases
          </Button>
          <Button to="/" variant="outline" fullWidth>
            Return to home
          </Button>
        </div>
      )}
    </AuthShell>
  );
};

export default SuccessView;
