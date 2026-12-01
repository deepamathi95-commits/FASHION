
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  ShoppingBag,
  Trash2,
  Plus,
  Minus,
  ArrowLeft,
  ShieldCheck,
  Truck,
  Heart,
  ShoppingCart,
} from "lucide-react";

import toast from "react-hot-toast";

import {
  getCart,
  updateCartItem,
  removeCartItem,
} from "../../services/cartService";

import { isAuthenticated } from "../../services/authService";
import "./Cart.css";

function Cart() {
  const navigate = useNavigate();

  const [cart, setCart] = useState({
    items: [],
    total_items: 0,
    total_price: 0,
  });

  const [loading, setLoading] = useState(true);
  const [updatingItem, setUpdatingItem] = useState(null);
  const [removingItem, setRemovingItem] = useState(null);

  const loadCart = async () => {
    try {
      const data = await getCart();

      setCart({
        items: data.items || [],
        total_items: data.total_items || 0,
        total_price: data.total_price || 0,
      });
    } catch (error) {
      console.error("Cart loading error:", error);
      toast.error("Unable to load your cart.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated()) {
      loadCart();
    } else {
      setLoading(false);
    }
  }, []);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number(price || 0));

  const handleQuantityChange = async (item, quantity) => {
    if (quantity < 1 || updatingItem === item.id) return;

    try {
      setUpdatingItem(item.id);

      await updateCartItem(item.id, quantity);
      await loadCart();

      toast.success("Cart updated successfully.");
    } catch (error) {
      console.error("Quantity update error:", error);

      toast.error(
        error.response?.data?.error ||
          error.response?.data?.message ||
          "Unable to update quantity."
      );
    } finally {
      setUpdatingItem(null);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      setRemovingItem(itemId);

      await removeCartItem(itemId);
      await loadCart();

      window.dispatchEvent(new Event("cartUpdated"));

      toast.success("Product removed from cart.");
    } catch (error) {
      console.error("Remove cart item error:", error);
      toast.error("Unable to remove product.");
    } finally {
      setRemovingItem(null);
    }
  };

  const handleCheckout = () => {
    if (!isAuthenticated()) {
      toast.error("Please sign in before checkout.");
      navigate("/login");
      return;
    }

    if (!cart.items.length) {
      toast.error("Your shopping bag is empty.");
      return;
    }

    navigate("/checkout");
  };

  if (loading) {
    return (
      <div className="cart-loading">
        <div className="cart-loader"></div>
        <p>Preparing your shopping bag...</p>
      </div>
    );
  }

  if (!isAuthenticated()) {
    return (
      <div className="cart-page">
        <div className="cart-empty-card">
          <div className="cart-empty-icon">
            <ShoppingBag size={38} />
          </div>

          <h2>Sign in to view your bag</h2>

          <p>
            Your shopping journey starts here. Sign in to see your
            saved cart items.
          </p>

          <Link to="/login" className="cart-primary-button">
            Sign In
          </Link>

          <Link to="/" className="cart-back-link">
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  if (!cart.items.length) {
    return (
      <div className="cart-page">
        <div className="cart-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>Shopping Bag</span>
        </div>

        <div className="cart-empty-card">
          <div className="cart-empty-icon">
            <ShoppingBag size={40} />
          </div>

          <p className="cart-eyebrow">YOUR STYLE JOURNEY</p>

          <h1>Your bag is waiting</h1>

          <p>
            Looks like you haven't added anything yet.
            Explore our collection and find something you love.
          </p>

          <Link to="/" className="cart-primary-button">
            Explore Collection
          </Link>

          <div className="cart-empty-note">
            <Heart size={15} />
            Your next favourite piece is waiting for you.
          </div>
        </div>
      </div>
    );
  }

  const subtotal = Number(cart.total_price || 0);
  const shipping = 0;
  const total = subtotal + shipping;

  return (
    <div className="cart-page">
      {/* BREADCRUMB */}

      <div className="cart-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Shopping Bag</span>
      </div>

      {/* PAGE HEADING */}

      <div className="cart-heading">
        <div>
          <p className="cart-eyebrow">YOUR SELECTIONS</p>

          <h1>Shopping Bag</h1>

          <p className="cart-heading-description">
            A little something to make your style yours.
          </p>
        </div>

        <div className="cart-item-count">
          <ShoppingBag size={19} />
          <span>
            {cart.total_items}{" "}
            {cart.total_items === 1 ? "item" : "items"}
          </span>
        </div>
      </div>

      {/* MAIN CART LAYOUT */}

      <div className="cart-layout">
        {/* PRODUCT LIST */}

        <section className="cart-products-section">
          <div className="cart-section-heading">
            <h2>Your Items</h2>
            <span>{cart.items.length} products</span>
          </div>

          <div className="cart-product-list">
            {cart.items.map((item) => {
              const product = item.product || {};
              const variant = item.variant || {};

              return (
                <article
                  className="cart-product-card"
                  key={item.id}
                >
                  {/* PRODUCT IMAGE */}

                  <div className="cart-product-image">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name || "Product"}
                      />
                    ) : (
                      <div className="cart-no-image">
                        <ShoppingBag size={30} />
                        <span>No image</span>
                      </div>
                    )}
                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="cart-product-details">
                    <div className="cart-product-top">
                      <div>
                        <p className="cart-product-label">
                          STYLEVISTA COLLECTION
                        </p>

                        <h3>{product.name || "Product"}</h3>
                      </div>

                      <button
                        type="button"
                        className="cart-remove-mobile"
                        onClick={() => handleRemove(item.id)}
                        disabled={removingItem === item.id}
                        aria-label="Remove product"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>

                    <div className="cart-product-options">
                      {variant.size && (
                        <span>
                          Size: <strong>{variant.size}</strong>
                        </span>
                      )}

                      {variant.color && (
                        <span>
                          Colour: <strong>{variant.color}</strong>
                        </span>
                      )}
                    </div>

                    <div className="cart-product-bottom">
                      <div className="cart-quantity-control">
                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              item,
                              item.quantity - 1
                            )
                          }
                          disabled={
                            item.quantity <= 1 ||
                            updatingItem === item.id
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={14} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          type="button"
                          onClick={() =>
                            handleQuantityChange(
                              item,
                              item.quantity + 1
                            )
                          }
                          disabled={updatingItem === item.id}
                          aria-label="Increase quantity"
                        >
                          <Plus size={14} />
                        </button>
                      </div>

                      <div className="cart-product-price">
                        <span className="cart-unit-price">
                          {formatPrice(item.unit_price)} each
                        </span>

                        <strong>
                          {formatPrice(item.subtotal)}
                        </strong>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="cart-remove-desktop"
                      onClick={() => handleRemove(item.id)}
                      disabled={removingItem === item.id}
                    >
                      <Trash2 size={14} />

                      {removingItem === item.id
                        ? "Removing..."
                        : "Remove"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <Link to="/" className="cart-continue-link">
            <ArrowLeft size={17} />
            Continue Shopping
          </Link>
        </section>

        {/* ORDER SUMMARY */}

        <aside className="cart-summary">
          <div className="cart-summary-heading">
            <h2>Order Summary</h2>
            <span>YOUR ORDER</span>
          </div>

          <div className="cart-summary-row">
            <span>Subtotal ({cart.total_items} items)</span>
            <strong>{formatPrice(subtotal)}</strong>
          </div>

          <div className="cart-summary-row">
            <span>Shipping</span>
            <strong className="cart-free-shipping">FREE</strong>
          </div>

          <div className="cart-summary-divider"></div>

          <div className="cart-total-row">
            <div>
              <strong>Estimated Total</strong>
              <span>Inclusive of applicable taxes</span>
            </div>

            <strong>{formatPrice(total)}</strong>
          </div>

          <button
            type="button"
            className="cart-checkout-button"
            onClick={handleCheckout}
          >
            Proceed to Checkout
            <ShoppingCart size={18} />
          </button>

          <div className="cart-payment-note">
            <ShieldCheck size={17} />
            <span>Secure checkout experience</span>
          </div>

          <div className="cart-summary-benefits">
            <div>
              <Truck size={19} />
              <span>Free shipping</span>
            </div>

            <div>
              <ShieldCheck size={19} />
              <span>Secure shopping</span>
            </div>
          </div>
        </aside>
      </div>

      {/* BOTTOM SERVICE STRIP */}

      <div className="cart-service-strip">
        <div>
          <Truck size={22} />
          <div>
            <strong>Complimentary Shipping</strong>
            <span>On your shopping order</span>
          </div>
        </div>

        <div>
          <ShieldCheck size={22} />
          <div>
            <strong>Secure Shopping</strong>
            <span>Your details stay protected</span>
          </div>
        </div>

        <div>
          <Heart size={22} />
          <div>
            <strong>Made for Your Style</strong>
            <span>Discover your next favourite</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Cart;
