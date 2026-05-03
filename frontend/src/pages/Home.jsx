import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import NoteCard from "../components/NoteCard";
import "../css/Home.css";

function Home() {
  const [notes,   setNotes]   = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/notes?sort=newest")
      .then((r) => r.json())
      .then((d) => { setNotes(Array.isArray(d) ? d.slice(0, 3) : []); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="home-page">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <span className="hero-badge">📚 Online Notes Sharing Platform</span>
          <h1 className="hero-title">Share Knowledge,<br /><span className="hero-hl">Excel Together</span></h1>
          <p className="hero-desc">NoteVault is your college's go-to platform to upload, discover and download high-quality academic notes — sorted by department and semester.</p>
          <div className="hero-btns">
            <Link to="/notes"  className="btn-primary">Browse Notes</Link>
            <Link to="/upload" className="btn-secondary">Upload Notes</Link>
          </div>
          <div className="hero-stats">
            {[["500+","Notes"],["120+","Students"],["30+","Subjects"]].map(([n,l]) => (
              <div key={l} className="h-stat">
                <span className="h-stat-n">{n}</span>
                <span className="h-stat-l">{l}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="hero-visual">
          <div className="hv-card">
            {["CS Sem 3","IT Sem 5","Mech Sem 4","Civil Sem 2","EE Sem 6"].map((s,i) => (
              <div key={i} className="hv-row" style={{ animationDelay: `${i*.12}s` }}>
                <span className="hv-tag">{s}</span>
                <div className="hv-line"></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="features">
        <h2 className="sec-title">Why NoteVault?</h2>
        <div className="feat-grid">
          {[
            { icon:"📤", title:"Easy Upload",    desc:"Upload PDF notes in seconds with department & semester tagging." },
            { icon:"🔍", title:"Smart Filter",   desc:"Find notes by department, semester or subject instantly." },
            { icon:"⬇️", title:"Free Download",  desc:"Download any note for free, no hidden charges." },
            { icon:"⭐", title:"Rate & Review",  desc:"Rate notes and read comments from other students." },
            { icon:"📬", title:"Request Notes",  desc:"Post a request if you can't find what you need." },
            { icon:"📊", title:"Dashboard",      desc:"See platform stats, top rated and most viewed notes." },
          ].map((f,i) => (
            <div key={i} className="feat-card">
              <div className="feat-icon">{f.icon}</div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Notes */}
      <section className="recent">
        <div className="recent-header">
          <h2 className="sec-title" style={{ textAlign:"left", marginBottom:0 }}>Recently Uploaded</h2>
          <Link to="/notes" className="view-all">View All →</Link>
        </div>
        {loading ? (
          <div className="notes-grid">{[1,2,3].map(i=><div key={i} className="skeleton-card"></div>)}</div>
        ) : notes.length === 0 ? (
          <div className="empty-state"><div className="empty-ico">📭</div><h3>No notes yet</h3><p>Be the first to upload!</p></div>
        ) : (
          <div className="notes-grid">{notes.map(n => <NoteCard key={n._id} note={n} />)}</div>
        )}
      </section>
    </div>
  );
}
export default Home;
