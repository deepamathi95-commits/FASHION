
import {
  useEffect,
  useMemo,
  useState,
  useCallback,
} from "react";

import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Link,
} from "react-router-dom";

import {
  Search,
  ShoppingBag,
  Heart,
  Menu,
  X,
  RefreshCw,
  AlertCircle,
  SlidersHorizontal,
  CheckCircle,
  Package,
  ChevronDown,
  User,
  LogOut,
  ClipboardList,
} from "lucide-react";

import { Toaster } from "react-hot-toast";

import { getProducts } from "./services/productService";
import { getHomepageBanners } from "./services/bannerService";
import { getCategories } from "./services/categoryService";
import { getCart } from "./services/cartService";

import {
  getStoredUser,
  logoutUser,
  isAuthenticated,
} from "./services/authService";

import ProductDetails from "./ProductDetails";
import Register from "./components/auth/Register";
import Login from "./components/auth/Login";
import VerifyEmail from "./components/auth/VerifyEmail";
import Cart from "./components/cart/Cart";
import Checkout from "./components/checkout/Checkout";
import MyOrders from "./components/orders/MyOrders";
import StyleVistaChatbot from "./components/chatbot/StyleVistaChatbot";

import "./App.css";

// --------------------------------------------------
// HOMEPAGE
// --------------------------------------------------

function HomePage() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [banners, setBanners] = useState([]);
  const [categories, setCategories] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wishlist, setWishlist] = useState([]);

  const [currentUser, setCurrentUser] = useState(() => getStoredUser());
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);

  const [cartCount, setCartCount] = useState(0);

  // NEW NAVIGATION STATE

  const [activeNav, setActiveNav] = useState("Home");
  const [navFilter, setNavFilter] = useState("all");

  // --------------------------------------------------
  // LOAD CART COUNT
  // --------------------------------------------------

  const loadCartCount = useCallback(async () => {
    if (!isAuthenticated()) {
      setCartCount(0);
      return;
    }

    try {
      const data = await getCart();
      setCartCount(Number(data.total_items) || 0);
    } catch (err) {
      console.error("Unable to load cart count:", err);
      setCartCount(0);
    }
  }, []);

  useEffect(() => {
    loadCartCount();

    window.addEventListener("cartUpdated", loadCartCount);

    return () => {
      window.removeEventListener("cartUpdated", loadCartCount);
    };
  }, [loadCartCount, currentUser]);

  // --------------------------------------------------
  // LOAD PRODUCTS
  // --------------------------------------------------

  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProducts();

        setProducts(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        console.error("Unable to load products:", err);

        setError(
          "We couldn't load products. Please check your connection and try again."
        );
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
  }, []);

  // --------------------------------------------------
  // LOAD BANNERS
  // --------------------------------------------------

  useEffect(() => {
    const fetchBanners = async () => {
      try {
        const data = await getHomepageBanners();

        setBanners(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        console.error("Unable to load banners:", err);
      }
    };

    fetchBanners();
  }, []);

  // --------------------------------------------------
  // LOAD CATEGORIES
  // --------------------------------------------------

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories();

        setCategories(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        console.error("Unable to load categories:", err);
      }
    };

    fetchCategories();
  }, []);

  // --------------------------------------------------
  // PRODUCT SEARCH AND NAVIGATION FILTERS
  // --------------------------------------------------

  const filteredProducts = useMemo(() => {
    let result = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" ||
        product.category?.name === selectedCategory;

      const searchText = search.toLowerCase().trim();

      const matchesSearch =
        !searchText ||
        product.name?.toLowerCase().includes(searchText) ||
        product.description?.toLowerCase().includes(searchText) ||
        product.category?.name?.toLowerCase().includes(searchText);

      return matchesCategory && matchesSearch;
    });

    // NEW ARRIVALS

    if (navFilter === "new-arrivals") {
      result = [...result].sort(
        (a, b) =>
          new Date(b.created_at || 0) -
          new Date(a.created_at || 0)
      );
    }

    // TRENDING

    if (navFilter === "trending") {
      result = result.filter(
        (product) => product.is_featured
      );
    }

    // BEST SELLERS

    if (navFilter === "best-sellers") {
      const hasBestSellerData = products.some(
        (product) => product.is_best_seller !== undefined
      );

      if (hasBestSellerData) {
        result = result.filter(
          (product) => product.is_best_seller
        );
      }
    }

    // OFFERS

    if (navFilter === "offers") {
      result = result.filter(
        (product) =>
          product.sale_price &&
          Number(product.sale_price) < Number(product.price)
      );
    }

    return result;
  }, [products, selectedCategory, search, navFilter]);

  // --------------------------------------------------
  // WISHLIST
  // --------------------------------------------------

  const toggleWishlist = (productId) => {
    setWishlist((current) =>
      current.includes(productId)
        ? current.filter((id) => id !== productId)
        : [...current, productId]
    );
  };

  // --------------------------------------------------
  // PRODUCT IMAGE
  // --------------------------------------------------

  const getProductImage = (product) => {
    if (!product.images?.length) return null;

    const primaryImage = product.images.find(
      (image) => image.is_primary && image.image
    );

    return (
      primaryImage?.image ||
      product.images.find((image) => image.image)?.image ||
      null
    );
  };

  // --------------------------------------------------
  // PRICE FORMAT
  // --------------------------------------------------

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price || 0));
  };

  // --------------------------------------------------
  // SCROLL TO PRODUCTS
  // --------------------------------------------------

  const scrollToProducts = () => {
    document
      .querySelector(".products-section")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  // --------------------------------------------------
  // PREMIUM HEADER NAVIGATION
  // --------------------------------------------------

  const handleNavigation = (item) => {
    setActiveNav(item);
    setSelectedCategory("All");
    setNavFilter("all");
    setMobileMenuOpen(false);

    switch (item) {
      case "Home":
        navigate("/");
        window.scrollTo({
          top: 0,
          behavior: "smooth",
        });
        break;

      case "New Arrivals":
        setNavFilter("new-arrivals");
        setTimeout(scrollToProducts, 100);
        break;

      case "Trending":
        setNavFilter("trending");
        setTimeout(scrollToProducts, 100);
        break;

      case "Best Sellers":
        setNavFilter("best-sellers");
        setTimeout(scrollToProducts, 100);
        break;

      case "Collections":
        document
          .querySelector(".shop-category-section")
          ?.scrollIntoView({ behavior: "smooth" });
        break;

      case "Offers":
        setNavFilter("offers");
        setTimeout(scrollToProducts, 100);
        break;

      case "About Us":
        document
          .querySelector(".site-footer")
          ?.scrollIntoView({ behavior: "smooth" });
        break;

      default:
        break;
    }
  };

  // --------------------------------------------------
  // CUSTOMER LOGOUT
  // --------------------------------------------------

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setCartCount(0);
    setAccountMenuOpen(false);
    navigate("/login");
  };

  const banner = banners[0];

  const navigationItems = [
    "Home",
    "New Arrivals",
    "Trending",
    "Best Sellers",
    "Collections",
    "Offers",
    "About Us",
  ];

  return (
    <div className="stylevista">

      {/* ANNOUNCEMENT BAR */}

      <div className="announcement-bar">
        Discover your style. Shop the latest collection.
      </div>

      {/* HEADER */}

      <header className="site-header">

        <div className="header-main">

          {/* MOBILE MENU */}

          <button
            type="button"
            className="icon-button mobile-menu-button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X /> : <Menu />}
          </button>

          {/* LOGO */}

          <Link className="brand-logo" to="/">
            STYLE<span>VISTA</span>
            <small>WEAR YOUR STYLE</small>
          </Link>

          {/* PREMIUM NAVIGATION */}

          <nav
            className={`main-navigation ${
              mobileMenuOpen ? "open" : ""
            }`}
          >
            {navigationItems.map((item) => (
              <button
                type="button"
                key={item}
                className={
                  activeNav === item
                    ? "nav-link active"
                    : "nav-link"
                }
                onClick={() => handleNavigation(item)}
              >
                {item}
              </button>
            ))}
          </nav>

          <div className="header-actions">

            {/* DESKTOP SEARCH */}

            <label className="header-search">
              <Search size={19} />

              <input
                type="search"
                placeholder="Search products..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
              />
            </label>

            {/* WISHLIST */}

            <button
              type="button"
              className="icon-button wishlist-header"
              aria-label="Wishlist"
              onClick={() => {
                alert(
                  wishlist.length > 0
                    ? `You have ${wishlist.length} wishlist items.`
                    : "Your wishlist is empty."
                );
              }}
            >
              <Heart />

              {wishlist.length > 0 && (
                <span className="header-count">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* SHOPPING CART */}

            <button
              type="button"
              className="icon-button bag-button"
              aria-label={`Shopping cart with ${cartCount} items`}
              title={`View Shopping Cart (${cartCount} items)`}
              onClick={() => navigate("/cart")}
            >
              <ShoppingBag />

              {cartCount > 0 && (
                <span className="cart-count-badge">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </button>

            {/* CUSTOMER ACCOUNT DROPDOWN */}

            {currentUser ? (
              <div className="customer-account">

                <button
                  type="button"
                  className="customer-account-trigger"
                  onClick={() =>
                    setAccountMenuOpen((previous) => !previous)
                  }
                  aria-expanded={accountMenuOpen}
                  aria-label="Open customer account menu"
                >
                  <span className="customer-avatar" aria-hidden="true">
                    {(currentUser.full_name || currentUser.email || "U")
                      .trim()
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((part) => part[0]?.toUpperCase())
                      .join("")}
                  </span>

                  <span className="customer-name">
                    {currentUser.full_name || currentUser.email}
                  </span>

                  <ChevronDown
                    size={16}
                    className={
                      accountMenuOpen
                        ? "account-chevron open"
                        : "account-chevron"
                    }
                  />
                </button>

                {accountMenuOpen && (
                  <>
                    <button
                      type="button"
                      className="account-menu-backdrop"
                      aria-label="Close account menu"
                      onClick={() => setAccountMenuOpen(false)}
                    />

                    <div className="account-dropdown">

                      <div className="account-dropdown-header">
                        <span className="account-dropdown-avatar">
                          <User size={19} />
                        </span>

                        <div>
                          <strong>
                            {currentUser.full_name || "My Account"}
                          </strong>
                          <small>{currentUser.email}</small>
                        </div>
                      </div>

                      <div className="account-dropdown-divider" />

                      <Link
                        to="/my-orders"
                        className="account-dropdown-item"
                        onClick={() => setAccountMenuOpen(false)}
                      >
                        <ClipboardList size={18} />
                        <span>My Orders</span>
                      </Link>

                      <button
                        type="button"
                        className="account-dropdown-item logout-dropdown-item"
                        onClick={handleLogout}
                      >
                        <LogOut size={18} />
                        <span>Logout</span>
                      </button>

                    </div>
                  </>
                )}

              </div>
            ) : (
              <div className="customer-auth-links">

                <Link to="/login" className="auth-header-link">
                  Sign In
                </Link>

                <Link to="/register" className="auth-header-link">
                  Sign Up
                </Link>

              </div>
            )}

          </div>
        </div>

        {/* MOBILE SEARCH */}

        <div className="mobile-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search products..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

      </header>

      <main>

        {/* HERO BANNER */}

        {banner && (
          <section className="hero-section">

            <div className="hero-content">

              {banner.subtitle && (
                <span className="hero-subtitle">
                  {banner.subtitle}
                </span>
              )}

              <h1>{banner.title}</h1>

              {banner.description && (
                <p>{banner.description}</p>
              )}

              {banner.badge_text && (
                <span className="hero-badge">
                  {banner.badge_text}
                </span>
              )}

              <button
                type="button"
                className="hero-button"
                onClick={scrollToProducts}
              >
                {banner.button_text || "Shop Now"}
              </button>

            </div>

            <div className="hero-image">
              <img
                src={banner.image}
                alt={banner.title}
              />
            </div>

          </section>
        )}

        {/* SHOP BY CATEGORY */}

        <section className="shop-category-section">

          <div className="category-heading">
            <p className="eyebrow">
              EXPLORE OUR COLLECTIONS
            </p>

            <h2>Shop by Category</h2>

            <p>
              Discover styles made for every moment.
            </p>
          </div>

          <div className="category-grid">

            {categories.map((category) => (
              <button
                type="button"
                className={`category-card ${
                  selectedCategory === category.name
                    ? "selected"
                    : ""
                }`}
                key={category.id}
                onClick={() => {
                  setSelectedCategory(category.name);
                  setNavFilter("all");
                  setActiveNav("Collections");
                  scrollToProducts();
                }}
              >

                <div className="category-image-wrapper">

                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="category-image"
                      loading="lazy"
                    />
                  ) : (
                    <div className="category-image-placeholder">
                      {category.name}
                    </div>
                  )}

                </div>

                <h3>{category.name}</h3>

              </button>
            ))}

          </div>
        </section>

        {/* COLLECTION INTRODUCTION */}

        <section className="collection-intro">

          <div>
            <p className="eyebrow">
              THE STYLEVISTA COLLECTION
            </p>

            <h1>Find your style.</h1>

            <p className="intro-description">
              Explore our collection and discover pieces that express you.
            </p>
          </div>

          <div className="collection-count">
            {products.length} PRODUCTS
          </div>

        </section>

        {/* PRODUCTS SECTION */}

        <section className="products-section">

          <div className="products-toolbar">

            <div>
              <p className="eyebrow">CURATED FOR YOU</p>

              <h2>
                {activeNav === "New Arrivals"
                  ? "New Arrivals"
                  : activeNav === "Trending"
                  ? "Trending Products"
                  : activeNav === "Best Sellers"
                  ? "Best Sellers"
                  : activeNav === "Offers"
                  ? "Special Offers"
                  : selectedCategory !== "All"
                  ? selectedCategory
                  : "Shop the collection"}
              </h2>
            </div>

            <div className="product-filter">
              <SlidersHorizontal size={17} />
              <span>{filteredProducts.length} items</span>
            </div>

          </div>

          {/* LOADING */}

          {loading && (
            <div className="status-message">
              <RefreshCw
                className="loading-icon"
                size={28}
              />

              <p>Loading your collection...</p>
            </div>
          )}

          {/* ERROR */}

          {!loading && error && (
            <div className="status-message error-message">

              <AlertCircle size={30} />

              <p>{error}</p>

              <button
                className="retry-button"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>

            </div>
          )}

          {/* NO PRODUCTS */}

          {!loading && !error && filteredProducts.length === 0 && (
            <div className="status-message">

              <Search size={30} />

              <h3>No products found</h3>

              <p>
                Try another search or select a different collection.
              </p>

              <button
                type="button"
                className="retry-button"
                onClick={() => {
                  setSelectedCategory("All");
                  setNavFilter("all");
                  setActiveNav("Home");
                  setSearch("");
                }}
              >
                View All Products
              </button>

            </div>
          )}

          {/* PRODUCT CARDS */}

          {!loading && !error && filteredProducts.length > 0 && (

            <div className="product-grid">

              {filteredProducts.map((product) => {

                const image = getProductImage(product);

                const hasSale =
                  product.sale_price &&
                  Number(product.sale_price) < Number(product.price);

                const discount = hasSale
                  ? Math.round(
                      ((Number(product.price) -
                        Number(product.sale_price)) /
                        Number(product.price)) *
                        100
                    )
                  : 0;

                const isWishlisted = wishlist.includes(product.id);

                const imageAlt =
                  product.images?.find(
                    (item) => item.image === image
                  )?.alt_text || product.name;

                return (

                  <article
                    className="product-card"
                    key={product.id}
                    onClick={() =>
                      navigate(`/product/${product.slug}`)
                    }
                    style={{ cursor: "pointer" }}
                  >

                    <div className="product-image-wrap">

                      {image ? (
                        <img
                          src={image}
                          alt={imageAlt}
                          className="product-image"
                          loading="lazy"
                        />
                      ) : (
                        <div className="image-placeholder">
                          <ShoppingBag size={38} />
                          <span>Image coming soon</span>
                        </div>
                      )}

                      {hasSale && (
                        <span className="sale-badge">
                          {discount}% OFF
                        </span>
                      )}

                      {product.is_featured && (
                        <span className="featured-badge">
                          FEATURED
                        </span>
                      )}

                      {/* WISHLIST BUTTON */}

                      <button
                        type="button"
                        className={`wishlist-button ${
                          isWishlisted ? "wishlisted" : ""
                        }`}
                        onClick={(event) => {
                          event.stopPropagation();
                          toggleWishlist(product.id);
                        }}
                        aria-label="Toggle wishlist"
                      >
                        <Heart
                          size={19}
                          fill={
                            isWishlisted
                              ? "currentColor"
                              : "none"
                          }
                        />
                      </button>

                    </div>

                    <div className="product-info">

                      <p className="product-category">
                        {product.category?.name || "Collection"}
                      </p>

                      <h3>{product.name}</h3>

                      <div className="product-pricing">

                        {hasSale ? (
                          <>
                            <span className="sale-price">
                              {formatPrice(product.sale_price)}
                            </span>

                            <span className="original-price">
                              {formatPrice(product.price)}
                            </span>
                          </>
                        ) : (
                          <span className="sale-price">
                            {formatPrice(product.price)}
                          </span>
                        )}

                      </div>

                      {product.stock_quantity === 0 && (
                        <p className="stock-label">
                          Out of stock
                        </p>
                      )}

                    </div>

                  </article>

                );
              })}

            </div>

          )}

        </section>

        {/* SERVICE INFORMATION */}

        <section className="service-strip">

          <div>
            <span className="service-icon">✦</span>
            <p>Curated Collections</p>
          </div>

          <div>
            <span className="service-icon">♡</span>
            <p>Made for Your Style</p>
          </div>

          <div>
            <span className="service-icon">↗</span>
            <p>Easy Shopping</p>
          </div>

        </section>

      </main>

      
{/* PROFESSIONAL FOOTER */}

<footer className="site-footer">

  <div className="footer-container">

    {/* COMPANY DETAILS */}

    <div className="footer-column footer-company">

      <Link className="footer-logo" to="/">
        STYLEVISTA
      </Link>

      <p className="footer-tagline">
        WEAR YOUR STYLE.
      </p>

      <p className="footer-description">
        Welcome to STYLEVISTA, your destination for discovering
        fashion that reflects your personality. Explore our
        collections and find styles that make every moment special.
      </p>

    </div>

    {/* ABOUT US */}

    <div className="footer-column">

      <h3>ABOUT STYLEVISTA</h3>

      <Link to="/">Our Story</Link>
      <Link to="/">Our Mission</Link>
      <Link to="/">Our Vision</Link>
      <Link to="/">Contact Us</Link>

    </div>

    {/* SHOPPING */}

    <div className="footer-column">

      <h3>SHOPPING</h3>

      <Link to="/">New Arrivals</Link>
      <Link to="/">Trending Products</Link>
      <Link to="/">Best Sellers</Link>
      <Link to="/">Special Offers</Link>
      <Link to="/my-orders">My Orders</Link>

    </div>

    {/* CUSTOMER SUPPORT */}

    <div className="footer-column">

      <h3>CUSTOMER SUPPORT</h3>

      <Link to="/">FAQs</Link>
      <Link to="/">Shipping Policy</Link>
      <Link to="/">Return & Refund Policy</Link>
      <Link to="/">Privacy Policy</Link>
      <Link to="/">Terms & Conditions</Link>

    </div>

  </div>

  {/* CONTACT DETAILS */}

  <div className="footer-contact">

    <h3>GET IN TOUCH</h3>

    <p>
      Email: support@stylevista.com
    </p>

    <p>
      Phone: +91 9876543210
    </p>

  </div>

  {/* COPYRIGHT */}

  <div className="footer-bottom">

    <p>
      © {new Date().getFullYear()} STYLEVISTA.
      All rights reserved.
    </p>

    <p>
      Designed with care for your style.
    </p>

  </div>

</footer>


    </div>
  );
}

// --------------------------------------------------
// ORDER SUCCESS PAGE
// --------------------------------------------------

function OrderSuccess() {
  const location = useLocation();

  const orderResponse = location.state?.order;

  const order =
    orderResponse?.order || orderResponse || null;

  if (!order) {
    return (
      <div className="checkout-message">
        <Package size={45} />

        <h2>Order details unavailable</h2>

        <p>
          We couldn't find the order details on this page.
          You can return to STYLEVISTA and continue shopping.
        </p>

        <Link to="/">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">

      <div className="checkout-message">

        <CheckCircle
          size={65}
          color="#5b9b73"
        />

        <p className="checkout-eyebrow">
          STYLEVISTA ORDER CONFIRMATION
        </p>

        <h1>Thank you for your order!</h1>

        <p>
          Your order has been successfully placed.
          We appreciate you shopping with STYLEVISTA.
        </p>

        <div
          style={{
            margin: "25px 0",
            padding: "18px",
            background: "#faf6f7",
            borderRadius: "8px",
            textAlign: "left",
          }}
        >
          <p>
            <strong>Order Number:</strong>{" "}
            {order.order_number || "Being processed"}
          </p>

          <p>
            <strong>Order Status:</strong>{" "}
            {order.order_status || "Pending"}
          </p>

          <p>
            <strong>Payment Status:</strong>{" "}
            {order.payment_status || "Pending"}
          </p>

          {order.total_amount !== undefined && (
            <p>
              <strong>Order Total:</strong>{" "}
              {new Intl.NumberFormat("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2,
              }).format(Number(order.total_amount))}
            </p>
          )}
        </div>

        <Link to="/my-orders">
          Track My Order
        </Link>

        <br />

        <Link to="/">
          Continue Shopping
        </Link>

      </div>

    </div>
  );
}

// --------------------------------------------------
// MAIN APPLICATION
// --------------------------------------------------

function App() {
  return (
    <>

      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3500,
          style: {
            borderRadius: "8px",
            fontSize: "14px",
          },
        }}
      />

      <Routes>

        {/* HOMEPAGE */}

        <Route
          path="/"
          element={<HomePage />}
        />

        {/* CUSTOMER ORDERS */}

        <Route
          path="/my-orders"
          element={<MyOrders />}
        />

        {/* REGISTRATION */}

        <Route
          path="/register"
          element={<Register />}
        />

        {/* LOGIN */}

        <Route
          path="/login"
          element={<Login />}
        />

        {/* EMAIL VERIFICATION */}

        <Route
          path="/verify-email"
          element={<VerifyEmail />}
        />

        {/* PRODUCT DETAILS */}

        <Route
          path="/product/:slug"
          element={<ProductDetails />}
        />

        {/* SHOPPING CART */}

        <Route
          path="/cart"
          element={<Cart />}
        />

        {/* CHECKOUT */}

        <Route
          path="/checkout"
          element={<Checkout />}
        />

        {/* ORDER SUCCESS */}

        <Route
          path="/order-success"
          element={<OrderSuccess />}
        />

        {/* PAGE NOT FOUND */}

        <Route
          path="*"
          element={
            <div className="status-message">
              <h2>Page Not Found</h2>
              <Link to="/">Return to Home</Link>
            </div>
          }
        />

      </Routes>

      {/* GLOBAL CHATBOT */}

      <StyleVistaChatbot />

    </>
  );
}

export default App;
