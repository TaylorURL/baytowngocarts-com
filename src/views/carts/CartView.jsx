import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCart, useCartHydrated } from "../../hooks/carts/useCart";
import { useAuth } from "../../hooks/auth/useAuth";
import {
  createCheckoutSession,
  lookUpPromo,
} from "../../services/checkout/CheckoutService.js";
import { savePending } from "../../services/checkout/PendingPurchaseService.js";
import {
  calculateFees,
  discountName,
} from "../../utils/pricing/OrderFeeUtility.js";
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
import OrderSummary from "./parts/OrderSummary.jsx";
import PromoCodeField from "./parts/PromoCodeField.jsx";

export const metadata = {
  title: "Your Cart | Speedway 146 Go-Karts Baytown",
  description:
    "Review the race tickets and party packages in your cart, check the group discount and the tax, then head to checkout.",
  canonical: "/cart",
  robots: "noindex, follow",
  crumbs: [{ name: "Cart", path: "/cart" }],
};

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
      const usedCode = fees.usePromo ? promoCode : "";
      const totalQuantity = getTotalItems();
      const { url, sessionId } = await createCheckoutSession(
        checkoutItems,
        usedCode,
      );
      savePending(sessionId, {
        items: checkoutItems,
        subtotal: fees.subtotal,
        serviceFee: fees.serviceFee,
        total: fees.total,
        totalQuantity,
        promoCode: usedCode,
      });
      window.location.href = url;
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
