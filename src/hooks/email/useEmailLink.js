import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import { useCart, useCartHydrated } from "../carts/useCart";
import { useToast } from "../toasts/useToast.js";

/* `add=prod_single_kart_15:2,prod_party_bounce_upgrade:1`, as the emails write it. */
const parseCartParam = (value) =>
  String(value || "")
    .split(",")
    .map((entry) => {
      const [id, quantity] = entry.split(":");
      return { id, quantity: Number(quantity) };
    });

/* Reads an email button's `add` (rebuild the cart) and `code` (apply the offer) after the saved cart loads,
   then strips them from the URL so a refresh doesn't undo later changes. Checkout prices the code again. */
export function useEmailLink() {
  const [searchParams, setSearchParams] = useSearchParams();
  const cartReady = useCartHydrated();
  const { notify } = useToast();

  useEffect(() => {
    if (!cartReady) return;
    const add = searchParams.get("add");
    const code = searchParams.get("code");
    if (!add && !code) return;
    const { restoreItems, setPromoCode } = useCart.getState();
    if (add) restoreItems(parseCartParam(add));
    if (code) {
      setPromoCode(code);
      notify(
        `Code ${code.trim().toUpperCase()} is on your cart. The discount comes off at checkout.`,
      );
    }
    const rest = new URLSearchParams(searchParams);
    rest.delete("add");
    rest.delete("code");
    setSearchParams(rest, { replace: true });
  }, [cartReady, searchParams, setSearchParams, notify]);
}
