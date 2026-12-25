import { formatCents } from "../../../utils/format/FormatUtility.js";
import Icon from "../../../components/ui/Icon.jsx";

export default function OrderDetail({ order, onOpen }) {
  return (
    <div className="border-t border-asphalt-200 bg-asphalt-50 p-4 space-y-4">
      <div className="flex items-center gap-2 text-sm text-asphalt-600">
        <Icon name="mail" className="h-4 w-4 text-asphalt-600" />
        <span>{order.customer_email || "N/A"}</span>
      </div>
      <div>
        <h3 className="text-sm font-semibold text-asphalt-600 mb-2">Items</h3>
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
                <p className="text-sm text-asphalt-600 tabular-nums">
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
          <p className="font-semibold text-sm text-asphalt-700">Total</p>
          <p className="text-sm text-asphalt-600 tabular-nums">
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
        className="w-full bg-race-600 hover:bg-race-500 text-chalk font-semibold text-sm py-3 rounded-md transition-colors duration-base ease-snap active:scale-95 flex items-center justify-center gap-2"
      >
        <Icon name="eye" className="h-4 w-4" />
        Full Order
      </button>
    </div>
  );
}
