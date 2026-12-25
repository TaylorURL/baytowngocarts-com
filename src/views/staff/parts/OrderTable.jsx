import { Fragment } from "react";
import {
  formatCents,
  formatShortDateTime,
} from "../../../utils/format/FormatUtility.js";
import Icon from "../../../components/ui/Icon.jsx";
import StatusBadge from "../../../components/ui/StatusBadge.jsx";
import OrderDetail from "./OrderDetail.jsx";

export default function OrderTable({
  orders,
  expandedOrder,
  onToggle,
  onOpen,
}) {
  return (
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
                className="text-left py-3 px-4 text-sm font-semibold text-asphalt-600"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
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
                  <span className="text-sm text-asphalt-600 tabular-nums">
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
                      onClick={() => onToggle(order.id)}
                      aria-expanded={expandedOrder === order.id}
                      className="text-asphalt-600 hover:text-asphalt-900 font-semibold text-sm flex items-center gap-1 transition-colors duration-base ease-snap"
                    >
                      <Icon
                        name="chevron-down"
                        className={`h-4 w-4 transition-transform duration-base ease-snap ${
                          expandedOrder === order.id ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                      Items
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpen(order.id)}
                      className="text-race-600 hover:text-race-700 font-semibold text-sm flex items-center gap-1 transition-colors duration-base ease-snap"
                    >
                      <Icon name="eye" className="h-4 w-4" aria-hidden="true" />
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
                      onOpen={() => onOpen(order.id)}
                    />
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
