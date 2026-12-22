import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../hooks/auth/useAuth";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import {
  formatShortDateTime,
  formatCents,
} from "../../utils/format/FormatUtility.js";
import { CONTACT_INFO } from "../../constants/businesses/BusinessConstants.js";
import PageHero from "../../components/layout/PageHero.jsx";
import Band from "../../components/ui/Band.jsx";
import Button from "../../components/ui/Button.jsx";
import FactList from "../../components/ui/FactList.jsx";
import { Skeleton, SkeletonRegion } from "../../components/ui/Skeleton.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";

export const metadata = {
  title: "Your Purchases | Speedway 146 Baytown",
  description:
    "Every racing wristband and party package you have bought from Speedway 146, with the receipt to show at the gate when you arrive.",
  canonical: "/dashboard",
  robots: "noindex, nofollow",
  crumbs: [{ name: "Your Purchases", path: "/dashboard" }],
  openGraph: {
    "og:title": "Your Purchases | Speedway 146 Baytown",
    "og:description":
      "Every racing wristband and party package you have bought from Speedway 146, with the receipt to show at the gate when you arrive.",
    "og:url": SITE_URL + "/dashboard",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
};

const PHONE_LINK = (
  <a
    href={CONTACT_INFO.phoneTel}
    className="whitespace-nowrap font-semibold underline underline-offset-4"
  >
    {CONTACT_INFO.phone}
  </a>
);

const RACE_DAY = [
  {
    label: "Check-in",
    value: "Give the front desk your order number and a valid ID.",
  },
  { label: "Waivers", value: "Signed in person at the front desk." },
  {
    label: "Tickets",
    value:
      "Use them the same day, or within seven days if you speak to the front desk before you leave.",
  },
  {
    label: "Parties",
    value: <>Call {PHONE_LINK} to set or change your date.</>,
  },
];

const ROW =
  "grid grid-cols-[1fr_auto] gap-x-6 gap-y-2 border-t border-[var(--border-default)] py-5 sm:grid-cols-[11rem_1fr_7rem] sm:gap-x-8";

const OrdersPage = ({ children }) => (
  <>
    <RouteMeta metadata={metadata} />
    <PageHero
      compact
      photo="grid"
      heading="My purchases"
      crumbs={metadata.crumbs}
      description="Race tickets and party packages you have paid for online."
    />
    <Band surface="concrete" className="py-12 lg:py-20">
      <div className="page-wrap">{children}</div>
    </Band>
  </>
);

const LoadingState = () => (
  <OrdersPage>
    <SkeletonRegion label="Loading orders" className="max-w-[52rem]">
      {[0, 1, 2].map((row) => (
        <div key={row} className={ROW}>
          <Skeleton className="h-6 w-28" />
          <Skeleton className="h-6 w-full max-w-48" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </SkeletonRegion>
  </OrdersPage>
);

const NoticeState = ({ title, children, action, role }) => (
  <OrdersPage>
    <div role={role}>
      <h2 className="text-section">{title}</h2>
      <p className="mb-8 mt-5 max-w-[36rem] text-lg leading-relaxed text-[var(--fg-muted)]">
        {children}
      </p>
    </div>
    {action}
  </OrdersPage>
);

const OrderRow = ({ order }) => (
  <li>
    <Link
      to={`/purchase/${order.id}`}
      className={`${ROW} group items-start hover:border-[var(--fg-default)]`}
    >
      <div>
        <p className="font-semibold leading-snug">
          {formatShortDateTime(order.created_at)}
        </p>
        <div className="mt-2 capitalize">
          <StatusBadge status={order.status} />
        </div>
      </div>
      <div className="order-last col-span-2 sm:order-none sm:col-span-1">
        <ul className="text-lg leading-snug">
          {order.items.map((item, idx) => (
            <li key={idx}>
              {item.quantity} × {item.product_name}
            </li>
          ))}
        </ul>
        <p className="mt-2 tabular-nums underline underline-offset-4 group-hover:no-underline">
          Order {order.order_number}
        </p>
      </div>
      <p className="text-right font-display text-block tabular-nums">
        {formatCents(order.total_amount)}
      </p>
    </Link>
  </li>
);

export default function PurchasesView() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [purchases, setPurchases] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/login", { state: { from: location } });
    }
  }, [user, loading, navigate]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    const fetchUserData = async () => {
      setIsLoading(true);
      setFailed(false);
      try {
        const { data, error } = await (
          await supabaseClient()
        )
          .from("purchases")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false });
        if (error) throw error;
        if (!cancelled) setPurchases(data || []);
      } catch (error) {
        console.error("Error fetching user data:", error);
        if (!cancelled) setFailed(true);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    fetchUserData();
    return () => {
      cancelled = true;
    };
  }, [user]);

  /* The orders load again when the visitor comes back to the tab. The ones on screen stay up
     through that, and if it fails, unless someone else has signed in. */
  const orders = purchases.filter((order) => order.user_id === user?.id);

  if (loading || (isLoading && orders.length === 0)) return <LoadingState />;

  if (failed && orders.length === 0) {
    return (
      <NoticeState
        role="alert"
        title="Your orders didn't load"
        action={
          <Button onClick={() => window.location.reload()}>Try again</Button>
        }
      >
        Try again, or call {PHONE_LINK} and we'll look up your order.
      </NoticeState>
    );
  }

  if (orders.length === 0) {
    return (
      <NoticeState
        title="No orders yet"
        action={<Button to="/pricing">See pricing</Button>}
      >
        Race tickets and party packages you buy online are listed here, with the
        order number to give the front desk.
      </NoticeState>
    );
  }

  return (
    <OrdersPage>
      <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-20">
        <section aria-labelledby="orders">
          <h2 id="orders" className="text-block mb-5">
            Orders
          </h2>
          <ul className="border-b border-[var(--border-default)]">
            {orders.map((order) => (
              <OrderRow key={order.id} order={order} />
            ))}
          </ul>
        </section>
        <section aria-labelledby="race-day">
          <h2 id="race-day" className="text-block mb-5">
            On race day
          </h2>
          <FactList items={RACE_DAY} />
        </section>
      </div>
    </OrdersPage>
  );
}
