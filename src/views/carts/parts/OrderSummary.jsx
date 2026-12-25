import { formatDollars } from "../../../utils/format/FormatUtility.js";
import {
  discountName,
  GROUP_DISCOUNT_DISPLAY,
  GROUP_DISCOUNT_THRESHOLD,
  SALES_TAX_DISPLAY,
} from "../../../utils/pricing/OrderFeeUtility.js";
import Button from "../../../components/ui/Button.jsx";

const SummaryRow = ({ label, value, className = "" }) => (
  <div className={`flex items-baseline justify-between gap-4 ${className}`}>
    <dt>{label}</dt>
    <dd className="font-semibold tabular-nums">{value}</dd>
  </div>
);

export default function OrderSummary({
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
