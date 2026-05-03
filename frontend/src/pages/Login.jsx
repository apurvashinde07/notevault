import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/Auth.css";

function Login() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ email:"", password:"" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({...form,[e.target.name]:e.target.value}); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.email || !form.password) return setError("Please fill all fields.");
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:5000/api/login", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user",  JSON.stringify(data.user));
        navigate("/");
      } else { setError(data.message || "Login failed."); }
    } catch { setError("Cannot reach server. Make sure backend is running."); }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-box">
        <div className="auth-left">
          <div className="auth-brand">
            <svg width="44" height="44" viewBox="0 0 28 28" fill="none">
              <rect width="28" height="28" rx="8" fill="white"/>
              <path d="M7 8h14M7 12h10M7 16h12M7 20h8" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round"/>
            </svg>
            <span>NoteVault</span>
          </div>
          <h1>Welcome Back!</h1>
          <p>Sign in to access and share academic notes with your classmates.</p>
          <div className="auth-features">
            {["📚 Access All Notes","⬇️ Download PDFs","📤 Upload Easily","📊 View Dashboard"].map(f=>(
              <div key={f} className="auth-feat"><span className="af-check">✓</span>{f}</div>
            ))}
          </div>
        </div>

        <div className="auth-right">
          <h2>Login</h2>
          <p className="auth-switch">No account? <Link to="/register" className="auth-link">Register here</Link></p>
          {error && <div className="auth-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="you@example.com" className="form-input" />
            </div>
            <div className="form-group">
              <div className="pw-label-row">
                <label>Password</label>
                {/* ✅ Forgot Password Link */}
                <Link to="/forgot-password" className="forgot-link">Forgot Password?</Link>
              </div>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="Enter your password" className="form-input" />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : null}
              {loading ? "Signing In..." : "Sign In"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default Login;