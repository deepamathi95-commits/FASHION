
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ArrowLeft, UserPlus } from "lucide-react";
import toast from "react-hot-toast";
import { registerUser } from "../../services/authService";
import "./Auth.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    phone_number: "",
    password: "",
    password2: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (formData.password !== formData.password2) {
      toast.error("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      toast.error("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await registerUser(formData);

      toast.success(
        response.message || "Registration successful!"
      );

      navigate("/verify-email", {
  state: { email: formData.email },
});
    } catch (error) {
      const errorData = error.response?.data;

      if (errorData) {
        const firstError = Object.values(errorData)
          .flat()
          .find((message) => typeof message === "string");

        toast.error(firstError || "Registration failed.");
      } else {
        toast.error("Unable to connect to the server.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image-panel">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">
            STYLEVISTA<span>.</span>
          </Link>

          <div className="auth-image-content">
            <p className="auth-eyebrow">YOUR STYLE JOURNEY STARTS HERE</p>
            <h1>Discover Your Own Fashion Story.</h1>
            <p>
              Create your account and explore collections
              designed to express your individuality.
            </p>
          </div>

          <p className="auth-image-footer">
            WEAR YOUR STYLE. OWN YOUR MOMENT.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={17} />
          Back to shopping
        </Link>

        <div className="auth-form-container">
          <div className="auth-mobile-brand">
            STYLEVISTA<span>.</span>
          </div>

          <div className="auth-heading">
            <div className="auth-icon">
              <UserPlus size={23} />
            </div>

            <p className="auth-eyebrow">JOIN STYLEVISTA</p>
            <h2>Create Your Account</h2>
            <p>Enter your details to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="auth-field">
              <label htmlFor="full_name">Full Name</label>
              <input
                id="full_name"
                type="text"
                name="full_name"
                placeholder="Enter your full name"
                value={formData.full_name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="email">Email Address</label>
              <input
                id="email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="phone_number">
                Phone Number <span>(Optional)</span>
              </label>
              <input
                id="phone_number"
                type="tel"
                name="phone_number"
                placeholder="Enter your phone number"
                value={formData.phone_number}
                onChange={handleChange}
                autoComplete="tel"
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <div className="auth-password-wrapper">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  minLength="8"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="password2">Confirm Password</label>
              <div className="auth-password-wrapper">
                <input
                  id="password2"
                  type={showConfirmPassword ? "text" : "password"}
                  name="password2"
                  placeholder="Confirm your password"
                  value={formData.password2}
                  onChange={handleChange}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="auth-switch-text">
            Already have an account?{" "}
            <Link to="/login">Sign In</Link>
          </p>

          <p className="auth-terms">
            By creating an account, you agree to our Terms
            and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
