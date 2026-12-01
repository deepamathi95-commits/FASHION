
import api from "./api";

// Normalize different Django REST Framework response formats.
const extractProducts = (data) => {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  if (Array.isArray(data?.products)) {
    return data.products;
  }

  if (Array.isArray(data?.data)) {
    return data.data;
  }

  console.error("Unexpected products API response:", data);

  return [];
};

// Get all active products.
export const getProducts = async () => {
  const response = await api.get("products/");
  return extractProducts(response.data);
};

// Get featured products.
export const getFeaturedProducts = async () => {
  const response = await api.get("products/featured/");
  return extractProducts(response.data);
};

// Get one product using its slug.
export const getProductDetails = async (slug) => {
  const response = await api.get(`products/${slug}/`);
  return response.data;
};
