
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

import {
  ArrowLeft,
  Heart,
  ShoppingBag,
  Minus,
  Plus,
  Truck,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

import { getProductDetails } from "./services/productService";
import { addToCart } from "./services/cartService";
import { isAuthenticated } from "./services/authService";

import "./ProductDetails.css";

function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);
  const [error, setError] = useState("");

  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  useEffect(() => {
    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductDetails(slug);

        setProduct(data);
        setSelectedImage(0);
        setSelectedSize("");
        setSelectedColor("");
        setQuantity(1);
      } catch (err) {
        console.error("Unable to load product:", err);
        setError("We couldn't load this product. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    loadProduct();
  }, [slug]);

  const formatPrice = (price) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(price));

  const images = product?.images || [];
  const variants = product?.variants || [];

  const availableSizes = [
    ...new Set(
      variants
        .filter((variant) => variant.is_active !== false)
        .map((variant) => variant.size)
        .filter(Boolean)
    ),
  ];

  const availableColors = [
    ...new Map(
      variants
        .filter((variant) => variant.is_active !== false)
        .filter((variant) => variant.color)
        .map((variant) => [variant.color, variant])
    ).values(),
  ];

  const matchingVariants = variants.filter((variant) => {
    const sizeMatches =
      !selectedSize || variant.size === selectedSize;

    const colorMatches =
      !selectedColor || variant.color === selectedColor;

    return (
      variant.is_active !== false &&
      sizeMatches &&
      colorMatches
    );
  });

  const selectedVariant = matchingVariants[0];

  const variantStock = selectedVariant
    ? Number(selectedVariant.stock_quantity || 0)
    : Number(product?.stock_quantity || 0);

  const hasVariants = variants.length > 0;
  const needsSize = availableSizes.length > 0;
  const needsColor = availableColors.length > 0;

  const selectionComplete =
    (!needsSize || Boolean(selectedSize)) &&
    (!needsColor || Boolean(selectedColor));

  const stockAvailable =
    hasVariants && selectionComplete
      ? Boolean(selectedVariant) && variantStock > 0
      : !hasVariants && Number(product?.stock_quantity) > 0;

  const maxQuantity = Math.max(1, variantStock);

  // ADD PRODUCT TO BACKEND CART
  const handleAddToCart = async () => {
    if (!product) return;

    if (!isAuthenticated()) {
      toast.error("Please sign in before adding products to your cart.");
      navigate("/login");
      return;
    }

    if (hasVariants && !selectionComplete) {
      toast.error("Please select the available size and colour.");
      return;
    }

    if (!stockAvailable) {
      toast.error("This product or selected variant is out of stock.");
      return;
    }

    if (quantity > variantStock) {
      toast.error(`Only ${variantStock} item(s) are available.`);
      return;
    }

    try {
      setAddingToCart(true);

      const response = await addToCart(
        product.id,
        quantity,
        selectedVariant?.id || null
      );

      toast.success(response.message || "Product added to your cart!");
      window.dispatchEvent(new Event("cartUpdated"));

    } catch (err) {
      console.error("Add to cart error:", err);

      const errorMessage =
        err.response?.data?.error ||
        err.response?.data?.detail ||
        "Unable to add this product to your cart.";

      if (err.response?.status === 401) {
        toast.error("Your session has expired. Please sign in again.");
        navigate("/login");
      } else {
        toast.error(errorMessage);
      }
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) {
    return (
      <div className="product-detail-status">
        <RefreshCw className="loading-icon" size={30} />
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-status">
        <AlertCircle size={32} />
        <h2>Product unavailable</h2>
        <p>{error || "This product could not be found."}</p>
        <button onClick={() => navigate("/")}>
          Back to Home
        </button>
      </div>
    );
  }

  const mainImage = images[selectedImage]?.image;

  const hasSale =
    product.sale_price &&
    Number(product.sale_price) < Number(product.price);

  const discount = hasSale
    ? Math.round(
        ((Number(product.price) - Number(product.sale_price)) /
          Number(product.price)) *
          100
      )
    : 0;

  return (
    <div className="product-details-page">

      <div className="detail-topbar">
        <button
          className="back-button"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={18} />
          Continue Shopping
        </button>

        <span className="detail-brand">STYLEVISTA</span>

        <button
          className="detail-cart-button"
          aria-label="Shopping bag"
          onClick={() => navigate("/cart")}
        >
          <ShoppingBag size={20} />
        </button>
      </div>

      <div className="detail-breadcrumb">
        <span onClick={() => navigate("/")}>Home</span>
        <span>/</span>
        <span>{product.category?.name || "Collection"}</span>
        <span>/</span>
        <strong>{product.name}</strong>
      </div>

      <main className="product-detail-container">

        <section className="detail-gallery">

          <div className="detail-main-image">
            {mainImage ? (
              <img
                src={mainImage}
                alt={images[selectedImage]?.alt_text || product.name}
              />
            ) : (
              <div className="detail-image-placeholder">
                <ShoppingBag size={55} />
                <p>Product image coming soon</p>
              </div>
            )}

            {hasSale && (
              <span className="detail-sale-badge">
                {discount}% OFF
              </span>
            )}

            <button
              className={`detail-wishlist ${wishlisted ? "active" : ""}`}
              onClick={() => setWishlisted(!wishlisted)}
              aria-label="Toggle wishlist"
            >
              <Heart
                size={22}
                fill={wishlisted ? "currentColor" : "none"}
              />
            </button>
          </div>

          {images.length > 1 && (
            <div className="detail-thumbnails">
              {images.map((image, index) => (
                <button
                  key={image.id}
                  className={selectedImage === index ? "active" : ""}
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img
                    src={image.image}
                    alt={image.alt_text || product.name}
                  />
                </button>
              ))}
            </div>
          )}

        </section>

        <section className="detail-information">

          <p className="detail-category">
            {product.category?.name || "STYLEVISTA COLLECTION"}
          </p>

          <h1>{product.name}</h1>

          <p className="detail-sku">
            Product Code: {product.sku}
          </p>

          <div className="detail-prices">
            {hasSale ? (
              <>
                <span className="detail-current-price">
                  {formatPrice(product.sale_price)}
                </span>

                <span className="detail-original-price">
                  {formatPrice(product.price)}
                </span>

                <span className="detail-discount">
                  Save {discount}%
                </span>
              </>
            ) : (
              <span className="detail-current-price">
                {formatPrice(product.price)}
              </span>
            )}
          </div>

          <div className="detail-divider" />

          <div className="detail-description">
            <h3>Product Description</h3>
            <p>{product.description || "No description available."}</p>
          </div>

          {needsSize && (
            <div className="variant-section">
              <div className="variant-heading">
                <h3>Select Size</h3>
                <span>{selectedSize || "Choose a size"}</span>
              </div>

              <div className="size-options">
                {availableSizes.map((size) => {
                  const sizeInStock = variants.some(
                    (variant) =>
                      variant.size === size &&
                      variant.is_active !== false &&
                      Number(variant.stock_quantity) > 0
                  );

                  return (
                    <button
                      key={size}
                      disabled={!sizeInStock}
                      className={selectedSize === size ? "selected" : ""}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {needsColor && (
            <div className="variant-section">
              <div className="variant-heading">
                <h3>Select Colour</h3>
                <span>{selectedColor || "Choose a colour"}</span>
              </div>

              <div className="color-options">
                {availableColors.map((variant) => {
                  const colorAvailable = variants.some(
                    (item) =>
                      item.color === variant.color &&
                      item.is_active !== false &&
                      Number(item.stock_quantity) > 0
                  );

                  return (
                    <button
                      key={variant.color}
                      disabled={!colorAvailable}
                      className={selectedColor === variant.color ? "selected" : ""}
                      onClick={() => setSelectedColor(variant.color)}
                      title={variant.color}
                    >
                      <span
                        className="color-swatch"
                        style={{
                          backgroundColor: variant.color_hex || "#cccccc",
                        }}
                      />
                      {variant.color}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="detail-stock">
            <span className={stockAvailable ? "in-stock" : "out-of-stock"}>
              {stockAvailable
                ? "In Stock"
                : hasVariants && !selectionComplete
                  ? "Select options to check availability"
                  : "Out of Stock"}
            </span>
          </div>

          <div className="quantity-section">
            <h3>Quantity</h3>

            <div className="quantity-control">
              <button
                onClick={() =>
                  setQuantity((current) => Math.max(1, current - 1))
                }
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
              >
                <Minus size={16} />
              </button>

              <span>{quantity}</span>

              <button
                onClick={() =>
                  setQuantity((current) =>
                    Math.min(maxQuantity, current + 1)
                  )
                }
                disabled={!stockAvailable || quantity >= maxQuantity}
                aria-label="Increase quantity"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          <button
            className="detail-add-cart"
            onClick={handleAddToCart}
            disabled={!stockAvailable || addingToCart}
          >
            <ShoppingBag size={19} />
            {addingToCart
              ? "ADDING..."
              : stockAvailable
                ? "ADD TO CART"
                : "UNAVAILABLE"}
          </button>

          <div className="detail-service-info">
            <div>
              <Truck size={21} />
              <span>Delivery information available at checkout</span>
            </div>

            <div>
              <RefreshCw size={20} />
              <span>Return policy subject to store terms</span>
            </div>
          </div>

          <p className="detail-stock-count">
            {product.stock_quantity} units in total product stock
          </p>

        </section>

      </main>

      <footer className="detail-footer">
        <strong>STYLEVISTA</strong>
        <p>Wear Your Style.</p>
      </footer>

    </div>
  );
}

export default ProductDetails;
