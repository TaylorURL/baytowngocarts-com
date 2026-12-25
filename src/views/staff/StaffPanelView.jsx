import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../hooks/auth/useAdmin";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import { formatDollars } from "../../utils/format/FormatUtility.js";
import Icon from "../../components/ui/Icon.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import StaffNav from "../../components/layout/StaffNav.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import OrderCards from "./parts/OrderCards.jsx";
import OrderTable from "./parts/OrderTable.jsx";
import {
  midnightOn,
  partsAt,
  weekStartOn,
} from "../../utils/dates/TimeZoneUtility.js";

export const metadata = {
  title: "Staff Panel | Speedway 146 Operations",
  description:
    "Order lookup and wristband redemption for Speedway 146 staff: search by order number, filter by date, and expand for line items.",
  canonical: "/staff",
  robots: "noindex, nofollow",
  crumbs: [{ name: "Staff Panel", path: "/staff" }],
};

const STAT_CARDS = [
  {
    key: "totalOrders",
    label: "Orders",
    icon: "shopping-bag",
    iconBg: "bg-race-50",
    iconColor: "text-race-600",
    trailingIcon: "trending-up",
    trailingColor: "text-green-600",
    format: (v) => v,
  },
  {
    key: "totalRevenue",
    label: "Revenue",
    icon: "dollar-sign",
    iconBg: "bg-green-50",
    iconColor: "text-green-700",
    trailingIcon: "trending-up",
    trailingColor: "text-green-600",
    format: formatDollars,
  },
  {
    key: "todayOrders",
    label: "Today",
    icon: "calendar",
    iconBg: "bg-asphalt-100",
    iconColor: "text-asphalt-700",
    trailingIcon: "clock",
    trailingColor: "text-asphalt-600",
    format: (v) => v,
  },
  {
    key: "todayRevenue",
    label: "Today's Revenue",
    icon: "dollar-sign",
    iconBg: "bg-caution-100",
    iconColor: "text-caution-700",
    trailingIcon: "clock",
    trailingColor: "text-asphalt-600",
    format: formatDollars,
  },
];
const DATE_FILTERS = [
  { key: "today", label: "Today" },
  { key: "week", label: "This Week" },
  { key: "month", label: "This Month" },
  { key: "quarter", label: "This Quarter" },
  { key: "year", label: "This Year" },
  { key: "all", label: "All Time" },
];
const DEFAULT_STATS = {
  totalOrders: 0,
  totalRevenue: 0,
  todayOrders: 0,
  todayRevenue: 0,
};
// Day boundaries are in the track's time zone, so totals match the rows wherever staff are.
function getDateFilterStart(filterKey) {
  if (filterKey === "all") return null;
  const { year, month, day } = partsAt(new Date());
  switch (filterKey) {
    case "today":
      return midnightOn(year, month, day);
    case "week":
      return weekStartOn(year, month, day);
    case "month":
      return midnightOn(year, month, 1);
    case "quarter":
      return midnightOn(year, Math.floor((month - 1) / 3) * 3 + 1, 1);
    case "year":
      return midnightOn(year, 1, 1);
    default:
      return null;
  }
}
export default function StaffPanelView() {
  const navigate = useNavigate();
  const { isStaff, loading: staffLoading } = useAdmin();
  const [activeTab, setActiveTab] = useState("overview");
  const [dateFilter, setDateFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [stats, setStats] = useState(DEFAULT_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState(null);
  useEffect(() => {
    if (!staffLoading && !isStaff) {
      navigate("/");
    }
  }, [isStaff, staffLoading, navigate]);
  useEffect(() => {
    if (isStaff) {
      fetchStats();
      fetchRecentOrders();
    }
  }, [isStaff]);
  const fetchStats = async () => {
    try {
      const { count: totalOrders } = await (
        await supabaseClient()
      )
        .from("purchases")
        .select("*", { count: "exact", head: true });
      const { data: revenueData } = await (
        await supabaseClient()
      )
        .from("purchases")
        .select("total_amount, created_at");
      if (!revenueData) {
        setStats({ ...DEFAULT_STATS, totalOrders: totalOrders || 0 });
        return;
      }
      const totalRevenue =
        revenueData.reduce((sum, order) => sum + order.total_amount, 0) / 100;
      const today = partsAt(new Date());
      const todayStart = midnightOn(today.year, today.month, today.day);
      const todayOrders = revenueData.filter(
        (order) => new Date(order.created_at) >= todayStart,
      );
      setStats({
        totalOrders: totalOrders || 0,
        totalRevenue,
        todayOrders: todayOrders.length,
        todayRevenue:
          todayOrders.reduce((sum, order) => sum + order.total_amount, 0) / 100,
      });
    } catch {
      setStats(DEFAULT_STATS);
    }
  };
  const fetchRecentOrders = async () => {
    try {
      const { data, error } = await (
        await supabaseClient()
      )
        .from("purchases")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      setAllOrders(data || []);
      setRecentOrders((data || []).slice(0, 10));
    } catch {
      setAllOrders([]);
      setRecentOrders([]);
    } finally {
      setLoading(false);
    }
  };
  const getDateFilteredOrders = (orders) => {
    const startDate = getDateFilterStart(dateFilter);
    if (!startDate) return orders;
    return orders.filter((order) => new Date(order.created_at) >= startDate);
  };
  const filteredOrders = searchQuery.trim()
    ? allOrders.filter((order) =>
        order.order_number.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : recentOrders;
  const displayOrders = getDateFilteredOrders(
    activeTab === "all" ? allOrders : filteredOrders,
  );
  const toggleOrder = (orderId) =>
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  const openOrder = (orderId) => navigate(`/purchase/${orderId}`);
  if (staffLoading || loading) {
    return (
      <div className="min-h-dvh bg-asphalt-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-asphalt-700 border-t-race-500 mx-auto mb-4" />
          <p className="text-chalk text-lg font-semibold text-sm">
            Loading Staff Panel
          </p>
        </div>
      </div>
    );
  }
  if (!isStaff) return null;
  return (
    <div className="w-full">
      <RouteMeta metadata={metadata} />
      <StaffNav />
      <PageHero
        heading="Staff panel"
        compact
        crumbs={metadata.crumbs}
        description="Live order ledger. Search by order number, filter by date window, expand for line items."
      />
      <section className="py-12 bg-asphalt-50">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-8">
              {STAT_CARDS.map(
                ({
                  key,
                  label,
                  icon,
                  iconBg,
                  iconColor,
                  trailingIcon,
                  trailingColor,
                  format,
                }) => (
                  <div
                    key={key}
                    className="bg-white rounded-lg border border-asphalt-200 shadow-track p-4 sm:p-6"
                  >
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className={`p-2 sm:p-3 ${iconBg} rounded-md`}>
                        <Icon
                          name={icon}
                          className={`h-5 w-5 sm:h-6 sm:w-6 ${iconColor}`}
                        />
                      </div>
                      <Icon
                        name={trailingIcon}
                        className={`h-4 w-4 sm:h-5 sm:w-5 ${trailingColor}`}
                      />
                    </div>
                    <h2 className="text-asphalt-600 text-lg  font-semibold mb-1">
                      {label}
                    </h2>
                    <p className="font-display text-3xl sm:text-4xl tracking-wide text-asphalt-900 leading-none tabular-nums">
                      {format(stats[key])}
                    </p>
                  </div>
                ),
              )}
            </div>
            <div className="bg-white rounded-lg border border-asphalt-200 shadow-track p-4 sm:p-8">
              <div className="flex flex-col md:flex-row md:items-center justify-between mb-6 gap-4">
                <h2 className="font-semibold text-lg text-asphalt-900">
                  Orders
                </h2>
                <div className="flex flex-col md:flex-row gap-3 flex-1 md:max-w-2xl">
                  <div className="relative flex-1">
                    <Icon
                      name="search"
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-asphalt-600"
                    />
                    <label htmlFor="staff-order-search" className="sr-only">
                      Search Orders by Order Number
                    </label>
                    <input
                      id="staff-order-search"
                      type="search"
                      autoComplete="off"
                      placeholder="Search by order number…"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                  <div className="flex gap-2">
                    {["overview", "all"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-md font-semibold text-sm whitespace-nowrap transition-colors duration-base ease-snap active:scale-95 ${
                          activeTab === tab
                            ? "bg-race-600 text-chalk shadow-race"
                            : "bg-asphalt-100 text-asphalt-600 hover:bg-asphalt-200"
                        }`}
                      >
                        {tab === "overview" ? "Recent" : "All"}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="flex flex-wrap gap-2 mb-6">
                {DATE_FILTERS.map(({ key, label }) => (
                  <button
                    key={key}
                    onClick={() => setDateFilter(key)}
                    className={`px-3 py-1.5 rounded-md text-sm font-semibold transition-colors duration-base ease-snap active:scale-95 ${
                      dateFilter === key
                        ? "bg-asphalt-800 text-chalk"
                        : "bg-asphalt-100 text-asphalt-600 hover:bg-asphalt-200"
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {searchQuery && (
                <div className="mb-4 text-sm text-asphalt-600">
                  Found {displayOrders.length} order(s) matching "{searchQuery}"
                </div>
              )}
              {displayOrders.length === 0 ? (
                <div className="text-center py-8 text-asphalt-600">
                  {searchQuery
                    ? `No orders found matching "${searchQuery}"`
                    : "No orders yet"}
                </div>
              ) : (
                <>
                  <OrderTable
                    orders={displayOrders}
                    expandedOrder={expandedOrder}
                    onToggle={toggleOrder}
                    onOpen={openOrder}
                  />
                  <OrderCards
                    orders={displayOrders}
                    expandedOrder={expandedOrder}
                    onToggle={toggleOrder}
                    onOpen={openOrder}
                  />
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
