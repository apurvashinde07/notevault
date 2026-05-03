import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/ForgotPassword.css";

function ForgotPassword() {
  const navigate = useNavigate();

  // Step 1 = enter email, Step 2 = enter OTP + new password
  const [step,        setStep]       = useState(1);
  const [email,       setEmail]      = useState("");
  const [otp,         setOtp]        = useState("");
  const [otpCode,     setOtpCode]    = useState(""); // the code shown to user
  const [newPassword, setNewPassword]= useState("");
  const [confirm,     setConfirm]    = useState("");
  const [loading,     setLoading]    = useState(false);
  const [error,       setError]      = useState("");
  const [success,     setSuccess]    = useState("");

  // Step 1 — Request OTP
  const handleRequestOTP = async (e) => {
    e.preventDefault();
    if (!email) return setError("Please enter your email.");
    setLoading(true); setError("");
    try {
      const res  = await fetch("http://localhost:5000/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (res.ok) {
        setOtpCode(data.otp); // show OTP on screen
        setStep(2);
      } else {
        setError(data.message || "Something went wrong.");
      }
    } catch {
      setError("Cannot reach server. Make sure backend is running.");
    }
    setLoading(false);
  };

  // Step 2 — Reset Password
  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!otp)         return setError("Please enter the 6-digit code.");
    if (!newPassword) return setError("Please enter a new password.");
    if (newPassword.length < 6) return setError("Password must be at least 6 characters.");
    if (newPassword !== confirm) return setError("Passwords do not match.");

    setLoading(true); setError("");
    try {
      const res  = await fetch("http://localhost:5000/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        setSuccess("✅ Password reset successful!");
        setTimeout(() => navigate("/login"), 2500);
      } else {
        setError(data.message || "Reset failed.");
      }
    } catch {
      setError("Cannot reach server. Make sure backend is running.");
    }
    setLoading(false);
  };

  return (
    <div className="fp-page">
      <div className="fp-box">

        {/* Left Side */}
        <div className="fp-left">
          <div className="fp-brand">
            <svg width="44" height="44" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="white"/>
              <path d="M7 8h14M7 12h10M7 16h12M7 20h8" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span>NoteVault</span>
          </div>
          <h1>Reset Your Password</h1>
          <p>Don't worry! It happens. Enter your email and we'll give you a reset code.</p>
          <div className="fp-steps">
            <div className={`fp-step ${step >= 1 ? "fp-step-done" : ""}`}>
              <span className="fp-step-num">1</span>
              <span>Enter your email</span>
            </div>
            <div className="fp-step-line"></div>
            <div className={`fp-step ${step >= 2 ? "fp-step-done" : ""}`}>
              <span className="fp-step-num">2</span>
              <span>Enter reset code</span>
            </div>
            <div className="fp-step-line"></div>
            <div className={`fp-step ${success ? "fp-step-done" : ""}`}>
              <span className="fp-step-num">3</span>
              <span>Set new password</span>
            </div>
          </div>
        </div>

        {/* Right Side */}
        <div className="fp-right">

          {success ? (
            // Success State
            <div className="fp-success-box">
              <div className="fp-success-ico">✅</div>
              <h2>Password Reset!</h2>
              <p>Your password has been changed successfully.</p>
              <p className="fp-redirect">Redirecting to login page...</p>
            </div>
          ) : step === 1 ? (
            // Step 1 — Enter Email
            <>
              <h2>Forgot Password?</h2>
              <p className="fp-sub">Enter your registered email address below.</p>
              {error && <div className="fp-error">⚠️ {error}</div>}
              <form onSubmit={handleRequestOTP} className="fp-form">
                <div className="form-group">
                  <label>Email Address</label>
                  <input type="email" value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    placeholder="you@example.com" className="form-input" />
                </div>
                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? <><span className="btn-spinner"></span> Sending...</> : "Send Reset Code"}
                </button>
                <p className="fp-back">
                  Remember password? <Link to="/login" className="fp-link">Login here</Link>
                </p>
              </form>
            </>
          ) : (
            // Step 2 — Enter OTP + New Password
            <>
              <h2>Enter Reset Code</h2>
              <p className="fp-sub">A 6-digit code has been generated for <strong>{email}</strong></p>

              {/* Show OTP to user (college project — no email service) */}
              <div className="fp-otp-display">
                <p className="fp-otp-label">🔐 Your Reset Code:</p>
                <p className="fp-otp-code">{otpCode}</p>
                <p className="fp-otp-note">⏱ Valid for 15 minutes</p>
              </div>

              {error && <div className="fp-error">⚠️ {error}</div>}

              <form onSubmit={handleResetPassword} className="fp-form">
                <div className="form-group">
                  <label>6-Digit Reset Code</label>
                  <input type="text" value={otp} maxLength={6}
                    onChange={(e) => { setOtp(e.target.value); setError(""); }}
                    placeholder="Enter 6-digit code" className="form-input fp-otp-input" />
                </div>
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" value={newPassword}
                    onChange={(e) => { setNewPassword(e.target.value); setError(""); }}
                    placeholder="Min 6 characters" className="form-input" />
                </div>
                <div className="form-group">
                  <label>Confirm New Password</label>
                  <input type="password" value={confirm}
                    onChange={(e) => { setConfirm(e.target.value); setError(""); }}
                    placeholder="Re-enter new password" className="form-input" />
                </div>
                <button type="submit" className="fp-btn" disabled={loading}>
                  {loading ? <><span className="btn-spinner"></span> Resetting...</> : "Reset Password"}
                </button>
                <button type="button" className="fp-resend" onClick={() => { setStep(1); setOtp(""); setError(""); }}>
                  ← Request new code
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;