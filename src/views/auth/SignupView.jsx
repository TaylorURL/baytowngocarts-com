import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { useToast } from "../../hooks/toasts/useToast.js";
import Button from "../../components/ui/Button";
import Icon from "../../components/ui/Icon.jsx";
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

const INPUT_CLASS =
  "w-full px-4 py-3 rounded-md bg-asphalt-50 text-asphalt-900 border-2 border-asphalt-200 transition-colors duration-base ease-snap focus:outline-none focus:border-race-500 focus:bg-white";

const SignupView = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(true);
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();
  const { signUp } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (password !== confirmPassword) {
      notify("Passwords do not match", "error");
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      notify("Password must be at least 6 characters long", "error");
      setLoading(false);
      return;
    }
    // However the attempt ends, the button comes back to the visitor and
    // something is said about it. Released only on the paths that were thought
    // of, a failure nobody expected - the request that got no answer, the auth
    // chunk that never arrived - left the form disabled on "Creating account…"
    // for the rest of the visit, with the typed values still in it and no way
    // to send them.
    try {
      const { error } = await signUp(email, password, { marketingOptIn });
      if (error) {
        notify(error.message, "error");
      } else {
        notify("Account created.");
        setTimeout(() => navigate("/"), 1200);
      }
    } catch {
      notify("We could not create your account. Please try again.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <RouteMeta metadata={metadata} />
      <div className="bg-chalk rounded-lg shadow-lift border border-asphalt-200 overflow-hidden">
        <div className="px-8 pt-8 pb-2 text-center">
          <h1 className="font-display text-3xl tracking-tight text-asphalt-900">
            Create your account
          </h1>
          <p className="mt-2 text-sm text-asphalt-600">
            Track orders, save event bookings, and check in faster.
          </p>
        </div>
        <div className="p-8 pt-6">
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label
                htmlFor="email"
                className="block text-xs uppercase tracking-widest font-display text-asphalt-700 mb-2"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={INPUT_CLASS}
                placeholder="you@example.com"
              />
            </div>
            <div>
              <label
                htmlFor="password"
                className="block text-xs uppercase tracking-widest font-display text-asphalt-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className={`${INPUT_CLASS} pr-12`}
                  placeholder="At least 6 characters"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  aria-pressed={showPassword}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-asphalt-400 hover:text-race-600 transition-colors duration-base ease-snap"
                >
                  <Icon
                    name={showPassword ? "eye-off" : "eye"}
                    className="h-5 w-5"
                  />
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="confirmPassword"
                className="block text-xs uppercase tracking-widest font-display text-asphalt-700 mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={`${INPUT_CLASS} pr-12`}
                  placeholder="Re-type your password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={
                    showConfirmPassword
                      ? "Hide confirm password"
                      : "Show confirm password"
                  }
                  aria-pressed={showConfirmPassword}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-asphalt-400 hover:text-race-600 transition-colors duration-base ease-snap"
                >
                  <Icon
                    name={showConfirmPassword ? "eye-off" : "eye"}
                    className="h-5 w-5"
                  />
                </button>
              </div>
            </div>
            <label className="flex items-start gap-3 text-sm text-asphalt-700 cursor-pointer">
              <input
                type="checkbox"
                name="marketingOptIn"
                checked={marketingOptIn}
                onChange={(e) => setMarketingOptIn(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-asphalt-300 accent-race-600"
              />
              <span>
                Email me race-night deals and reminders. Unsubscribe anytime.
              </span>
            </label>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              size="lg"
              disabled={loading}
            >
              {loading ? "Creating account…" : "Create account"}
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-asphalt-600">
            Already have an account?{" "}
            <Link
              to="/login"
              className="text-race-600 hover:text-race-700 font-semibold transition-colors duration-base ease-snap"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </AuthShell>
  );
};

export default SignupView;
