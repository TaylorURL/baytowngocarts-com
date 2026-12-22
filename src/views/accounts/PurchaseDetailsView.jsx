import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { useAdmin } from "../../hooks/auth/useAdmin";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import {
  formatLongDateTime,
  formatCents,
} from "../../utils/format/FormatUtility.js";
import {
  BUSINESS_HOURS,
  CONTACT_INFO,
} from "../../constants/businesses/BusinessConstants.js";
import PageHero from "../../components/layout/PageHero.jsx";
import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import FactList from "../../components/ui/FactList.jsx";
import { Skeleton, SkeletonRegion } from "../../components/ui/Skeleton.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Order Details | Speedway 146 Baytown",
  description:
    "The wristbands, party room and receipt on one Speedway 146 order, ready to show at the gate on the day you come out to race.",
  canonical: "/dashboard",
  robots: "noindex, nofollow",
  crumbs: [
    { name: "Your Purchases", path: "/dashboard" },
    { name: "Order", path: "/dashboard" },
  ],
  openGraph: {
    "og:title": "Order Details | Speedway 146 Baytown",
    "og:description":
      "The wristbands, party room and receipt on one Speedway 146 order, ready to show at the gate on the day you come out to race.",
    "og:url": SITE_URL + "/dashboard",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const VISIT_FACTS = [
  { label: "Photo ID", value: "Bring government-issued ID for the waiver." },
  { label: "Shoes", value: "Closed-toe. The track is outdoors." },
  { label: "Hair", value: "Tied back. The front desk has ties." },
  { label: "Tickets", value: "Each race ticket is one five-minute race." },
];

/* On screen the footer says these; paper has no footer. */
const PAPER_FACTS = [
  { label: "Track", value: CONTACT_INFO.address },
  { label: "Phone", value: CONTACT_INFO.phone },
  { label: "Email", value: CONTACT_INFO.email },
  {
    label: "Hours",
    value: BUSINESS_HOURS.map(({ day, hours }) => (
      <span key={day} className="block">
        {day}, {hours}
      </span>
    )),
  },
];

/* Paper gets the order and the visit facts in black on white, without the site around them. */
const PRINT_STYLE = `
@page { margin: 16mm; }
@media print {
  body > :not(#root), header, footer, a[href="#main"], nav[aria-label], .photo-fill { display: none !important; }
  main { padding-top: 0 !important; outline: none !important; }
  html { font-size: 13px; }
  dl > div { padding-block: 0.4rem !important; }
  li { padding-block: 0.4rem !important; }
  dl > div, li { break-inside: avoid; }
  html, body, [data-theme], [data-theme] * {
    background: none !important; color: #000 !important; box-shadow: none !important;
    --fg-default: #000; --fg-muted: #000; --border-default: #000;
  }
  [data-theme] { padding-block: 0 1rem !important; min-height: 0 !important; }
}`;

const DESK_LINE = "Give this number to the front desk when you arrive.";

const PANEL =
  "rounded-md bg-white p-6 sm:p-8 print:border print:border-black print:p-4";

/* The number is read out at the desk, so it stays on one line at every width. */
const OrderHeading = ({ children }) => (
  <h1 className="text-section">
    <span className="mb-1 block text-block">Order</span>{" "}
    <span className="block whitespace-nowrap text-[length:min(1em,8.4vw)] lg:text-[length:min(1em,4.1vw)]">
      {children}
    </span>
  </h1>
);

export default function PurchaseDetailsView() {
  const { orderId } = useParams();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const { isStaff, loading: staffLoading } = useAdmin();
  const [purchase, setPurchase] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    if (!user || !orderId || staffLoading) return;
    let cancelled = false;
    /* Selected by id alone: row-level security returns a buyer's own row or, for staff, any row.
       A user_id filter would break the staff panel's View button. */
    const fetchPurchaseDetails = async () => {
      try {
        const { data, error } = await (
          await supabaseClient()
        )
          .from("purchases")
          .select("*")
          .eq("id", orderId)
          .single();
        if (error) throw error;
        if (!cancelled) setPurchase(data);
      } catch (error) {
        console.error("Error fetching purchase details:", error);
        alert("Unable to load order details");
        navigate(isStaff ? "/staff" : "/dashboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchPurchaseDetails();
    return () => {
      cancelled = true;
    };
  }, [user, orderId, staffLoading, isStaff, navigate]);

  const crumbs = [
    isStaff
      ? { name: "Staff Panel", path: "/staff" }
      : { name: "Your Purchases", path: "/dashboard" },
    { name: "Order", path: `/purchase/${orderId}` },
  ];

  if (loading || authLoading) {
    return (
      <>
        {/* As tall as the loaded opening, so the order lands without moving the page. */}
        <PageHero
          compact
          photo="blueKart"
          heading={
            <OrderHeading>
              <Skeleton className="!inline-block h-[0.75em] w-[9em] opacity-30" />
            </OrderHeading>
          }
          crumbs={crumbs}
          description={DESK_LINE}
        />
        <Band surface="concrete" className="min-h-[50rem] py-12 lg:py-20">
          <SkeletonRegion
            label="Loading order"
            className="page-wrap grid gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-20"
          >
            <div className={`${PANEL} space-y-6`}>
              <Skeleton className="h-8 w-40" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-12 w-full" />
            </div>
            <div className="space-y-6">
              <Skeleton className="h-8 w-48" />
              <Skeleton className="h-6 w-full" />
              <Skeleton className="h-6 w-full" />
            </div>
          </SkeletonRegion>
        </Band>
      </>
    );
  }

  if (!purchase) return null;

  const payment = purchase.stripe_session_id?.startsWith("debug_")
    ? "Debug / Test"
    : "Card, through Stripe";

  return (
    <>
      <RouteMeta metadata={metadata} />
      <style>{PRINT_STYLE}</style>
      <p className="page-wrap mb-4 hidden font-display text-block print:block">
        Speedway 146
      </p>
      <PageHero
        compact
        photo="blueKart"
        heading={<OrderHeading>{purchase.order_number}</OrderHeading>}
        crumbs={crumbs}
        description={DESK_LINE}
      />
      <Band surface="concrete" className="py-12 lg:py-20">
        <div className="page-wrap grid gap-12 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-20 print:block">
          <div>
            <section aria-labelledby="order" className={PANEL}>
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 id="order" className="text-block">
                  Your order
                </h2>
                <span className="capitalize">
                  <StatusBadge status={purchase.status} />
                </span>
              </div>
              <ul>
                {purchase.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-baseline justify-between gap-6 border-t border-[var(--border-default)] py-4"
                  >
                    <div>
                      <p className="text-lg font-semibold leading-snug">
                        {item.product_name}
                      </p>
                      <p className="tabular-nums text-[var(--fg-muted)]">
                        {item.quantity} × {formatCents(item.price)}
                      </p>
                    </div>
                    <p className="text-lg tabular-nums">
                      {formatCents(item.subtotal)}
                    </p>
                  </li>
                ))}
              </ul>
              <div className="flex items-end justify-between gap-6 border-t-2 border-[var(--fg-default)] pt-5">
                <div>
                  <p className="text-lg font-semibold">Total</p>
                  <p className="text-[var(--fg-muted)]">With tax and fees</p>
                </div>
                <p className="font-display text-section tabular-nums">
                  {formatCents(purchase.total_amount)}
                </p>
              </div>
              <p className="mt-5 text-[var(--fg-muted)]">
                Ordered {formatLongDateTime(purchase.created_at)}. {payment}.
                {purchase.customer_email && (
                  <span className="hidden print:block">
                    Ordered by {purchase.customer_email}
                  </span>
                )}
              </p>
            </section>
            <Button
              onClick={() => window.print()}
              fullWidth
              className="mt-4 print:hidden sm:w-auto"
            >
              Print confirmation
            </Button>
            <section aria-labelledby="change" className="mt-12 print:hidden">
              <h2 id="change" className="text-block">
                Need to change something?
              </h2>
              <p className="mb-5 mt-3 text-lg leading-relaxed text-[var(--fg-muted)]">
                Call the track about date changes, group size, allergies or
                refunds.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button href={CONTACT_INFO.phoneTel} variant="secondary">
                  Call the track
                </Button>
                <Button to="/contact" variant="outline">
                  Send a message
                </Button>
              </div>
            </section>
          </div>

          <div>
            <section aria-labelledby="visit-facts" className="print:mt-8">
              <h2 id="visit-facts" className="text-block mb-5">
                Before you come
              </h2>
              <FactList items={VISIT_FACTS} />
              <FactList items={PAPER_FACTS} className="hidden print:block" />
            </section>
          </div>
        </div>
      </Band>
    </>
  );
}
