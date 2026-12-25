const TRANSACTION_FEE_PERCENT = 0.04;
const PLATFORM_FEE_PERCENT = 0.01;
const COMBINED_FEE_PERCENT = TRANSACTION_FEE_PERCENT + PLATFORM_FEE_PERCENT;
const FIXED_FEE = 0.3;
const TEXAS_SALES_TAX_PERCENT = 0.0825;
export const GROUP_DISCOUNT_THRESHOLD = 15;
const GROUP_DISCOUNT_PERCENT = 0.1;
export const GROUP_DISCOUNT_DISPLAY = `${GROUP_DISCOUNT_PERCENT * 100}%`;
export const SALES_TAX_DISPLAY = `${TEXAS_SALES_TAX_PERCENT * 100}%`;

/* Mirrors create-checkout: a promo code and the group discount don't stack; the larger comes off before tax and fees. */
export function calculateFees(rawSubtotal, totalPeople, promoPercent = 0) {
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

export const discountName = (fees, promoCode) =>
  fees.usePromo
    ? `Promo ${promoCode} (${Math.round(fees.discountPercent * 100)}%)`
    : `Group Discount (${GROUP_DISCOUNT_DISPLAY})`;
