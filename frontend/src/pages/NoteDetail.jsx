import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import "../css/NoteDetail.css";

function StarPicker({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="star-picker">
      {[1,2,3,4,5].map((s) => (
        <span key={s}
          className={`sp-star ${s <= (hover || value) ? "sp-on" : ""}`}
          onMouseEnter={() => setHover(s)}
          onMouseLeave={() => setHover(0)}
          onClick={() => onChange(s)}>★</span>
      ))}
    </div>
  );
}

function NoteDetail() {
  const { id }   = useParams();
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "{}");

  const [note,      setNote]      = useState(null);
  const [loading,   setLoading]   = useState(true);
  const [comment,   setComment]   = useState("");
  const [myRating,  setMyRating]  = useState(0);
  const [rMsg,      setRMsg]      = useState("");
  const [cMsg,      setCMsg]      = useState("");
  const [cLoading,  setCLoading]  = useState(false);

  useEffect(() => {
    fetch(`http://localhost:5000/api/notes/${id}`)
      .then((r) => r.json())
      .then((d) => { setNote(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const handleDownload = async () => {
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${id}/download`, { method: "POST" });
      const data = await res.json();
      window.open(`http://localhost:5000/${data.fileUrl}`, "_blank");
      setNote((n) => ({ ...n, downloads: data.downloads }));
    } catch { alert("Download failed."); }
  };

  const handleRate = async () => {
    if (!myRating) return setRMsg("⚠️ Please select stars first.");
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${id}/rate`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id || null, stars: myRating }),
      });
      const data = await res.json();
      setRMsg(`✅ Saved! Average rating: ${data.averageRating}★`);
      setNote((n) => ({ ...n, averageRating: data.averageRating }));
    } catch { setRMsg("❌ Error saving rating."); }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return setCMsg("⚠️ Please write something.");
    setCLoading(true);
    try {
      const res  = await fetch(`http://localhost:5000/api/notes/${id}/comment`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user?.id || null, userName: user?.name || "Anonymous", text: comment.trim() }),
      });
      const data = await res.json();
      setNote((n) => ({ ...n, comments: data.comments }));
      setComment(""); setCMsg("✅ Comment posted!");
    } catch { setCMsg("❌ Error posting comment."); }
    setCLoading(false);
  };

  if (loading) return <div className="nd-loading"><div className="nd-spin"></div></div>;
  if (!note)   return <div className="nd-error"><h3>Note not found.</h3><button onClick={() => navigate("/notes")}>← Go Back</button></div>;

  return (
    <div className="nd-page">
      <button className="nd-back" onClick={() => navigate("/notes")}>← Back to Notes</button>

      {/* Info Card */}
      <div className="nd-info-card">
        <div className="nd-badges">
          <span className="nd-dept">{note.department}</span>
          <span className="nd-sem">Semester {note.semester}</span>
          {note.unit && <span className="nd-unit">{note.unit}</span>}
        </div>
        <h1 className="nd-title">{note.subject}</h1>
        {note.description && <p className="nd-desc">{note.description}</p>}
        <p className="nd-meta">👤 {note.uploadedBy} &nbsp;·&nbsp; 📅 {new Date(note.createdAt).toLocaleDateString("en-IN")}</p>

        <div className="nd-stats">
          {[["👁",note.views,"Views"],["⬇️",note.downloads,"Downloads"],["❤️",note.likeCount,"Likes"],["⭐",note.averageRating > 0 ? note.averageRating+"★" : "—","Rating"]].map(([ic,val,lbl]) => (
            <div key={lbl} className="nd-stat">
              <span className="nd-stat-icon">{ic}</span>
              <span className="nd-stat-val">{val}</span>
              <span className="nd-stat-lbl">{lbl}</span>
            </div>
          ))}
        </div>

        <button className="nd-dl-btn" onClick={handleDownload}>⬇️ Download PDF</button>
      </div>

      {/* Rating */}
      <div className="nd-section">
        <h2>⭐ Rate This Note</h2>
        <StarPicker value={myRating} onChange={setMyRating} />
        <button className="nd-rate-btn" onClick={handleRate}>Submit Rating</button>
        {rMsg && <p className="nd-msg">{rMsg}</p>}
      </div>

      {/* Comments */}
      <div className="nd-section">
        <h2>💬 Comments ({note.comments?.length || 0})</h2>
        <form onSubmit={handleComment} className="nd-comment-form">
          <textarea value={comment} onChange={(e) => setComment(e.target.value)}
            placeholder="Write your opinion about these notes..." rows={3}
            className="nd-comment-input" />
          <button type="submit" className="nd-comment-btn" disabled={cLoading}>
            {cLoading ? "Posting..." : "Post Comment"}
          </button>
          {cMsg && <p className="nd-msg">{cMsg}</p>}
        </form>

        <div className="nd-comments-list">
          {(note.comments || []).length === 0 ? (
            <p className="nd-no-comments">No comments yet. Be the first!</p>
          ) : (
            [...note.comments].reverse().map((c) => (
              <div key={c._id} className="nd-comment">
                <div className="nd-comment-head">
                  <span className="nd-comment-author">👤 {c.userName}</span>
                  <span className="nd-comment-date">{new Date(c.createdAt).toLocaleDateString("en-IN")}</span>
                </div>
                <p className="nd-comment-text">{c.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
export default NoteDetail;
