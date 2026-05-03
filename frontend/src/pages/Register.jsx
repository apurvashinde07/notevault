import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../css/Auth.css";

function Register() {
  const navigate = useNavigate();
  const [form,    setForm]    = useState({ name:"", email:"", password:"", confirm:"" });
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => { setForm({...form,[e.target.name]:e.target.value}); setError(""); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return setError("All fields are required.");
    if (form.password !== form.confirm)               return setError("Passwords do not match.");
    if (form.password.length < 6)                     return setError("Password must be at least 6 characters.");
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:5000/api/register", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ name:form.name, email:form.email, password:form.password }),
      });
      const data = await res.json();
      if (res.ok) { alert("Registered! Please login."); navigate("/login"); }
      else { setError(data.message || "Registration failed."); }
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
          <h1>Join NoteVault Today</h1>
          <p>Create a free account and start sharing quality academic notes with your classmates.</p>
          <div className="auth-features">
            {["📚 Browse 500+ Notes","🔒 Secure Account","🆓 Completely Free","⭐ Rate & Comment"].map(f=>(
              <div key={f} className="auth-feat"><span className="af-check">✓</span>{f}</div>
            ))}
          </div>
        </div>

        <div className="auth-right">
          <h2>Create Account</h2>
          <p className="auth-switch">Have account? <Link to="/login" className="auth-link">Login here</Link></p>
          {error && <div className="auth-error">⚠️ {error}</div>}
          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-group">
              <label>Full Name</label>
              <input type="text" name="name" value={form.name} onChange={handleChange}
                placeholder="Your full name" className="form-input" />
            </div>
            <div className="form-group">
              <label>Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="you@example.com" className="form-input" />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange}
                placeholder="Min 6 characters" className="form-input" />
            </div>
            <div className="form-group">
              <label>Confirm Password</label>
              <input type="password" name="confirm" value={form.confirm} onChange={handleChange}
                placeholder="Re-enter password" className="form-input" />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? <span className="btn-spinner"></span> : null}
              {loading ? "Creating..." : "Create Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
export default Register;
