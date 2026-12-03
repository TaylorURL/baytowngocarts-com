import { Fragment, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "../../hooks/auth/useAdmin";
import { supabaseClient } from "../../services/supabase/SupabaseService";
import {
  formatCents,
  formatDollars,
  formatShortDateTime,
} from "../../utils/format/FormatUtility.js";
import Icon from "../../components/ui/Icon.jsx";
import PageHero from "../../components/layout/PageHero.jsx";
import StatusBadge from "../../components/ui/StatusBadge.jsx";
import StaffNav from "../../components/layout/StaffNav.jsx";
import RouteMeta from "../../components/shell/RouteMeta.jsx";
import { SHARE_IMAGE, SITE_URL } from "../../utils/seo/SchemaUtility.js";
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
  openGraph: {
    "og:title": "Staff Panel | Speedway 146 Operations",
    "og:description":
      "Order lookup and wristband redemption for Speedway 146 staff: search by order number, filter by date, and expand for line items.",
    "og:url": SITE_URL + "/staff",
    "og:image": SHARE_IMAGE,
    "og:type": "website",
  },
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
    trailingColor: "text-asphalt-500",
    format: (v) => v,
  },
  {
    key: "todayRevenue",
    label: "Today's Revenue",
    icon: "dollar-sign",
    iconBg: "bg-caution-100",
    iconColor: "text-caution-700",
    trailingIcon: "clock",
    trailingColor: "text-asphalt-500",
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
// Every boundary is the track's. Taken off the browser, an order placed on a
// Sunday evening counts against Monday for a staffer checking from a later
// zone, and the day's takings on the tiles disagree with the rows beneath them.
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
// The line items behind one order. The table and the stacked cards are two
// presentations of the same row and both open onto this, so what a staffer
// reads after expanding does not depend on the width of the screen it opened
// on.
function OrderDetail({ order, onOpen }) {
  return (
    <div className="border-t border-asphalt-200 bg-asphalt-50 p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-asphalt-600">
        <Icon name="mail" className="h-4 w-4 text-asphalt-400" />
        <span>{order.customer_email || "N/A"}</span>
      </div>
      <div>
        <h3 className="text-xs font-display tracking-speedway uppercase text-asphalt-500 mb-2">
          Items
        </h3>
        <div className="space-y-2">
          {order.items?.map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between items-center bg-white rounded-md p-3 border border-asphalt-100"
            >
              <div>
                <p className="font-medium text-asphalt-900 text-sm">
                  {item.product_name}
                </p>
                <p className="text-xs text-asphalt-500 tabular-nums">
                  {item.quantity} × {formatCents(item.price)}
                </p>
              </div>
              <span className="font-bold text-asphalt-900 text-sm tabular-nums">
                {formatCents(item.subtotal)}
              </span>
            </div>
          ))}
        </div>
      </div>
      <div className="flex justify-between items-center bg-white rounded-md p-3 border-2 border-asphalt-200">
        <div>
          <p className="font-display tracking-speedway uppercase text-xs text-asphalt-700">
            Total
          </p>
          <p className="text-xs text-asphalt-500 tabular-nums">
            {order.total_quantity}{" "}
            {order.total_quantity > 1 ? "people" : "person"}
          </p>
        </div>
        <span className="text-xl font-black text-race-600 tabular-nums">
          {formatCents(order.total_amount)}
        </span>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="w-full bg-race-600 hover:bg-race-500 text-chalk font-display tracking-speedway uppercase text-sm py-3 rounded-md transition-colors duration-base ease-snap active:scale-95 flex items-center justify-center gap-2"
      >
        <Icon name="eye" className="h-4 w-4" />
        Full Order
      </button>
    </div>
  );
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
  if (staffLoading || loading) {
    return (
      <div className="min-h-dvh bg-asphalt-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-asphalt-700 border-t-race-500 mx-auto mb-4" />
          <p className="text-chalk text-lg font-display tracking-speedway uppercase text-sm">
            Loading Staff Panel
          </p>
        </div>
      </div>
    );
  }
  if (!isStaff) return null;
  return (
    <div className="w-full -mt-20">
      <RouteMeta metadata={metadata} />
      <StaffNav />
      <PageHero
        badge="Operations"
        heading={
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold mb-6 text-chalk leading-[0.95] tracking-tight">
            Staff <span className="text-race-500">Panel</span>
          </h1>
        }
        crumbs={metadata.crumbs}
        description="Live order ledger. Search by order number, filter by date window, expand for line items."
        backgroundImage="/images/14.webp"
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
                    <h2 className="text-asphalt-500 text-[10px] sm:text-xs font-display tracking-speedway uppercase mb-1">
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
                <h2 className="font-display tracking-speedway uppercase text-lg text-asphalt-900">
                  Orders
                </h2>
                <div className="flex flex-col md:flex-row gap-3 flex-1 md:max-w-2xl">
                  <div className="relative flex-1">
                    <Icon
                      name="search"
                      aria-hidden="true"
                      className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-asphalt-400"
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
                      className="w-full pl-10 pr-4 py-2 border-2 border-asphalt-200 rounded-md transition-colors duration-base ease-snap focus:border-race-500 focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    {["overview", "all"].map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-4 py-2 rounded-md font-display tracking-speedway uppercase text-xs whitespace-nowrap transition-colors duration-base ease-snap active:scale-95 ${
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
                    className={`px-3 py-1.5 rounded-md text-xs font-display tracking-speedway uppercase transition-colors duration-base ease-snap active:scale-95 ${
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
                <div className="text-center py-8 text-asphalt-500">
                  {searchQuery
                    ? `No orders found matching "${searchQuery}"`
                    : "No orders yet"}
                </div>
              ) : (
                <>
                  <div className="hidden lg:block overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b-2 border-asphalt-200">
                          {[
                            "Order #",
                            "Customer",
                            "Items",
                            "Qty",
                            "Amount",
                            "Date",
                            "Status",
                            "Action",
                          ].map((header) => (
                            <th
                              key={header}
                              scope="col"
                              className="text-left py-3 px-4 text-[10px] font-display tracking-speedway uppercase text-asphalt-500"
                            >
                              {header}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {displayOrders.map((order) => (
                          <Fragment key={order.id}>
                            <tr className="border-b border-asphalt-100 hover:bg-asphalt-50 transition-colors duration-base ease-snap">
                              <td className="py-4 px-4">
                                <span className="font-mono text-sm font-semibold text-asphalt-900 tabular-nums">
                                  {order.order_number}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-sm text-asphalt-700">
                                  {order.customer_email || "N/A"}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-sm text-asphalt-700 tabular-nums">
                                  {order.items?.length || 0}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-sm font-semibold text-asphalt-900 tabular-nums">
                                  {order.total_quantity}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-sm font-bold text-green-600 tabular-nums">
                                  {formatCents(order.total_amount)}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <span className="text-xs text-asphalt-500 tabular-nums">
                                  {formatShortDateTime(order.created_at)}
                                </span>
                              </td>
                              <td className="py-4 px-4">
                                <StatusBadge status={order.status} />
                              </td>
                              <td className="py-4 px-4">
                                <div className="flex items-center gap-4">
                                  <button
                                    type="button"
                                    onClick={() => toggleOrder(order.id)}
                                    aria-expanded={expandedOrder === order.id}
                                    className="text-asphalt-600 hover:text-asphalt-900 font-display tracking-speedway uppercase text-xs flex items-center gap-1 transition-colors duration-base ease-snap"
                                  >
                                    <Icon
                                      name="chevron-down"
                                      className={`h-4 w-4 transition-transform duration-base ease-snap ${
                                        expandedOrder === order.id
                                          ? "rotate-180"
                                          : ""
                                      }`}
                                      aria-hidden="true"
                                    />
                                    Items
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      navigate(`/purchase/${order.id}`)
                                    }
                                    className="text-race-600 hover:text-race-700 font-display tracking-speedway uppercase text-xs flex items-center gap-1 transition-colors duration-base ease-snap"
                                  >
                                    <Icon
                                      name="eye"
                                      className="h-4 w-4"
                                      aria-hidden="true"
                                    />
                                    View
                                  </button>
                                </div>
                              </td>
                            </tr>
                            {expandedOrder === order.id && (
                              <tr className="border-b border-asphalt-100">
                                <td colSpan={8} className="p-0">
                                  <OrderDetail
                                    order={order}
                                    onOpen={() =>
                                      navigate(`/purchase/${order.id}`)
                                    }
                                  />
                                </td>
                              </tr>
                            )}
                          </Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="lg:hidden space-y-3">
                    {displayOrders.map((order) => (
                      <div
                        key={order.id}
                        className="border border-asphalt-200 rounded-md overflow-hidden"
                      >
                        <button
                          onClick={() => toggleOrder(order.id)}
                          className="w-full text-left p-4 hover:bg-asphalt-50 transition-colors"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-mono text-sm font-bold text-asphalt-900 tabular-nums">
                              {order.order_number}
                            </span>
                            <StatusBadge status={order.status} />
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <span className="text-lg font-bold text-green-600 tabular-nums">
                                {formatCents(order.total_amount)}
                              </span>
                              <span className="text-sm text-asphalt-500 tabular-nums">
                                {order.total_quantity} ppl
                              </span>
                            </div>
                            <Icon
                              name="chevron-down"
                              className={`h-5 w-5 text-asphalt-400 transition-transform duration-base ease-snap ${
                                expandedOrder === order.id ? "rotate-180" : ""
                              }`}
                            />
                          </div>
                          <p className="text-xs text-asphalt-400 mt-1 tabular-nums">
                            {formatShortDateTime(order.created_at)}
                          </p>
                        </button>
                        {expandedOrder === order.id && (
                          <OrderDetail
                            order={order}
                            onOpen={() => navigate(`/purchase/${order.id}`)}
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
