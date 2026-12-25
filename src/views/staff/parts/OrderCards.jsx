import {
  formatCents,
  formatShortDateTime,
} from "../../../utils/format/FormatUtility.js";
import Icon from "../../../components/ui/Icon.jsx";
import StatusBadge from "../../../components/ui/StatusBadge.jsx";
import OrderDetail from "./OrderDetail.jsx";

export default function OrderCards({
  orders,
  expandedOrder,
  onToggle,
  onOpen,
}) {
  return (
    <div className="lg:hidden space-y-3">
      {orders.map((order) => (
        <div
          key={order.id}
          className="border border-asphalt-200 rounded-md overflow-hidden"
        >
          <button
            onClick={() => onToggle(order.id)}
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
                <span className="text-sm text-asphalt-600 tabular-nums">
                  {order.total_quantity} ppl
                </span>
              </div>
              <Icon
                name="chevron-down"
                className={`h-5 w-5 text-asphalt-600 transition-transform duration-base ease-snap ${
                  expandedOrder === order.id ? "rotate-180" : ""
                }`}
              />
            </div>
            <p className="text-sm text-asphalt-600 mt-1 tabular-nums">
              {formatShortDateTime(order.created_at)}
            </p>
          </button>
          {expandedOrder === order.id && (
            <OrderDetail order={order} onOpen={() => onOpen(order.id)} />
          )}
        </div>
      ))}
    </div>
  );
}
