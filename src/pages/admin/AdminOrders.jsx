import { useEffect, useState } from "react";
import { getAllOrders, updateOrderStatus } from "../../services/orderService";
import toast from "react-hot-toast";

const STATUS_OPTIONS = [
  { label: "Order Placed", value: "paid" },
  { label: "Shipped", value: "shipped" },
  { label: "In Transit", value: "in_transit" },
  { label: "Delivered", value: "delivered" },
  { label: "Cancelled", value: "cancelled" },
];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  async function loadOrders() {
    setLoading(true);
    try {
      const list = await getAllOrders();
      setOrders(list);
    } catch (err) {
      console.warn("Error loading admin orders:", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleStatusChange(orderObj, newStatus) {
    if (!orderObj || !orderObj.id) return;

    const selectedOpt = STATUS_OPTIONS.find((s) => s.value === newStatus);
    const labelNote = selectedOpt
      ? `Status updated to ${selectedOpt.label}`
      : `Status updated to ${newStatus}`;

    try {
      await updateOrderStatus(
        orderObj.id,
        newStatus,
        labelNote,
        orderObj.userId,
      );
      toast.success(
        `Order status updated to "${selectedOpt?.label || newStatus}"!`,
      );
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderObj.id ? { ...o, status: newStatus } : o,
        ),
      );
    } catch (err) {
      toast.error("Failed to update status");
    }
  }

  if (loading) return <div className="skeleton h-64 w-full" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold">
            All Customer Orders
          </h1>
          <p className="text-xs text-charcoal-400 dark:text-gold-100/60">
            View all placed orders, inspect customer shipping details, and
            update live tracking status.
          </p>
        </div>
        <span className="rounded-full bg-gold-400/10 px-3 py-1 text-xs font-semibold text-gold-400 border border-gold-400/20">
          Total Orders: {orders.length}
        </span>
      </div>

      <div className="space-y-4">
        {orders.length === 0 ? (
          <p className="py-16 text-center text-sm text-charcoal-400 dark:text-gold-100/50">
            No customer orders placed yet.
          </p>
        ) : (
          orders.map((order) => (
            <div
              key={order.id}
              className="card p-5 bg-charcoal-950/70 border-gold-400/20 space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gold-400 font-semibold">
                    Order #{order.id?.slice(0, 10).toUpperCase()}
                  </p>
                  <p className="text-xs text-white font-medium mt-0.5">
                    Customer:{" "}
                    {order.shippingAddress?.name ||
                      order.userName ||
                      order.userEmail ||
                      "Customer"}{" "}
                    ({order.userEmail || "Guest"})
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs text-charcoal-400">Total Amount</p>
                    <p className="text-base font-bold text-gold-400">
                      ₹{(order.amount || 0).toLocaleString("en-IN")}
                    </p>
                  </div>

                  {/* Status Dropdown Selector */}
                  <div>
                    <label className="block text-[10px] uppercase tracking-widest text-gold-400 font-semibold mb-0.5">
                      Tracking Status
                    </label>
                    <select
                      value={order.status || "paid"}
                      onChange={(e) =>
                        handleStatusChange(order, e.target.value)
                      }
                      className="rounded-lg border border-gold-400/30 bg-charcoal-900 px-3 py-1.5 text-xs font-semibold text-gold-400 focus:outline-none focus:ring-1 focus:ring-gold-400 cursor-pointer"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st.value} value={st.value}>
                          {st.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Order Line Items */}
              <div className="space-y-2">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-3">
                    <img
                      src={
                        item.image ||
                        item.images?.[0] ||
                        "/images/rolex_submariner.jpg"
                      }
                      alt={item.name}
                      className="h-10 w-10 rounded object-cover bg-charcoal-900 border border-white/10"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/images/rolex_submariner.jpg";
                      }}
                    />
                    <div className="flex-1 min-w-0 text-xs">
                      <p className="font-semibold text-white truncate">
                        {item.name}
                      </p>
                      <p className="text-gold-100/50">
                        {item.brand} × {item.qty} @ ₹
                        {(item.price || 0).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Customer Shipping Address */}
              {order.shippingAddress && (
                <div className="rounded-lg bg-charcoal-900/60 p-2.5 text-xs text-charcoal-300 dark:text-gold-100/70 border border-white/5">
                  <span className="font-semibold text-gold-400">
                    Shipping Address:{" "}
                  </span>
                  {order.shippingAddress.name} ({order.shippingAddress.phone}),{" "}
                  {order.shippingAddress.line1}, {order.shippingAddress.city},{" "}
                  {order.shippingAddress.state} -{" "}
                  {order.shippingAddress.pincode}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
