import { useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart, useCartHydrated } from "../../hooks/carts/useCart";
import { useAuth } from "../../hooks/auth/useAuth";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import { parsePriceString } from "../../utils/pricing/PricingUtility.js";
import { formatDollars } from "../../utils/format/FormatUtility.js";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import PageHero from "../../components/layout/PageHero.jsx";
import OrderLine from "../../components/pricing/OrderLine.jsx";
import OrderStatus from "../../components/pricing/OrderStatus.jsx";
import QuantityStepper from "../../components/pricing/QuantityStepper.jsx";
import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";

export const metadata = {
  title: "Your Cart | Speedway 146 Go-Karts Baytown",
  description:
    "Review the race tickets and party packages in your cart, check the group discount and the tax, then head to checkout.",
  canonical: "/cart",
  robots: "noindex, follow",
  crumbs: [{ name: "Cart", path: "/cart" }],
};

const TRANSACTION_FEE_PERCENT = 0.04;
const PLATFORM_FEE_PERCENT = 0.01;
const COMBINED_FEE_PERCENT = TRANSACTION_FEE_PERCENT + PLATFORM_FEE_PERCENT;
const FIXED_FEE = 0.3;
const TEXAS_SALES_TAX_PERCENT = 0.0825;
const GROUP_DISCOUNT_THRESHOLD = 15;
const GROUP_DISCOUNT_PERCENT = 0.1;
const PENDING_PURCHASE_KEY = "pendingPurchase";
const GROUP_DISCOUNT_DISPLAY = `${GROUP_DISCOUNT_PERCENT * 100}%`;
const SALES_TAX_DISPLAY = `${TEXAS_SALES_TAX_PERCENT * 100}%`;

/* Mirrors create-checkout: a promo code and the group discount don't stack; the larger comes off before tax and fees. */
function calculateFees(rawSubtotal, totalPeople, promoPercent = 0) {
  const qualifiesForGroupDiscount = totalPeople >= GROUP_DISCOUNT_THRESHOLD;
  const groupPercent = qualifiesForGroupDiscount ? GROUP_DISCOUNT_PERCENT : 0;
  const usePromo = promoPercent > groupPercent;
  const discountPercent = Math.max(groupPercent, promoPercent);
  const discount = rawSubtotal * discountPercent;
  const subtotal = rawSubtotal - discount;
  const salesTax = subtotal * TEXAS_SALES_TAX_PERCENT;
  const serviceFee = subtotal * COMBINED_FEE_PERCENT + FIXED_FEE;
  const total = subtotal + salesTax + serviceFee;
  return {
    rawSubtotal,
    discount,
    discountPercent,
    usePromo,
    qualifiesForGroupDiscount,
    subtotal,
    salesTax,
    serviceFee,
    total,
  };
}

/* Checks the buyer's code for display only; create-checkout checks it again. A sign-up code
   mailed before the account existed is claimed by the first account with that address. */
async function lookUpPromo(code) {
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
async function createCheckoutSession(checkoutItems, promoCode) {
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
  return data.url;
}
function CartItemRow({ item, onUpdateQuantity, onRemove }) {
  const { product, quantity } = item;
  const unitPrice = parsePriceString(product.price);
  return (
    <OrderLine
      name={product.name}
      detail={
        <>
          <span className="block">{product.description}</span>
          <span className="block tabular-nums">
            {formatDollars(unitPrice)} each
          </span>
        </>
      }
      price={formatDollars(unitPrice * quantity)}
    >
      <button
        type="button"
        onClick={() => onRemove(product.id)}
        aria-label={`Remove ${product.name} from cart`}
        className="min-h-11 px-3 font-semibold underline underline-offset-4"
      >
        Remove
      </button>
      <QuantityStepper
        quantity={quantity}
        productName={product.name}
        onDecrement={() => onUpdateQuantity(product.id, quantity - 1)}
        onIncrement={() => onUpdateQuantity(product.id, quantity + 1)}
      />
    </OrderLine>
  );
}

/* `hero` adds to the opening: the empty cart is all opening, beside a photo. */
const CartPage = ({ order, hero, children }) => (
  <>
    <RouteMeta metadata={metadata} />
    <OrderStatus order={order} />
    <PageHero
      compact
      surface="concrete"
      heading="Your cart"
      crumbs={metadata.crumbs}
      {...hero}
    />
    {!hero && (
      <Band surface="concrete" className="min-h-[45vh] pb-20 lg:pb-28">
        <div className="page-wrap">{children}</div>
      </Band>
    )}
  </>
);

const EmptyCart = ({ promoCode }) => (
  <div className="lg:min-h-[24rem] lg:pt-6">
    <h2 className="text-block">Nothing in here yet</h2>
    <p className="mt-3 max-w-[28rem] text-lg text-[var(--fg-muted)]">
      Pick race tickets or a party package to get started.
    </p>
    {promoCode && (
      <p className="mt-3 text-lg">
        Code <strong className="font-semibold">{promoCode}</strong> is saved. It
        comes off at checkout.
      </p>
    )}
    <Button to="/pricing" className="mt-8">
      See prices
    </Button>
  </div>
);

function PromoCodeField({ promoCode, promo, onApply, onRemove }) {
  const [draft, setDraft] = useState("");
  /* A code that was just entered and isn't coming off is read out once. OrderStatus reads out one that is. */
  const [refusal, setRefusal] = useState("");
  const isAwaited = useRef(false);
  const submit = (e) => {
    e.preventDefault();
    if (draft.trim()) {
      isAwaited.current = true;
      setRefusal("");
      onApply(draft);
    }
    setDraft("");
  };
  useEffect(() => {
    if (!isAwaited.current || !promo.message || promo.status === "checking")
      return;
    isAwaited.current = false;
    if (promo.status !== "valid") setRefusal(promo.message);
  }, [promo.status, promo.message]);
  const announcement = (
    <p role="alert" className="sr-only">
      {refusal}
    </p>
  );
  if (promoCode) {
    const tone =
      promo.status === "valid"
        ? "text-green-700"
        : promo.status === "checking"
          ? "text-[var(--fg-muted)]"
          : "text-race-700";
    return (
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold">Code {promoCode}</p>
          {promo.message && <p className={tone}>{promo.message}</p>}
        </div>
        <button
          type="button"
          onClick={() => {
            setRefusal("");
            onRemove();
          }}
          className="-mt-2 min-h-11 pl-3 font-semibold underline underline-offset-4"
        >
          Remove
        </button>
        {announcement}
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="flex flex-wrap gap-x-2 gap-y-1.5">
      <label htmlFor="promo-code" className="w-full font-semibold">
        Promo code
      </label>
      <input
        id="promo-code"
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        autoComplete="off"
        className="min-w-0 flex-1 rounded-md border-2 px-3 uppercase"
      />
      <Button type="submit" variant="secondary" size="sm">
        Apply
      </Button>
      {announcement}
    </form>
  );
}

const discountName = (fees, promoCode) =>
  fees.usePromo
    ? `Promo ${promoCode} (${Math.round(fees.discountPercent * 100)}%)`
    : `Group Discount (${GROUP_DISCOUNT_DISPLAY})`;

const SummaryRow = ({ label, value, className = "" }) => (
  <div className={`flex items-baseline justify-between gap-4 ${className}`}>
    <dt>{label}</dt>
    <dd className="font-semibold tabular-nums">{value}</dd>
  </div>
);

function OrderSummary({
  fees,
  totalItems,
  isProcessing,
  onCheckout,
  promoField,
  promoCode,
}) {
  const remainingForDiscount = GROUP_DISCOUNT_THRESHOLD - totalItems;
  return (
    <section
      data-theme="light"
      aria-labelledby="order-total"
      className="rounded-md p-6 sm:p-8 lg:sticky lg:top-[calc(var(--header-height)+1.5rem)]"
    >
      <h2 id="order-total" className="text-block">
        Order total
      </h2>
      <dl className="mt-6 space-y-3">
        <SummaryRow label="Total items:" value={totalItems} />
        <SummaryRow label="Subtotal:" value={formatDollars(fees.rawSubtotal)} />
        {fees.discount > 0 && (
          <SummaryRow
            label={`${discountName(fees, promoCode)}:`}
            value={`-${formatDollars(fees.discount)}`}
            className="text-green-700"
          />
        )}
        <SummaryRow
          label={`Sales tax (${SALES_TAX_DISPLAY}):`}
          value={formatDollars(fees.salesTax)}
        />
        <SummaryRow
          label="Transaction fee:"
          value={formatDollars(fees.serviceFee)}
        />
      </dl>
      {remainingForDiscount > 0 && (
        <p className="mt-4 text-[var(--fg-muted)]">
          {GROUP_DISCOUNT_THRESHOLD} or more items in one order:{" "}
          {GROUP_DISCOUNT_DISPLAY} off. Add {remainingForDiscount} more to get
          it.
        </p>
      )}
      <div className="mt-6 border-t border-[var(--border-strong)] pt-5">
        {promoField}
      </div>
      <p className="mt-6 flex items-baseline justify-between gap-4 border-t-2 border-asphalt-950 pt-5 font-display">
        <span className="text-2xl">Total:</span>{" "}
        <span className="text-4xl leading-none tabular-nums">
          {formatDollars(fees.total)}
        </span>
      </p>
      <Button
        fullWidth
        onClick={onCheckout}
        disabled={isProcessing}
        className="mt-6"
      >
        {isProcessing ? "Processing..." : "Proceed to checkout"}
      </Button>
      <p className="mt-4 text-center text-[var(--fg-muted)]">
        Secure payment powered by Stripe
      </p>
    </section>
  );
}
export default function CartView() {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const {
    items,
    promoCode,
    updateQuantity,
    removeItem,
    setPromoCode,
    getTotal,
    getTotalItems,
  } = useCart();
  const cartReady = useCartHydrated();
  const [isProcessing, setIsProcessing] = useState(false);
  const [promo, setPromo] = useState({ status: "idle" });

  useEffect(() => {
    if (!promoCode || authLoading) {
      setPromo({ status: "idle" });
      return;
    }
    if (!user) {
      setPromo({
        status: "signin",
        message:
          "Sign in at checkout with the email it was sent to and it comes off.",
      });
      return;
    }
    let current = true;
    setPromo({ status: "checking", message: "Checking…" });
    lookUpPromo(promoCode).then((result) => {
      if (!current) return;
      setPromo(
        result.status === "valid"
          ? { ...result, message: `${result.percentOff}% off is applied.` }
          : result,
      );
    });
    return () => {
      current = false;
    };
  }, [promoCode, user, authLoading]);

  /* An emailed link is still filling the cart, or a code is still being checked. */
  const [searchParams] = useSearchParams();
  const isSettled =
    cartReady &&
    !searchParams.has("add") &&
    !searchParams.has("code") &&
    (!promoCode || !["idle", "checking"].includes(promo.status));

  const promoPercent = promo.status === "valid" ? promo.percentOff / 100 : 0;

  const handleCheckout = async () => {
    if (!user) {
      navigate("/login", { state: { from: { pathname: "/cart" } } });
      return;
    }
    if (items.length === 0) return;
    setIsProcessing(true);
    try {
      const checkoutItems = items.map((item) => ({
        id: item.product.id,
        name: item.product.name,
        description: item.product.description,
        price: item.product.price,
        quantity: item.quantity,
      }));
      const fees = calculateFees(getTotal(), getTotalItems(), promoPercent);
      localStorage.setItem(
        PENDING_PURCHASE_KEY,
        JSON.stringify({
          items: checkoutItems,
          subtotal: fees.subtotal,
          serviceFee: fees.serviceFee,
          total: fees.total,
          totalQuantity: getTotalItems(),
        }),
      );
      const checkoutUrl = await createCheckoutSession(
        checkoutItems,
        fees.usePromo ? promoCode : undefined,
      );
      window.location.href = checkoutUrl;
    } catch (error) {
      alert(
        `Unable to process checkout: ${error.message || "Please try again."}`,
      );
      setIsProcessing(false);
    }
  };
  if (items.length === 0) {
    if (!cartReady) return <CartPage />;
    return (
      <CartPage
        order={isSettled ? { lines: [] } : null}
        hero={{
          photo: "redKart",
          children: <EmptyCart promoCode={promoCode} />,
        }}
      />
    );
  }
  const totalItems = getTotalItems();
  const fees = calculateFees(getTotal(), totalItems, promoPercent);
  const order = {
    lines: items.map(({ product, quantity }) => ({
      name: product.name,
      quantity,
    })),
    itemCount: `${totalItems} ${totalItems === 1 ? "item" : "items"}`,
    total: formatDollars(fees.total),
    discount: fees.discount > 0 ? discountName(fees, promoCode) : undefined,
  };
  const hasParty = items.some((item) => item.product.isPartyPackage);
  return (
    <CartPage order={isSettled ? order : null}>
      <div className="grid gap-12 lg:grid-cols-12 lg:items-start lg:gap-16">
        <div className="lg:col-span-7">
          <h2 className="sr-only">Tickets and packages</h2>
          <ul className="border-b border-[var(--border-default)]">
            {items.map((item) => (
              <CartItemRow
                key={item.product.id}
                item={item}
                onUpdateQuantity={updateQuantity}
                onRemove={removeItem}
              />
            ))}
          </ul>
          {hasParty && (
            <p className="mt-5">
              We set party dates by phone. Call{" "}
              <a
                href={CONTACT_INFO.phoneTel}
                className="whitespace-nowrap font-semibold underline underline-offset-4"
              >
                {CONTACT_INFO.phone}
              </a>
              .
            </p>
          )}
          <Button to="/pricing" variant="outline" size="sm" className="mt-6">
            Add more
          </Button>
        </div>
        <div className="lg:col-span-5">
          <OrderSummary
            fees={fees}
            totalItems={totalItems}
            isProcessing={isProcessing}
            onCheckout={handleCheckout}
            promoCode={promoCode}
            promoField={
              <PromoCodeField
                promoCode={promoCode}
                promo={
                  promo.status === "valid" && !fees.usePromo
                    ? {
                        status: "idle",
                        message:
                          "Your group discount is as big, so the code stays good for another order.",
                      }
                    : promo
                }
                onApply={setPromoCode}
                onRemove={() => setPromoCode("")}
              />
            }
          />
        </div>
      </div>
    </CartPage>
  );
}
