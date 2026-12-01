
import "./Checkout.css";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  CreditCard,
  Smartphone,
  Banknote,
  ShoppingBag,
  RefreshCw,
} from "lucide-react";

import {
  createOrder,
  createRazorpayOrder,
  verifyRazorpayPayment,
} from "../../services/checkoutService";

import { getCart } from "../../services/cartService";
import { getStoredUser, isAuthenticated } from "../../services/authService";

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

function Checkout() {
  const navigate = useNavigate();
  const user = getStoredUser();

  const [cart, setCart] = useState(null);
  const [cartLoading, setCartLoading] = useState(true);
  const [cartError, setCartError] = useState("");

  const [formData, setFormData] = useState({
    full_name: user?.full_name || "",
    phone_number: user?.phone_number || "",
    email: user?.email || "",
    address_line: "",
    landmark: "",
    city: "",
    state: "",
    postal_code: "",
    country: "India",
  });

  const [paymentMethod, setPaymentMethod] = useState("card");
  const [processing, setProcessing] = useState(false);

  const fetchCart = async () => {
    setCartLoading(true);
    setCartError("");

    try {
      const data = await getCart();
      setCart(data);
    } catch (error) {
      console.error("Checkout cart error:", error);
      setCartError(
        error.response?.data?.detail ||
        "Unable to load your shopping bag."
      );
    } finally {
      setCartLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated()) {
      fetchCart();
    } else {
      setCartLoading(false);
    }
  }, []);

  const items = Array.isArray(cart?.items) ? cart.items : [];
  const subtotal = Number(cart?.total_price || 0);
  const shipping = 0;
  const total = subtotal + shipping;

  const formatPrice = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(Number(amount || 0));

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAuthenticated()) {
      toast.error("Please sign in before checkout.");
      navigate("/login");
      return;
    }

    if (cartLoading) {
      toast.error("Please wait while your cart loads.");
      return;
    }

    if (items.length === 0) {
      toast.error("Your shopping bag is empty.");
      return;
    }

    setProcessing(true);

    try {
      if (paymentMethod !== "cod") {
        const loaded = await loadRazorpayScript();

        if (!loaded) {
          throw new Error("Unable to load Razorpay. Please try again.");
        }
      }

      const orderResponse = await createOrder({
        ...formData,
        payment_method: paymentMethod === "cod" ? "cod" : "razorpay",
      });

      const order = orderResponse.order;

      if (!order?.id) {
        throw new Error("Order could not be created.");
      }

      if (paymentMethod === "cod") {
        window.dispatchEvent(new Event("cartUpdated"));
        toast.success("Your order has been placed!");

        navigate("/order-success", {
          state: { order },
        });

        return;
      }

      const razorpayData = await createRazorpayOrder(order.id);

      const options = {
        key: razorpayData.key,
        amount: razorpayData.amount,
        currency: razorpayData.currency,
        name: "STYLEVISTA",
        description: `Payment for ${order.order_number}`,
        order_id: razorpayData.razorpay_order_id,

        prefill: {
          name: formData.full_name,
          email: formData.email,
          contact: formData.phone_number,
        },

        theme: {
          color: "#bd7890",
        },

        handler: async (paymentResponse) => {
          try {
            const verification = await verifyRazorpayPayment({
              order_id: order.id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
            });

            window.dispatchEvent(new Event("cartUpdated"));

            toast.success("Payment successful! Your order is confirmed.");

            navigate("/order-success", {
              state: {
                order: {
                  ...order,
                  order_number:
                    verification.order_number || order.order_number,
                  payment_status: "paid",
                  order_status: "confirmed",
                },
              },
            });
          } catch (error) {
            console.error("Payment verification error:", error);

            toast.error(
              error.response?.data?.error ||
              error.response?.data?.message ||
              "Payment verification failed. Contact support if money was deducted."
            );
          } finally {
            setProcessing(false);
          }
        },

        modal: {
          ondismiss: () => {
            setProcessing(false);
            toast("Payment window closed. Your order is still pending.");
          },
        },
      };

      const razorpay = new window.Razorpay(options);

      razorpay.on("payment.failed", (response) => {
        console.error("Razorpay payment failed:", response.error);

        toast.error(
          response.error?.description || "Payment failed. Please try again."
        );

        setProcessing(false);
      });

      razorpay.open();
    } catch (error) {
      console.error("Checkout error:", error);

      toast.error(
        error.response?.data?.error ||
        error.response?.data?.message ||
        error.message ||
        "Unable to process checkout."
      );

      setProcessing(false);
    }
  };

  if (!isAuthenticated()) {
    return (
      <div className="checkout-page">
        <div className="checkout-message">
          <h2>Please sign in to continue</h2>
          <Link to="/login">Sign In</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <div className="checkout-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/cart">Shopping Bag</Link>
        <span>/</span>
        <span>Checkout</span>
      </div>

      <div className="checkout-heading">
        <p className="checkout-eyebrow">ALMOST YOURS</p>
        <h1>Secure Checkout</h1>
        <p>Complete your delivery details and choose your payment method.</p>
      </div>

      {cartLoading ? (
        <div className="checkout-status">
          <RefreshCw className="checkout-spin" size={24} />
          <p>Loading your shopping bag...</p>
        </div>
      ) : cartError ? (
        <div className="checkout-status">
          <p>{cartError}</p>
          <button type="button" onClick={fetchCart}>
            Try Again
          </button>
        </div>
      ) : items.length === 0 ? (
        <div className="checkout-status">
          <ShoppingBag size={35} />
          <h2>Your shopping bag is empty</h2>
          <p>Add some beautiful pieces before proceeding to checkout.</p>
          <Link to="/">Continue Shopping</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="checkout-layout">
          <div className="checkout-main">
            <section className="checkout-card">
              <div className="checkout-section-title">
                <Truck size={22} />
                <div>
                  <h2>Delivery Information</h2>
                  <p>Where should we deliver your order?</p>
                </div>
              </div>

              <div className="checkout-form-grid">
                <label className="checkout-field">
                  Full Name *
                  <input
                    name="full_name"
                    value={formData.full_name}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                  />
                </label>

                <label className="checkout-field">
                  Phone Number *
                  <input
                    name="phone_number"
                    type="tel"
                    value={formData.phone_number}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                    pattern="[0-9+ -]{10,15}"
                  />
                </label>

                <label className="checkout-field full-width">
                  Email Address *
                  <input
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </label>

                <label className="checkout-field full-width">
                  Address *
                  <textarea
                    name="address_line"
                    value={formData.address_line}
                    onChange={handleChange}
                    placeholder="House number, street and area"
                    rows="3"
                    required
                  />
                </label>

                <label className="checkout-field">
                  Landmark
                  <input
                    name="landmark"
                    value={formData.landmark}
                    onChange={handleChange}
                    placeholder="Nearby landmark"
                  />
                </label>

                <label className="checkout-field">
                  City *
                  <input
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="City"
                    required
                  />
                </label>

                <label className="checkout-field">
                  State *
                  <input
                    name="state"
                    value={formData.state}
                    onChange={handleChange}
                    placeholder="State"
                    required
                  />
                </label>

                <label className="checkout-field">
                  PIN Code *
                  <input
                    name="postal_code"
                    value={formData.postal_code}
                    onChange={handleChange}
                    placeholder="6-digit PIN code"
                    required
                    pattern="[0-9]{6}"
                    maxLength="6"
                  />
                </label>

                <label className="checkout-field full-width">
                  Country
                  <input
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    required
                  />
                </label>
              </div>
            </section>

            <section className="checkout-card">
              <div className="checkout-section-title">
                <ShieldCheck size={22} />
                <div>
                  <h2>Payment Method</h2>
                  <p>Choose how you would like to pay.</p>
                </div>
              </div>

              <div className="payment-options">
                <label className={`payment-option ${paymentMethod === "card" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={() => setPaymentMethod("card")}
                  />
                  <CreditCard size={23} />
                  <span>
                    <strong>Credit / Debit Card</strong>
                    <small>Pay securely through Razorpay Checkout</small>
                  </span>
                </label>

                <label className={`payment-option ${paymentMethod === "upi" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={() => setPaymentMethod("upi")}
                  />
                  <Smartphone size={23} />
                  <span>
                    <strong>UPI Payment</strong>
                    <small>Choose an available UPI option in Razorpay</small>
                  </span>
                </label>

                <label className={`payment-option ${paymentMethod === "cod" ? "selected" : ""}`}>
                  <input
                    type="radio"
                    name="payment"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={() => setPaymentMethod("cod")}
                  />
                  <Banknote size={23} />
                  <span>
                    <strong>Cash on Delivery</strong>
                    <small>Pay when your order arrives</small>
                  </span>
                </label>
              </div>

              {paymentMethod !== "cod" && (
                <p className="checkout-payment-hint">
                  Razorpay Checkout will open securely. Available payment
                  options depend on your Razorpay account configuration.
                </p>
              )}
            </section>
          </div>

          <aside className="checkout-summary">
            <h2>Order Summary</h2>

            <div className="checkout-summary-info">
              <ShieldCheck size={19} />
              <span>Your order total is calculated securely by STYLEVISTA.</span>
            </div>

            <div className="checkout-items">
              {items.map((item) => (
                <div className="checkout-product" key={item.id}>
                  <div className="checkout-product-image">
                    {item.product?.image ? (
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                      />
                    ) : (
                      <ShoppingBag size={25} />
                    )}
                    <span>{item.quantity}</span>
                  </div>

                  <div className="checkout-product-details">
                    <h3>{item.product?.name || "Product"}</h3>

                    {item.variant && (
                      <p>
                        {item.variant.size && `Size: ${item.variant.size}`}
                        {item.variant.size && item.variant.color && " · "}
                        {item.variant.color && `Colour: ${item.variant.color}`}
                      </p>
                    )}

                    <span>{formatPrice(item.unit_price)}</span>
                  </div>

                  <strong className="checkout-product-subtotal">
                    {formatPrice(item.subtotal)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-total">
              <span>Items ({cart?.total_items || items.length})</span>
              <strong>{formatPrice(subtotal)}</strong>
            </div>

            <div className="checkout-summary-total">
              <span>Shipping</span>
              <strong className="checkout-free">FREE</strong>
            </div>

            <div className="checkout-summary-total final">
              <span>Order total</span>
              <strong>{formatPrice(total)}</strong>
            </div>

            <button
              type="submit"
              className="checkout-place-order"
              disabled={processing || cartLoading || items.length === 0}
            >
              {processing
                ? "Processing..."
                : paymentMethod === "cod"
                  ? "Place COD Order"
                  : "Continue to Secure Payment"}
            </button>

            <p className="checkout-secure-note">
              <ShieldCheck size={16} />
              Secure checkout protected by STYLEVISTA
            </p>

            <Link to="/cart" className="checkout-back-link">
              <ArrowLeft size={16} />
              Return to Shopping Bag
            </Link>
          </aside>
        </form>
      )}
    </div>
  );
}

export default Checkout;
