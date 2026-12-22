import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Button from "../ui/Button.jsx";
import Icon from "../ui/Icon.jsx";
import Wing from "../ui/Wing.jsx";

/* The code is mailed, not shown, because mailing it proves the address is real.
   On touch devices the dialog takes focus, not the field, so the keyboard doesn't cover it before it's read. */

const ENDPOINT = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/email-offer`
  : "";
const REQUEST_TIMEOUT_MS = 15000;
const LOOKS_LIKE_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const FROM_ADDRESS = "hello@baytowngokarts.com";
const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([tabindex="-1"]), [tabindex]:not([tabindex="-1"])';

const NEXT_STEPS = [
  "Tap the button in the email and the code goes on your cart, or type it in the promo code box.",
  "At checkout, sign in or create an account with this same email address.",
  "10% comes off race tickets and party packages.",
];

async function requestCode(email, pitCrew, page) {
  if (!ENDPOINT) {
    return { error: "Sign-ups aren't available right now. Please try later." };
  }
  const controller =
    typeof AbortController === "undefined" ? null : new AbortController();
  const timer = controller
    ? setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)
    : 0;
  try {
    const response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, pit_crew: pitCrew, page }),
      signal: controller?.signal,
    });
    const answer = await response.json().catch(() => ({}));
    if (
      response.ok &&
      (answer.status === "sent" || answer.status === "already")
    ) {
      return { status: answer.status };
    }
    return {
      error: answer.error || "That didn't go through. Please try again.",
    };
  } catch {
    return {
      error:
        "We couldn't reach the server. Check your connection and try again.",
    };
  } finally {
    clearTimeout(timer);
  }
}

const EmailOfferDialog = ({ page, onClose, onClaimed }) => {
  const titleId = useId();
  const descriptionId = useId();
  const inputId = useId();
  const errorId = useId();
  const panelRef = useRef(null);
  const inputRef = useRef(null);
  const doneRef = useRef(null);
  const [email, setEmail] = useState("");
  const [pitCrew, setPitCrew] = useState("");
  const [state, setState] = useState({ status: "ready" });

  useEffect(() => {
    const root = document.getElementById("root");
    const returnTo = document.activeElement;
    const html = document.documentElement;
    const before = {
      overflow: html.style.overflow,
      gutter: html.style.scrollbarGutter,
    };
    root?.setAttribute("inert", "");
    html.style.scrollbarGutter = "stable";
    html.style.overflow = "hidden";

    let mouse = false;
    try {
      mouse = window.matchMedia("(pointer: fine)").matches;
    } catch {
      // Without the media query, assume a phone.
    }
    (mouse ? inputRef.current : panelRef.current)?.focus({
      preventScroll: true,
    });

    return () => {
      root?.removeAttribute("inert");
      html.style.overflow = before.overflow;
      html.style.scrollbarGutter = before.gutter;
      if (returnTo && document.contains(returnTo)) {
        returnTo.focus?.({ preventScroll: true });
      }
    };
  }, []);

  useEffect(() => {
    if (state.status === "sent" || state.status === "already") {
      doneRef.current?.focus({ preventScroll: true });
    }
  }, [state.status]);

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      event.stopPropagation();
      onClose();
      return;
    }
    if (event.key !== "Tab" || !panelRef.current) return;
    const stops = [...panelRef.current.querySelectorAll(FOCUSABLE)].filter(
      (node) => node.offsetParent !== null,
    );
    if (!stops.length) return;
    const first = stops[0];
    const last = stops[stops.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (
      !event.shiftKey &&
      (document.activeElement === last ||
        document.activeElement === panelRef.current)
    ) {
      event.preventDefault();
      first.focus();
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    if (state.status === "sending") return;
    const address = email.trim();
    if (!LOOKS_LIKE_EMAIL.test(address)) {
      setState({
        status: "error",
        message: "Enter the email address you'd like the code sent to.",
      });
      inputRef.current?.focus();
      return;
    }
    setState({ status: "sending" });
    const result = await requestCode(address, pitCrew, page);
    if (result.status) {
      onClaimed();
      setState({ status: result.status, email: address });
      return;
    }
    setState({ status: "error", message: result.error });
    inputRef.current?.focus();
  };

  const done = state.status === "sent" || state.status === "already";
  const failed = state.status === "error";

  return createPortal(
    <div
      className="fixed inset-0 z-overlay flex items-end justify-center sm:items-center sm:p-6"
      onKeyDown={onKeyDown}
    >
      <div
        className="absolute inset-0 bg-asphalt-950/80 animate-fade-in"
        aria-hidden="true"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        data-theme="concrete"
        className="relative max-h-[calc(100dvh-4rem)] w-full overflow-y-auto overflow-x-hidden overscroll-contain rounded-t-md px-5 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] pt-5 animate-slide-up focus:outline-none sm:max-w-md sm:rounded-md sm:px-8 sm:pb-6 sm:pt-8"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-1 top-1 z-raised flex h-11 w-11 items-center justify-center rounded-md hover:bg-black/10"
        >
          <Icon name="close" className="h-5 w-5" />
        </button>

        {done ? (
          <div role="status">
            <h2
              id={titleId}
              ref={doneRef}
              tabIndex={-1}
              className="text-section pr-10 focus:outline-none"
            >
              {state.status === "sent"
                ? "Check your inbox"
                : "You're already in"}
            </h2>
            <p id={descriptionId} className="mt-4 leading-relaxed">
              {state.status === "sent" ? (
                <>
                  Your 10% off code is on its way to{" "}
                  <strong className="[overflow-wrap:anywhere]">
                    {state.email}
                  </strong>
                  . It comes from {FROM_ADDRESS}, so check spam or promotions if
                  it isn't there in a few minutes.
                </>
              ) : (
                <>
                  <strong className="[overflow-wrap:anywhere]">
                    {state.email}
                  </strong>{" "}
                  already has its code. Look for the email from {FROM_ADDRESS}.
                  Each address gets one code.
                </>
              )}
            </p>
            <ul className="mt-5 border-b border-[var(--border-default)]">
              {NEXT_STEPS.map((step) => (
                <li
                  key={step}
                  className="border-t border-[var(--border-default)] py-3"
                >
                  {step}
                </li>
              ))}
            </ul>
            <Button fullWidth className="mt-6" onClick={onClose}>
              Back to the site
            </Button>
          </div>
        ) : (
          <>
            <h2 id={titleId} className="sr-only">
              10% off your races
            </h2>
            <div aria-hidden="true" className="px-1 sm:px-2">
              <Wing
                figure="10%"
                unit="off"
                title="Your races"
                note="Parties too"
                size="lg"
                className="sm:[--wing-size:1.05rem]"
              />
            </div>
            <p id={descriptionId} className="mt-3 leading-normal sm:mt-4">
              Enter your email and we'll send you a code for 10% off race
              tickets and party packages. Use it at checkout when you book
              online.
            </p>

            <form onSubmit={submit} noValidate className="mt-4">
              <label htmlFor={inputId} className="mb-1.5 block font-semibold">
                Email address
              </label>
              <input
                ref={inputRef}
                id={inputId}
                name="email"
                type="email"
                inputMode="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={failed || undefined}
                aria-describedby={failed ? errorId : undefined}
                placeholder="you@example.com"
                className="w-full rounded-md border-2 px-4 py-2.5"
              />
              {/* Honeypot: people leave it empty, bots fill it. No browser autofills this name. */}
              <div className="sr-only" aria-hidden="true">
                <label>
                  Leave this field empty
                  <input
                    type="text"
                    name="pit_crew"
                    tabIndex={-1}
                    autoComplete="off"
                    value={pitCrew}
                    onChange={(event) => setPitCrew(event.target.value)}
                  />
                </label>
              </div>
              {failed && (
                <p
                  id={errorId}
                  role="alert"
                  className="mt-2 font-semibold leading-snug text-[var(--fg-error)]"
                >
                  {state.message}
                </p>
              )}
              <Button
                type="submit"
                fullWidth
                className="mt-3"
                disabled={state.status === "sending"}
              >
                {state.status === "sending" ? "Sending…" : "Email my code"}
              </Button>
            </form>

            <button
              type="button"
              onClick={onClose}
              className="mt-1 flex min-h-11 w-full items-center justify-center font-semibold underline-offset-4 hover:underline"
            >
              No thanks
            </button>
            <p className="mt-1 text-sm leading-snug text-[var(--fg-muted)]">
              By signing up you agree to get emails from Speedway 146 with deals
              and track news. You can unsubscribe anytime from the link in any
              email. One code per email address, for one online order; it
              doesn't stack with the group discount. See our{" "}
              <a
                href="/privacy"
                target="_blank"
                rel="noopener"
                className="underline hover:text-[var(--fg-default)]"
              >
                privacy policy
              </a>
              .
            </p>
          </>
        )}
      </div>
    </div>,
    document.body,
  );
};

export default EmailOfferDialog;
