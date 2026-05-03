import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/NoteCard.css";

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

const DEPTS = [
  "Computer Science","Information Technology","Data Science","AIML",
  "Mechanical Engineering","Civil Engineering","Electrical Engineering",
  "Electronics & Telecommunication","Other",
];

function Stars({ rating }) {
  return (
    <span className="stars-row">
      {[1,2,3,4,5].map((s) => (
        <span key={s} className={s <= Math.round(rating) ? "star on" : "star off"}>★</span>
      ))}
      <span className="rating-val">{rating > 0 ? rating.toFixed(1) : "—"}</span>
    </span>
  );
}

function NoteCard({ note, onDelete }) {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");

  const {
    _id, subject, description, uploadedBy, department, semester, unit,
    views=0, downloads=0, likeCount=0, averageRating=0,
    comments=[], createdAt, likes=[], userId: noteUserId,
  } = note;

  const [liked,       setLiked]      = useState(user?._id ? likes.includes(user._id) : false);
  const [localLikes,  setLocalLikes] = useState(likeCount);
  const [dlLoading,   setDlLoading]  = useState(false);
  const [delLoading,  setDelLoading] = useState(false);
  const [showConfirm, setShowConfirm]= useState(false);
  const [showEdit,    setShowEdit]   = useState(false);
  const [editForm,    setEditForm]   = useState({ subject, description: description||"", unit: unit||"", department, semester });
  const [editLoading, setEditLoading]= useState(false);
  const [editMsg,     setEditMsg]    = useState("");

  const color   = DEPT_COLORS[department] || "#4f46e5";
  const myId    = user?._id || user?.id || "";
  const isOwner = myId && noteUserId && (myId.toString() === noteUserId.toString());

  const handleLike = async (e) => {
    e.stopPropagation();
    const uid = user?._id || user?.id;
    if (!uid) return alert("Please login to like notes.");
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${_id}/like`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: uid, userName: user?.name }),
      });
      const data = await res.json();
      setLiked(data.liked); setLocalLikes(data.likeCount);
    } catch { alert("Could not like."); }
  };

  // VIEW - opens PDF in browser tab
  const handleView = async (e) => {
    e.stopPropagation();
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${_id}/download`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ downloaderName: user?.name || "Someone" }),
      });
      const data = await res.json();
      window.open(`http://localhost:5000/${data.fileUrl}`, "_blank");
    } catch { alert("Could not open. Check backend."); }
  };

  // DOWNLOAD - saves file to computer
  const handleDownload = async (e) => {
    e.stopPropagation();
    setDlLoading(true);
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${_id}/download`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ downloaderName: user?.name || "Someone" }),
      });
      const data = await res.json();
      const fileRes = await fetch(`http://localhost:5000/${data.fileUrl}`);
      const blob    = await fileRes.blob();
      const url     = window.URL.createObjectURL(blob);
      const a       = document.createElement("a");
      a.href        = url;
      a.download    = subject.replace(/\s+/g, "_") + ".pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch { alert("Download failed."); }
    setDlLoading(false);
  };

  const handleDeleteConfirm = async (e) => {
    e.stopPropagation(); setDelLoading(true);
    try {
      const uid = user?._id || user?.id;
      const res = await fetch(`http://localhost:5000/api/notes/${_id}`, {
        method: "DELETE", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: uid }),
      });
      const data = await res.json();
      if (res.ok) { if (onDelete) onDelete(_id); }
      else { alert(data.message || "Delete failed."); }
    } catch { alert("Delete failed."); }
    setDelLoading(false); setShowConfirm(false);
  };

  const handleEditSave = async (e) => {
    e.stopPropagation(); setEditLoading(true); setEditMsg("");
    try {
      const uid = user?._id || user?.id;
      const res = await fetch(`http://localhost:5000/api/notes/${_id}/edit`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editForm, userId: uid }),
      });
      const data = await res.json();
      if (res.ok) { setEditMsg("✅ Updated!"); setShowEdit(false); window.location.reload(); }
      else { setEditMsg("❌ " + (data.message || "Failed.")); }
    } catch { setEditMsg("❌ Server error."); }
    setEditLoading(false);
  };

  return (
    <div className="note-card" onClick={() => !showEdit && !showConfirm && navigate(`/notes/${_id}`)}>

      <div className="nc-header" style={{ background: color }}>
        <div className="nc-badges">
          <span className="nc-dept">{department}</span>
          <span className="nc-sem">Sem {semester}</span>
        </div>
        {isOwner && (
          <div className="nc-owner-btns" onClick={(e) => e.stopPropagation()}>
            <button className="nc-edit-icon"   onClick={() => { setShowEdit(!showEdit); setShowConfirm(false); }}>✏️</button>
            <button className="nc-delete-icon" onClick={() => { setShowConfirm(true);  setShowEdit(false);    }}>🗑️</button>
          </div>
        )}
      </div>

      {showConfirm && (
        <div className="delete-confirm" onClick={(e) => e.stopPropagation()}>
          <p>⚠️ Delete <strong>"{subject}"</strong>?</p>
          <p className="delete-confirm-sub">This cannot be undone.</p>
          <div className="delete-confirm-btns">
            <button className="dc-cancel"  onClick={(e) => { e.stopPropagation(); setShowConfirm(false); }}>Cancel</button>
            <button className="dc-confirm" onClick={handleDeleteConfirm} disabled={delLoading}>
              {delLoading ? "Deleting..." : "Yes, Delete"}
            </button>
          </div>
        </div>
      )}

      {showEdit && (
        <div className="edit-form" onClick={(e) => e.stopPropagation()}>
          <h4>✏️ Edit Note</h4>
          <input className="edit-input" placeholder="Subject" value={editForm.subject}
            onChange={(e) => setEditForm({ ...editForm, subject: e.target.value })} />
          <input className="edit-input" placeholder="Unit (optional)" value={editForm.unit}
            onChange={(e) => setEditForm({ ...editForm, unit: e.target.value })} />
          <textarea className="edit-input edit-textarea" placeholder="Description" value={editForm.description}
            onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} rows={2} />
          <div className="edit-row">
            <select className="edit-select" value={editForm.department}
              onChange={(e) => setEditForm({ ...editForm, department: e.target.value })}>
              {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select className="edit-select" value={editForm.semester}
              onChange={(e) => setEditForm({ ...editForm, semester: e.target.value })}>
              {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Sem {s}</option>)}
            </select>
          </div>
          {editMsg && <p className="edit-msg">{editMsg}</p>}
          <div className="edit-btns">
            <button className="edit-cancel" onClick={(e) => { e.stopPropagation(); setShowEdit(false); }}>Cancel</button>
            <button className="edit-save"   onClick={handleEditSave} disabled={editLoading}>
              {editLoading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      )}

      <div className="nc-body">
        <h3 className="nc-title">{subject}</h3>
        {unit && <span className="nc-unit">{unit}</span>}
        {description && <p className="nc-desc">{description}</p>}
        <p className="nc-author">
          👤 {uploadedBy} &nbsp;·&nbsp;
          {createdAt ? new Date(createdAt).toLocaleDateString("en-IN", { day:"numeric", month:"short", year:"numeric" }) : ""}
        </p>
        <div className="nc-stats">
          <span className="nc-stat">👁 {views}</span>
          <span className="nc-stat">⬇️ {downloads}</span>
          <span className="nc-stat">💬 {comments.length}</span>
        </div>
        <Stars rating={averageRating} />
      </div>

      <div className="nc-like-row">
        <button className={`nc-like ${liked ? "nc-liked" : ""}`} onClick={handleLike}>
          {liked ? "❤️" : "🤍"} {localLikes}
        </button>
      </div>

      <div className="nc-footer">
        <button className="nc-view-btn" onClick={handleView}>
          👁 View Notes
        </button>
        <button className="nc-download-btn" onClick={handleDownload} disabled={dlLoading}>
          {dlLoading ? "⏳ Saving..." : "⬇️ Download"}
        </button>
      </div>

    </div>
  );
}

export default NoteCard;