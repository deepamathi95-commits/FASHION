
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";

import {
  Package,
  Truck,
  CheckCircle,
  RefreshCw,
  ArrowLeft,
  MapPin,
  ShoppingBag,
} from "lucide-react";

import { getMyOrders } from "../../services/orderService";
import { isAuthenticated } from "../../services/authService";
import "./MyOrders.css";

// --------------------------------------------------
// FORMAT DATE
// --------------------------------------------------

const formatDate = (date) => {
  if (!date) return "Date unavailable";

  return new Date(date).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
};

// --------------------------------------------------
// FORMAT PRICE
// --------------------------------------------------

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(Number(amount || 0));

// --------------------------------------------------
// ORDER STATUS STEPS
// --------------------------------------------------

const statusSteps = [
  { value: "placed", label: "Order Placed", icon: ShoppingBag },
  { value: "processing", label: "Processing", icon: Package },
  { value: "shipped", label: "Shipped", icon: Truck },
  { value: "out_for_delivery", label: "Out for Delivery", icon: MapPin },
  { value: "delivered", label: "Delivered", icon: CheckCircle },
];

// --------------------------------------------------
// ORDER TRACKING
// --------------------------------------------------

function OrderTracking({ order }) {
  const currentStatus = order.order_status;

  const currentIndex = statusSteps.findIndex(
    (step) => step.value === currentStatus
  );

  const history = order.tracking_history || [];

  if (currentStatus === "cancelled") {
    return (
      <div className="tracking-cancelled">
        <strong>Order Cancelled</strong>
        <p>This order has been cancelled.</p>
      </div>
    );
  }

  return (
    <div className="order-tracking">
      <h3>Delivery Tracking</h3>

      <div className="tracking-timeline">
        {statusSteps.map((step, index) => {
          const Icon = step.icon;
          const completed = currentIndex >= index;

          const historyEntry = history.find(
            (entry) => entry.status === step.value
          );

          return (
            <div
              className={`tracking-step ${completed ? "completed" : ""}`}
              key={step.value}
            >
              <div className="tracking-icon">
                <Icon size={18} />
              </div>

              <div className="tracking-step-content">
                <strong>{step.label}</strong>

                {historyEntry && (
                  <>
                    <p>{historyEntry.description}</p>

                    <small>
                      {formatDate(historyEntry.created_at)}
                    </small>

                    {historyEntry.location && (
                      <small>
                        <MapPin size={12} /> {historyEntry.location}
                      </small>
                    )}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --------------------------------------------------
// MY ORDERS PAGE
// --------------------------------------------------

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // LOAD CUSTOMER ORDERS
  const loadOrders = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getMyOrders();

      setOrders(response.orders || []);
    } catch (err) {
      console.error("Unable to load orders:", err);

      setError(
        err.response?.data?.detail ||
          "Unable to load your orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }

  return (
    <main className="my-orders-page">
      <div className="my-orders-container">

        {/* BACK TO SHOPPING */}

        <Link to="/" className="orders-back-link">
          <ArrowLeft size={18} />
          Continue Shopping
        </Link>

        {/* PAGE HEADING */}

        <div className="my-orders-heading">
          <div>
            <span className="orders-eyebrow">
              YOUR STYLE JOURNEY
            </span>

            <h1>My Orders</h1>

            <p>
              View your purchases and track your deliveries.
            </p>
          </div>

          <button
            type="button"
            className="orders-refresh-button"
            onClick={loadOrders}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* LOADING */}

        {loading ? (
          <div className="orders-message">
            <RefreshCw
              className="orders-loading-icon"
              size={28}
            />

            <p>Loading your orders...</p>
          </div>

        ) : error ? (

          /* ERROR */

          <div className="orders-error">
            <p>{error}</p>

            <button
              type="button"
              onClick={loadOrders}
            >
              Try Again
            </button>
          </div>

        ) : orders.length === 0 ? (

          /* EMPTY ORDERS */

          <div className="orders-empty">
            <Package size={48} />

            <h2>No orders yet</h2>

            <p>
              Your orders will appear here after you make a purchase.
            </p>

            <Link to="/">Explore Collection</Link>
          </div>

        ) : (

          /* CUSTOMER ORDERS */

          <div className="orders-list">
            {orders.map((order) => (
              <article
                className="customer-order-card"
                key={order.id}
              >
                <div className="customer-order-header">
                  <div>
                    <span className="order-label">
                      ORDER NUMBER
                    </span>

                    <h2>{order.order_number}</h2>

                    <small>
                      Placed on {formatDate(order.created_at)}
                    </small>
                  </div>

                  <span
                    className={`order-status-badge ${order.order_status}`}
                  >
                    {order.order_status_display ||
                      order.order_status}
                  </span>
                </div>

                {/* ORDER ITEMS */}

                <div className="customer-order-items">
                  {order.items?.map((item) => (
                    <div
                      className="customer-order-item"
                      key={item.id}
                    >
                      <div>
                        <strong>{item.product_name}</strong>

                        <small>
                          SKU: {item.product_sku || "N/A"}
                        </small>

                        {item.size && (
                          <small>Size: {item.size}</small>
                        )}

                        {item.color && (
                          <small>Color: {item.color}</small>
                        )}

                        <small>
                          Quantity: {item.quantity}
                        </small>
                      </div>

                      <strong>
                        {formatPrice(item.subtotal)}
                      </strong>
                    </div>
                  ))}
                </div>

                {/* ORDER SUMMARY */}

                <div className="customer-order-summary">
                  <div>
                    <span>Payment Method</span>

                    <strong>
                      {order.payment_method === "cod"
                        ? "Cash on Delivery"
                        : "Razorpay"}
                    </strong>
                  </div>

                  <div>
                    <span>Payment Status</span>

                    <strong>
                      {order.payment_status_display ||
                        order.payment_status}
                    </strong>
                  </div>

                  <div>
                    <span>Total Amount</span>

                    <strong className="order-total">
                      {formatPrice(order.total_amount)}
                    </strong>
                  </div>
                </div>

                {/* TRACKING */}

                <OrderTracking order={order} />
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
