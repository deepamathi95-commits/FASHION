
import api from "./api";

// Get all orders belonging to the logged-in customer.
export const getMyOrders = async () => {
  const response = await api.get("orders/my-orders/");
  return response.data;
};

// Get one order with its products and tracking history.
export const getOrderDetails = async (orderId) => {
  const response = await api.get(`orders/${orderId}/`);
  return response.data;
};
