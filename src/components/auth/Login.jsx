
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  ArrowLeft,
  LogIn,
  Sparkles,
} from "lucide-react";
import toast from "react-hot-toast";
import { loginUser } from "../../services/authService";
import "./Auth.css";

function Login() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      await loginUser(formData);
      toast.success("Welcome back!");
      navigate("/");
    } catch (error) {
      const data = error.response?.data;

      const message =
        typeof data === "string"
          ? data
          : data?.detail ||
            data?.non_field_errors?.[0] ||
            data?.email?.[0] ||
            data?.password?.[0] ||
            "Login failed. Please check your details.";

      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* LEFT IMAGE PANEL */}

      <div className="auth-image-panel">
        <div className="auth-image-overlay">
          <Link to="/" className="auth-brand">
            STYLE<span>VISTA</span>
          </Link>

          <div className="auth-image-content">
            <span className="auth-eyebrow">
              THE STYLE EXPERIENCE
            </span>

            <h1>
              Fashion is
              <br />
              an expression
              <br />
              of you.
            </h1>

            <p>
              Discover your individuality with collections
              designed to make every moment unforgettable.
            </p>
          </div>

          <div className="auth-image-footer">
            WEAR YOUR STYLE. OWN YOUR MOMENT.
          </div>
        </div>
      </div>

      {/* RIGHT LOGIN PANEL */}

      <div className="auth-form-panel">
        <Link to="/" className="auth-back-link">
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="auth-form-container">
          <Link to="/" className="auth-mobile-brand">
            STYLE<span>VISTA</span>
          </Link>

          <div className="auth-icon">
            <Sparkles size={24} />
          </div>

          <div className="auth-heading">
            <h2>Welcome Back!</h2>

            <p className="auth-subtitle">
              Sign in to continue your StyleVista journey.
            </p>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            {/* EMAIL */}

            <div className="auth-field">
              <label htmlFor="login-email">
                Email Address
              </label>

              <input
                id="login-email"
                type="email"
                name="email"
                placeholder="Enter your email address"
                value={formData.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}

            <div className="auth-field">
              <label htmlFor="login-password">
                Password
              </label>

              <div className="auth-password-wrapper">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="auth-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {/* FORGOT PASSWORD */}

            <div className="auth-forgot-password">
              <Link to="/forgot-password">
                Forgot Password?
              </Link>
            </div>

            {/* SIGN IN */}

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? (
                "Signing In..."
              ) : (
                <>
                  Sign In
                  <LogIn size={18} />
                </>
              )}
            </button>
          </form>

          {/* REGISTER LINK */}

          <p className="auth-switch-text">
            Don't have an account?{" "}
            <Link to="/register">
              Create Account
            </Link>
          </p>

          <div className="auth-bottom-text">
            Your style journey starts here.
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
