
import api from "./api";

// Create a STYLEVISTA order from the customer's cart.
export const createOrder = async (orderData) => {
  const response = await api.post("orders/", orderData);
  return response.data;
};

// Create a Razorpay payment order.
export const createRazorpayOrder = async (orderId) => {
  const response = await api.post("payments/create-order/", {
    order_id: orderId,
  });

  return response.data;
};

// Verify the payment with the Django backend.
export const verifyRazorpayPayment = async (paymentData) => {
  const response = await api.post("payments/verify/", paymentData);
  return response.data;
};
