import { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { useToast } from "../../hooks/toasts/useToast.js";
import Button from "../../components/ui/Button";
import Field from "../../components/ui/Field.jsx";
import PasswordInput from "../../components/auth/PasswordInput.jsx";
import AuthShell from "../../components/layout/AuthShell.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Sign In to Your Speedway 146 Account",
  description:
    "Sign in to see your Speedway 146 orders, racing wristbands and party bookings, and to pull up a receipt at the gate in Baytown.",
  canonical: "/login",
  robots: "noindex, follow",
  crumbs: [{ name: "Sign In", path: "/login" }],
  openGraph: {
    "og:title": "Sign In to Your Speedway 146 Account",
    "og:description":
      "Sign in to see your Speedway 146 orders, racing wristbands and party bookings, and to pull up a receipt at the gate in Baytown.",
    "og:url": SITE_URL + "/login",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const LoginView = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const formRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  /* A refused password is told at its field; anything else, above the button. */
  const refuse = (message, field) => {
    setError({ message, field });
    if (field) formRef.current?.elements[field]?.focus();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    // The button is re-enabled and the outcome reported on every path, including throws.
    try {
      const { error: refused } = await signIn(email, password);
      if (refused) {
        refuse(
          refused.message,
          refused.code === "invalid_credentials" ? "password" : null,
        );
      } else {
        notify("Signed in.");
        setTimeout(() => navigate(from, { replace: true }), 800);
      }
    } catch {
      refuse("We could not sign you in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      photo="redKart"
      title="Sign in"
      description="See your orders, or finish paying for your cart."
    >
      <RouteMeta metadata={metadata} />
      <form ref={formRef} onSubmit={handleSubmit} className="space-y-5">
        <Field id="email" label="Email">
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
          error={error?.field === "password" ? error.message : undefined}
        >
          <PasswordInput
            id="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        {error && !error.field && (
          <p role="alert" className="font-semibold text-[var(--fg-error)]">
            {error.message}
          </p>
        )}
        <Button type="submit" fullWidth disabled={loading}>
          {loading ? "Signing in…" : "Sign in"}
        </Button>
      </form>
      <p className="mt-6">
        Don't have an account?{" "}
        <Link
          to="/signup"
          className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4 hover:no-underline"
        >
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
};

export default LoginView;
