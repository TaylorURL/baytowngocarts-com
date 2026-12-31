import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { useLocation } from "react-router-dom";
import ErrorBoundary from "../shell/ErrorBoundary.jsx";
import { whenSettled } from "../../utils/timing/IdleUtility.js";
import { hasStoredSession } from "../../services/supabase/SupabaseService.js";
import { useCart } from "../../hooks/carts/useCart.js";

/* No reload if the file is missing: the visitor may have a form half filled in, so the offer just stays closed. */
const EmailOfferDialog = lazy(() => import("./EmailOfferDialog.jsx"));

/* The dialog is its own chunk, loaded only when it opens. It opens 2 s after the page settles, on public pages only,
   and never for signed-in visitors, code holders, crawlers, PageSpeed runs, or within two weeks of being closed. */

const STORE_KEY = "speedway146:email-offer";
const SNOOZE_MS = 14 * 24 * 60 * 60 * 1000;
// Two seconds lets the hero land first.
const DELAY_MS = 2000;
const RETRY_MS = 4000;
const PAGES = new Set([
  "/",
  "/about",
  "/pricing",
  "/events",
  "/contact",
  "/faq",
]);
const NOT_A_READER = /bot\b|crawler|spider|slurp|headlesschrome|lighthouse/i;

const readChoice = () => {
  try {
    return JSON.parse(window.localStorage.getItem(STORE_KEY) || "null");
  } catch {
    return null;
  }
};

/* A sign-up in another tab outlasts a dialog closed in this one. */
const remember = (state) => {
  if (state === "dismissed" && readChoice()?.state === "claimed") return;
  try {
    window.localStorage.setItem(
      STORE_KEY,
      JSON.stringify({ state, at: Date.now() }),
    );
  } catch {
    // If storage is blocked the answer is forgotten; at worst the offer shows again later.
  }
};

const wanted = () => {
  const choice = readChoice();
  if (choice?.state === "claimed") return false;
  if (choice?.state === "dismissed" && Date.now() - choice.at < SNOOZE_MS)
    return false;
  try {
    if (NOT_A_READER.test(navigator.userAgent || "")) return false;
    if (/[?&]psi=/.test(window.location.search)) return false;
  } catch {
    return false;
  }
  if (hasStoredSession()) return false;
  if (useCart.getState().promoCode) return false;
  return true;
};

/* Waits while someone is typing in a form or has a menu open. */
const busy = () => {
  const active = document.activeElement;
  if (
    active &&
    (active.isContentEditable ||
      ["INPUT", "TEXTAREA", "SELECT"].includes(active.tagName))
  ) {
    return true;
  }
  return Boolean(
    document.querySelector(
      '[aria-controls="mobile-menu"][aria-expanded="true"], [data-nav-panel][data-state="open"]',
    ),
  );
};

const EmailOffer = () => {
  const { pathname } = useLocation();
  const onPage = PAGES.has(pathname.replace(/\/+$/, "") || "/");
  const [settled, setSettled] = useState(false);
  const [open, setOpen] = useState(false);
  const claimed = useRef(false);

  useEffect(() => whenSettled(() => setSettled(true)), []);

  useEffect(() => {
    if (!settled || open || !onPage || !wanted()) return undefined;
    let timer = setTimeout(function show() {
      if (busy()) {
        timer = setTimeout(show, RETRY_MS);
        return;
      }
      if (wanted()) setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [settled, open, onPage]);

  const close = useCallback(() => {
    setOpen(false);
    if (!claimed.current) remember("dismissed");
  }, []);

  const onClaimed = useCallback(() => {
    claimed.current = true;
    remember("claimed");
  }, []);

  useEffect(() => {
    if (open && !onPage) close();
  }, [open, onPage, close]);

  if (!open) return null;
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <EmailOfferDialog
          page={pathname}
          onClose={close}
          onClaimed={onClaimed}
        />
      </Suspense>
    </ErrorBoundary>
  );
};

export default EmailOffer;
