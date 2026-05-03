import { useState, useEffect } from "react";
import NoteCard from "../components/NoteCard";
import "../css/Notes.css";

// ✅ Updated department list with Data Science and AIML
const DEPTS = [
  "All",
  "Computer Science",
  "Information Technology",
  "Data Science",
  "AIML",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Electronics & Telecommunication",
  "Other",
];

const SORTS = [
  { value:"newest",    label:"🕐 Newest"         },
  { value:"views",     label:"👁 Most Viewed"    },
  { value:"downloads", label:"⬇️ Most Downloaded" },
];

function Notes() {
  const [notes,   setNotes]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [search,  setSearch]  = useState("");
  const [dept,    setDept]    = useState("All");
  const [sem,     setSem]     = useState("All");
  const [sort,    setSort]    = useState("newest");

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const p = new URLSearchParams();
      if (dept !== "All") p.append("department", dept);
      if (sem  !== "All") p.append("semester",   sem);
      if (search)         p.append("search",     search);
      p.append("sort", sort);
      const res  = await fetch(`http://localhost:5000/api/notes?${p}`);
      const data = await res.json();
      setNotes(Array.isArray(data) ? data : []);
    } catch { setNotes([]); }
    setLoading(false);
  };

  useEffect(() => { fetchNotes(); }, [dept, sem, sort]);

  // Called by NoteCard after successful delete
  const handleDelete = (deletedId) => {
    setNotes((prev) => prev.filter((n) => n._id !== deletedId));
  };

  // Group by dept when no filter
  const grouped = {};
  if (dept === "All") {
    notes.forEach((n) => {
      if (!grouped[n.department]) grouped[n.department] = [];
      grouped[n.department].push(n);
    });
  }

  return (
    <div className="notes-page">
      <div className="np-header">
        <h1>📚 Browse Notes</h1>
        <p>Filter by department, semester or search by subject</p>
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <div className="search-wrap">
          <span className="s-ico">🔍</span>
          <input type="text" placeholder="Search subject..." value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchNotes()}
            className="search-inp" />
          <button className="search-btn" onClick={fetchNotes}>Go</button>
        </div>

        <select value={dept} onChange={(e) => setDept(e.target.value)} className="f-select">
          {DEPTS.map((d) => <option key={d} value={d}>{d === "All" ? "All Departments" : d}</option>)}
        </select>

        <select value={sem} onChange={(e) => setSem(e.target.value)} className="f-select">
          <option value="All">All Semesters</option>
          {[1,2,3,4,5,6,7,8].map((s) => <option key={s} value={s}>Semester {s}</option>)}
        </select>

        <select value={sort} onChange={(e) => setSort(e.target.value)} className="f-select">
          {SORTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
        </select>
      </div>

      <p className="results-count">
        {loading ? "Loading..." : `${notes.length} note${notes.length !== 1 ? "s" : ""} found`}
      </p>

      {loading ? (
        <div className="notes-grid">
          {[1,2,3,4,5,6].map(i => <div key={i} className="skeleton-card"></div>)}
        </div>
      ) : notes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-ico">🔍</div>
          <h3>No notes found</h3>
          <p>Try different filters or upload new notes!</p>
        </div>
      ) : dept === "All" ? (
        Object.entries(grouped).map(([d, ns]) => (
          <section key={d} className="dept-section">
            <div className="dept-sec-head">
              <h2 className="dept-sec-title">{d}</h2>
              <span className="dept-sec-count">{ns.length} notes</span>
            </div>
            <div className="notes-grid">
              {ns.map(n => <NoteCard key={n._id} note={n} onDelete={handleDelete} />)}
            </div>
          </section>
        ))
      ) : (
        <div className="notes-grid">
          {notes.map(n => <NoteCard key={n._id} note={n} onDelete={handleDelete} />)}
        </div>
      )}
    </div>
  );
}

export default Notes;