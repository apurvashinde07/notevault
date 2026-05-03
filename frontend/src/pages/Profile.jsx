import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import NoteCard from "../components/NoteCard";
import "../css/Profile.css";

function Profile() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "null");

  const [myNotes,  setMyNotes]  = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [stats,    setStats]    = useState({ totalUploads: 0, totalDownloads: 0, totalViews: 0, totalLikes: 0 });

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchMyNotes();
  }, []);

  const fetchMyNotes = async () => {
    setLoading(true);
    try {
      const uid = user?._id || user?.id;
      const res  = await fetch(`http://localhost:5000/api/notes/user/${uid}`);
      const data = await res.json();
      const notes = Array.isArray(data) ? data : [];
      setMyNotes(notes);

      // Calculate stats
      const totalDownloads = notes.reduce((a, n) => a + (n.downloads || 0), 0);
      const totalViews     = notes.reduce((a, n) => a + (n.views     || 0), 0);
      const totalLikes     = notes.reduce((a, n) => a + (n.likeCount || 0), 0);
      setStats({ totalUploads: notes.length, totalDownloads, totalViews, totalLikes });
    } catch { setMyNotes([]); }
    setLoading(false);
  };

  const handleDelete = (deletedId) => {
    const updated = myNotes.filter((n) => n._id !== deletedId);
    setMyNotes(updated);
    setStats((s) => ({ ...s, totalUploads: updated.length }));
  };

  if (!user) return null;

  const initials = user.name ? user.name.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2) : "U";

  return (
    <div className="profile-page">

      {/* Profile Header Card */}
      <div className="profile-card">
        <div className="profile-avatar">{initials}</div>
        <div className="profile-info">
          <h1 className="profile-name">{user.name}</h1>
          <p className="profile-email">📧 {user.email}</p>
          <span className="profile-role">{user.role === "admin" ? "👑 Admin" : "🎓 Student"}</span>
        </div>
        <Link to="/upload" className="profile-upload-btn">+ Upload New Note</Link>
      </div>

      {/* Stats */}
      <div className="profile-stats">
        {[
          { icon: "📤", label: "Uploads",   val: stats.totalUploads   },
          { icon: "👁",  label: "Views",     val: stats.totalViews     },
          { icon: "⬇️", label: "Downloads", val: stats.totalDownloads },
          { icon: "❤️", label: "Likes",     val: stats.totalLikes     },
        ].map((s) => (
          <div key={s.label} className="ps-card">
            <span className="ps-icon">{s.icon}</span>
            <span className="ps-val">{s.val}</span>
            <span className="ps-lbl">{s.label}</span>
          </div>
        ))}
      </div>

      {/* My Notes */}
      <div className="profile-notes-section">
        <h2 className="profile-sec-title">📚 My Uploaded Notes ({myNotes.length})</h2>
        {loading ? (
          <div className="notes-grid">
            {[1,2,3].map(i => <div key={i} className="skeleton-card"></div>)}
          </div>
        ) : myNotes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-ico">📭</div>
            <h3>No notes uploaded yet</h3>
            <p>Share your knowledge — upload your first note!</p>
            <Link to="/upload" className="btn-primary" style={{ marginTop: "16px", display: "inline-flex" }}>
              Upload Notes
            </Link>
          </div>
        ) : (
          <div className="notes-grid">
            {myNotes.map((n) => (
              <NoteCard key={n._id} note={n} onDelete={handleDelete} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Profile;