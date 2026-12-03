import { useSyncExternalStore } from "react";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { parsePriceString } from "../../utils/pricing/PricingUtility.js";
import {
  STRIPE_PARTY_PACKAGES,
  STRIPE_PRODUCTS,
} from "../../constants/checkout/StripeConstants.js";

const CATALOG = new Map(
  [...STRIPE_PRODUCTS, ...STRIPE_PARTY_PACKAGES].map((product) => [
    product.id,
    product,
  ]),
);

const MAX_QUANTITY = 100;

/* Today's product for an id, or null if it's no longer sold. */
export const productById = (id) => CATALOG.get(id) ?? null;

/* Saved as id and count and rebuilt from today's catalog, so an old cart checks out
   at current prices instead of being refused as tampered. */
const rebuild = (lines) =>
  (Array.isArray(lines) ? lines : []).flatMap((line) => {
    const product = productById(line?.id);
    const quantity = Number(line?.quantity);
    if (!product || !Number.isInteger(quantity)) return [];
    if (quantity < 1 || quantity > MAX_QUANTITY) return [];
    return [{ product, quantity }];
  });

/* Persisted, because checkout leaves for Stripe with a full page load. `skipHydration` keeps the
   saved cart out of hydration (the prerendered header has an empty cart); App reads it back after. */
export const useCart = create(
  persist(
    (set, get) => ({
      items: [],
      promoCode: "",
      addItem: (product, quantity = 1) => {
        const items = get().items;
        const existingItem = items.find(
          (item) => item.product.id === product.id,
        );
        if (existingItem) {
          set({
            items: items.map((item) =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item,
            ),
          });
        } else {
          set({ items: [...items, { product, quantity }] });
        }
      },
      /* One write for a whole selection, so subscribers re-render once, not once per line. */
      addItems: (entries) => {
        const items = [...get().items];
        entries.forEach(({ product, quantity }) => {
          if (!(quantity > 0)) return;
          const index = items.findIndex(
            (item) => item.product.id === product.id,
          );
          if (index === -1) {
            items.push({ product, quantity });
          } else {
            items[index] = {
              ...items[index],
              quantity: items[index].quantity + quantity,
            };
          }
        });
        set({ items });
      },
      /* Replaces the cart with saved lines, as a reminder email's link does. */
      restoreItems: (lines) => {
        const items = rebuild(lines);
        if (items.length) set({ items });
      },
      removeItem: (productId) => {
        set({
          items: get().items.filter((item) => item.product.id !== productId),
        });
      },
      updateQuantity: (productId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(productId);
          return;
        }
        set({
          items: get().items.map((item) =>
            item.product.id === productId ? { ...item, quantity } : item,
          ),
        });
      },
      setPromoCode: (promoCode) =>
        set({
          promoCode: String(promoCode || "")
            .trim()
            .toUpperCase(),
        }),
      clearCart: () => set({ items: [], promoCode: "" }),
      getTotal: () =>
        get().items.reduce(
          (total, item) =>
            total + parsePriceString(item.product.price) * item.quantity,
          0,
        ),
      getTotalItems: () =>
        get().items.reduce((total, item) => total + item.quantity, 0),
    }),
    {
      name: "speedway146-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      partialize: (state) => ({
        items: state.items.map(({ product, quantity }) => ({
          id: product.id,
          quantity,
        })),
        promoCode: state.promoCode,
      }),
      merge: (saved, current) => ({
        ...current,
        items: rebuild(saved?.items),
        promoCode: typeof saved?.promoCode === "string" ? saved.promoCode : "",
      }),
    },
  ),
);

const subscribeToHydration = (onChange) =>
  useCart.persist.onFinishHydration(onChange);

/* True once the saved cart has been read back into the store. */
export const useCartHydrated = () =>
  useSyncExternalStore(
    subscribeToHydration,
    () => useCart.persist.hasHydrated(),
    () => false,
  );
