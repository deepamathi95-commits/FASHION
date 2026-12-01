
import api from "./api";

// Customer registration
export const registerUser = async (userData) => {
  const response = await api.post("accounts/register/", userData);
  return response.data;
};

// Customer login
export const loginUser = async (credentials) => {
  const response = await api.post("accounts/login/", credentials);

  const { access, refresh } = response.data.tokens;

  sessionStorage.setItem("access_token", access);
  sessionStorage.setItem("refresh_token", refresh);
  sessionStorage.setItem(
    "user",
    JSON.stringify(response.data.user)
  );

  return response.data;
};

// Get logged-in customer's profile
export const getUserProfile = async () => {
  const response = await api.get("accounts/profile/");
  return response.data;
};

// Customer logout
export const logoutUser = () => {
  sessionStorage.removeItem("access_token");
  sessionStorage.removeItem("refresh_token");
  sessionStorage.removeItem("user");
};

// Check login status
export const isAuthenticated = () => {
  return Boolean(sessionStorage.getItem("access_token"));
};

// Get stored customer details
export const getStoredUser = () => {
  const user = sessionStorage.getItem("user");
  return user ? JSON.parse(user) : null;
};

// Verify customer email using OTP
export const verifyEmailOTP = async (email, otp) => {
  const response = await api.post("accounts/verify-email/", {
    email,
    otp,
  });

  return response.data;
};

// Resend email verification OTP
export const resendEmailOTP = async (email) => {
  const response = await api.post("accounts/resend-otp/", {
    email,
  });

  return response.data;
};

