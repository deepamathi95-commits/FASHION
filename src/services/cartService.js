
import api from "./api";

// Fetch the logged-in user's cart
export const getCart = async () => {
  const response = await api.get("cart/");
  return response.data;
};

// Add a product to the cart
export const addToCart = async (productId, quantity = 1, variantId = null) => {
  const payload = {
    product_id: productId,
    quantity,
  };

  if (variantId) {
    payload.variant_id = variantId;
  }

  const response = await api.post("cart/", payload);
  return response.data;
};

// Update cart item quantity
export const updateCartItem = async (itemId, quantity) => {
  const response = await api.patch(`cart/items/${itemId}/`, {
    quantity,
  });

  return response.data;
};

// Remove an item from the cart
export const removeCartItem = async (itemId) => {
  const response = await api.delete(`cart/items/${itemId}/`);
  return response.data;
};
