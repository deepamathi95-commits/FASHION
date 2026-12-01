import { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ShieldCheck, Mail, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";

import {
  verifyEmailOTP,
  resendEmailOTP,
} from "../../services/authService";

import "./Auth.css";

function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();

  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const handleVerify = async (event) => {
    event.preventDefault();

    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      toast.error("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);
      const response = await verifyEmailOTP(email.trim(), otp);
      toast.success(response.message || "Email verified successfully!");
      navigate("/login");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "OTP verification failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }

    try {
      setResending(true);
      const response = await resendEmailOTP(email.trim());
      toast.success(
        response.message || "A new OTP has been sent to your email."
      );
      setOtp("");
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Unable to resend OTP."
      );
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-image-panel">
        <div className="auth-image-content">
          <span>STYLEVISTA</span>
          <h1>Almost there!</h1>
          <p>
            Verify your email and get ready to explore your favourite fashion
            styles.
          </p>
        </div>
      </div>

      <div className="auth-form-panel">
        <div className="auth-form-container">
          <Link to="/" className="auth-brand">
            STYLEVISTA
          </Link>

          <div className="auth-icon">
            <ShieldCheck size={30} />
          </div>

          <h2>Verify Your Email</h2>
          <p className="auth-description">
            Enter the 6-digit verification code sent to your email address.
          </p>

          <form onSubmit={handleVerify}>
            <div className="auth-field">
              <label htmlFor="verification-email">Email Address</label>
              <div className="auth-input-wrapper">
                <Mail size={18} />
                <input
                  id="verification-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  required
                />
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="verification-otp">6-Digit OTP</label>
              <input
                id="verification-otp"
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(event) =>
                  setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))
                }
                maxLength={6}
                inputMode="numeric"
                autoComplete="one-time-code"
                required
              />
            </div>

            <button
              type="submit"
              className="auth-submit-button"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify Email"}
            </button>
          </form>

          <button
            type="button"
            className="auth-link-button"
            onClick={handleResend}
            disabled={resending}
          >
            <RefreshCw size={15} />
            {resending ? "Sending..." : "Resend OTP"}
          </button>

          <p className="auth-bottom-text">
            Already verified? <Link to="/login">Sign In</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default VerifyEmail;
