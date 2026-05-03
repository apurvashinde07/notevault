import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../css/NoteRequests.css";

const DEPTS = [
  "Computer Science", "Information Technology", "Data Science", "AIML",
  "Mechanical Engineering", "Civil Engineering", "Electrical Engineering",
  "Electronics & Telecommunication", "Other",
];

const DEPT_COLORS = {
  "Computer Science":               "#4f46e5",
  "Information Technology":         "#0891b2",
  "Data Science":                   "#7c3aed",
  "AIML":                           "#db2777",
  "Mechanical Engineering":         "#d97706",
  "Civil Engineering":              "#059669",
  "Electrical Engineering":         "#dc2626",
  "Electronics & Telecommunication":"#0891b2",
  "Other":                          "#6b7280",
};

function NoteRequests() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "null");

  const [requests,   setRequests]   = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [showForm,   setShowForm]   = useState(false);
  const [expandedId, setExpandedId] = useState(null);
  const [filterDept, setFilterDept] = useState("All");
  const [form,       setForm]       = useState({
    subject: "", department: "", semester: "", description: "",
    requestedBy: user?.name || "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [msg,        setMsg]        = useState({ type: "", text: "" });

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res  = await fetch("http://localhost:5000/api/requests");
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : []);
    } catch { setRequests([]); }
    setLoading(false);
  };

  useEffect(() => { fetchRequests(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    if (!form.subject || !form.department || !form.semester)
      return setMsg({ type: "error", text: "Department, semester and subject are required." });

    setSubmitting(true); setMsg({ type: "", text: "" });
    try {
      const res  = await fetch("http://localhost:5000/api/requests", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, userId: user?._id || user?.id || null }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg({ type: "success", text: "✅ Request posted! Other students can see it now." });
        setForm({ subject: "", department: "", semester: "", description: "", requestedBy: user?.name || "" });
        setShowForm(false);
        fetchRequests();
      } else {
        setMsg({ type: "error", text: data.message });
      }
    } catch {
      setMsg({ type: "error", text: "Cannot reach server. Make sure backend is running." });
    }
    setSubmitting(false);
  };

  const handleFulfill = async (id) => {
    if (!user) return navigate("/login");
    try {
      await fetch(`http://localhost:5000/api/requests/${id}/fulfill`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fulfilledBy: user?.name || "Anonymous" }),
      });
      fetchRequests();
    } catch { alert("Error. Try again."); }
  };

  const filtered = filterDept === "All"
    ? requests
    : requests.filter((r) => r.department === filterDept);

  const toggleExpand = (id) => setExpandedId((prev) => (prev === id ? null : id));

  return (
    <div className="req-page">

      {/* Header */}
      <div className="req-header">
        <div>
          <h1>📬 Note Requests</h1>
          <p>Students requesting notes — help them by uploading!</p>
        </div>
        {user ? (
          <button className="btn-post" onClick={() => setShowForm(!showForm)}>
            {showForm ? "✕ Cancel" : "+ Post Request"}
          </button>
        ) : (
          <button className="btn-post-login" onClick={() => navigate("/login")}>
            🔒 Login to Post
          </button>
        )}
      </div>

      {/* Alert */}
      {msg.text && (
        <div className={`req-alert ${msg.type}`}>{msg.text}</div>
      )}

      {/* Post Form */}
      {showForm && user && (
        <div className="req-form-card">
          <h3>📝 What notes do you need?</h3>
          <form onSubmit={handleSubmit} className="req-form">
            <div className="form-row">
              <div className="form-group">
                <label>Department <span className="req-star">*</span></label>
                <select name="department" value={form.department} onChange={handleChange} className="form-input">
                  <option value="">— Select Department —</option>
                  {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Semester <span className="req-star">*</span></label>
                <select name="semester" value={form.semester} onChange={handleChange} className="form-input">
                  <option value="">— Select Semester —</option>
                  {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
            </div>

            <div className="form-group">
              <label>Subject / Topic <span className="req-star">*</span></label>
              <input type="text" name="subject" value={form.subject} onChange={handleChange}
                placeholder="e.g., Machine Learning Unit 4 Notes" className="form-input" />
            </div>

            <div className="form-group">
              <label>Your Name</label>
              <input type="text" name="requestedBy" value={form.requestedBy} onChange={handleChange}
                placeholder="Your name" className="form-input" />
            </div>

            <div className="form-group">
              <label>Description
                <span className="hint-text"> — tell others exactly what you need</span>
              </label>
              <textarea name="description" value={form.description} onChange={handleChange}
                rows={4} maxLength={500}
                placeholder="Example: I need notes for ML Unit 4 covering Neural Networks and Backpropagation. Handwritten or PDF both fine."
                className="form-input" />
              <span className="char-count">{form.description.length} / 500</span>
            </div>

            <button type="submit" className="req-submit-btn" disabled={submitting}>
              {submitting ? "Posting..." : "📬 Post Request"}
            </button>
          </form>
        </div>
      )}

      {/* Stats + Filter */}
      <div className="req-stats-bar">
        <span className="req-total">
          📋 {filtered.length} open request{filtered.length !== 1 ? "s" : ""}
        </span>
        <select value={filterDept} onChange={(e) => setFilterDept(e.target.value)} className="req-filter-select">
          <option value="All">All Departments</option>
          {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
        </select>
      </div>

      {/* Request Cards */}
      <div className="req-list">
        {loading ? (
          <div className="req-loading">
            <div className="req-spin"></div>
            <p>Loading requests...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-ico">📭</div>
            <h3>No open requests</h3>
            <p>{filterDept !== "All" ? "No requests for this department." : "Be the first to post!"}</p>
          </div>
        ) : (
          filtered.map((r) => {
            const color      = DEPT_COLORS[r.department] || "#6b7280";
            const isExpanded = expandedId === r._id;
            return (
              <div key={r._id} className={`req-card ${isExpanded ? "req-card-expanded" : ""}`}
                style={{ borderLeftColor: color }}>

                {/* Always visible top section */}
                <div className="rc-top" onClick={() => toggleExpand(r._id)}>
                  <div className="rc-top-left">
                    <div className="rc-badges">
                      <span className="rc-dept-badge" style={{ background: color + "18", color }}>
                        {r.department}
                      </span>
                      <span className="rc-sem-badge">Sem {r.semester}</span>
                    </div>
                    <h3 className="rc-subject">{r.subject}</h3>
                    <div className="rc-meta">
                      <span>👤 {r.requestedBy}</span>
                      <span>📅 {new Date(r.createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" })}</span>
                    </div>
                    {/* Show short preview of description when collapsed */}
                    {!isExpanded && r.description && (
                      <p className="rc-desc-preview">📄 {r.description.slice(0, 80)}{r.description.length > 80 ? "..." : ""}</p>
                    )}
                  </div>
                  <div className="rc-top-right">
                    <span className="rc-expand-btn">{isExpanded ? "▲ Hide" : "▼ View Details"}</span>
                  </div>
                </div>

                {/* Expanded: full description + fulfill button */}
                {isExpanded && (
                  <div className="rc-expanded-body">
                    <div className="rc-desc-section">
                      <h4>📄 Full Description</h4>
                      {r.description ? (
                        <p className="rc-full-desc">{r.description}</p>
                      ) : (
                        <p className="rc-no-desc">No additional description provided.</p>
                      )}
                    </div>

                    <div className="rc-actions">
                      {user ? (
                        <>
                          <p className="rc-help-text">
                            💡 If you have these notes, upload them on the <strong>Upload</strong> page, then mark this as fulfilled!
                          </p>
                          <button className="rc-fulfill-btn" onClick={() => handleFulfill(r._id)}>
                            ✅ I uploaded the notes — Mark as Fulfilled
                          </button>
                        </>
                      ) : (
                        <button className="rc-login-btn" onClick={() => navigate("/login")}>
                          🔒 Login to help fulfill this request
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

export default NoteRequests;