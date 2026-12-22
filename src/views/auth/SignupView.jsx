import { useState } from "react";
import { flushSync } from "react-dom";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { useToast } from "../../hooks/toasts/useToast.js";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field.jsx";
import PasswordInput from "../../components/auth/PasswordInput.jsx";
import AuthShell from "../../components/layout/AuthShell.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Create a Speedway 146 Account | Baytown",
  description:
    "Create a Speedway 146 account to book racing online, keep your wristbands together in one place, and pull up a receipt at the gate.",
  canonical: "/signup",
  robots: "noindex, follow",
  crumbs: [{ name: "Create Account", path: "/signup" }],
  openGraph: {
    "og:title": "Create a Speedway 146 Account | Baytown",
    "og:description":
      "Create a Speedway 146 account to book racing online, keep your wristbands together in one place, and pull up a receipt at the gate.",
    "og:url": SITE_URL + "/signup",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

/* The field each refusal from the server is about. Any other shows above the button. */
const FIELD_BY_CODE = {
  user_already_exists: "email",
  email_exists: "email",
  email_address_invalid: "email",
  weak_password: "password",
};

const SignupView = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState(null);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const refuse = (message, field) => setError({ message, field });

  const handleSubmit = async (e) => {
    e.preventDefault();
    /* Cleared on its own, so the same mistake twice is a new alert and is read out again. */
    flushSync(() => setError(null));
    setLoading(true);
    if (password !== confirmPassword) {
      refuse("Passwords do not match", "confirmPassword");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      refuse("Password must be at least 6 characters long", "password");
      setLoading(false);
      return;
    }
    // The button is re-enabled and the outcome reported on every path, including throws,
    // or an unexpected failure leaves the form stuck disabled.
    try {
      const { error: refused } = await signUp(email, password, {
        marketingOptIn,
      });
      if (refused) {
        refuse(refused.message, FIELD_BY_CODE[refused.code]);
      } else {
        notify("Account created.");
        setTimeout(() => navigate("/"), 1200);
      }
    } catch {
      refuse("We could not create your account. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      photo="redKart"
      title="Create your account"
      description="Buy race tickets online and keep your orders in one place."
    >
      <RouteMeta metadata={metadata} />
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field
          id="email"
          label="Email"
          error={error?.field === "email" ? error.message : undefined}
        >
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-md border-2 px-4 py-2.5"
            placeholder="you@example.com"
          />
        </Field>
        <Field
          id="password"
          label="Password"
          hint="At least 6 characters"
          error={error?.field === "password" ? error.message : undefined}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <Field
          id="confirmPassword"
          label="Confirm password"
          error={error?.field === "confirmPassword" ? error.message : undefined}
        >
          <PasswordInput
            id="confirmPassword"
            name="confirmPassword"
            noun="confirm password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />
        </Field>
        <label className="flex min-h-11 cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="marketingOptIn"
            checked={marketingOptIn}
            onChange={(e) => setMarketingOptIn(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0"
          />
          <span className="leading-snug">
            Email me race-night deals and reminders. Unsubscribe anytime.
          </span>
        </label>
        {error && !error.field && (
          <p role="alert" className="font-semibold text-[var(--fg-error)]">
            {error.message}
          </p>
        )}
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Creating account…" : "Create account"}
        </Button>
      </form>
      <p className="mt-6">
        Already have an account?{" "}
        <Link
          to="/login"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
};

export default SignupView;
