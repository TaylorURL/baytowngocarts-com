import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../../components/ui/Button";
import AuthShell from "../../components/layout/AuthShell.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Unsubscribe | Speedway 146",
  description:
    "Stop cart reminders, offers and come-back emails from Speedway 146.",
  canonical: "/unsubscribe",
  robots: "noindex, nofollow",
  crumbs: [{ name: "Unsubscribe", path: "/unsubscribe" }],
  openGraph: {
    "og:title": "Unsubscribe | Speedway 146",
    "og:description":
      "Stop cart reminders, offers and come-back emails from Speedway 146.",
    "og:url": SITE_URL + "/unsubscribe",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const TOKEN_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/* Unsubscribes only on a button press: mail scanners follow links. The one-click
   mail-client button posts to the function directly. */
const UnsubscribeView = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";
  const [state, setState] = useState({ status: "ready" });

  const unsubscribe = async () => {
    setState({ status: "working" });
    try {
      const { error } = await (
        await supabaseClient()
      ).functions.invoke("email-unsubscribe", { body: { token } });
      if (error) {
        const refused = await error.context?.json?.().catch(() => null);
        setState({
          status: "error",
          message:
            refused?.error || "That didn't go through. Please try again.",
        });
        return;
      }
      setState({ status: "done" });
    } catch {
      setState({
        status: "error",
        message: "That didn't go through. Please try again.",
      });
    }
  };

  const validToken = TOKEN_PATTERN.test(token);

  if (state.status === "done") {
    return (
      <AuthShell
        photo="blackKart"
        title="You're unsubscribed"
        description="Speedway 146 won't send you any more deals, cart reminders or come-back emails."
      >
        <RouteMeta metadata={metadata} />
        <Button to="/" variant="outline" fullWidth>
          Return to home
        </Button>
      </AuthShell>
    );
  }

  if (!validToken) {
    return (
      <AuthShell photo="blackKart" title="This link isn't complete">
        <RouteMeta metadata={metadata} />
        <p className="mb-6 text-lg leading-relaxed">
          Use the unsubscribe link at the bottom of any Speedway 146 email, or
          email{" "}
          <a
            href={CONTACT_INFO.emailMailto}
            className="[overflow-wrap:anywhere] font-semibold underline underline-offset-4"
          >
            {CONTACT_INFO.email}
          </a>{" "}
          and we'll take you off the list.
        </p>
        <Button to="/" variant="outline" fullWidth>
          Return to home
        </Button>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      photo="blackKart"
      title="Unsubscribe from Speedway 146 emails?"
      description="This stops deals, cart reminders and come-back emails for your email address."
    >
      <RouteMeta metadata={metadata} />
      {state.status === "error" && (
        <p role="alert" className="mb-4 font-semibold text-[var(--fg-error)]">
          {state.message}
        </p>
      )}
      <Button
        fullWidth
        onClick={unsubscribe}
        disabled={state.status === "working"}
      >
        {state.status === "working" ? "Unsubscribing…" : "Unsubscribe"}
      </Button>
    </AuthShell>
  );
};

export default UnsubscribeView;
