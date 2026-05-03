import { useState, useEffect } from "react";
import "../css/Dashboard.css";

function Dashboard() {
  const [stats,   setStats]   = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5000/api/dashboard")
      .then((r) => r.json())
      .then((d) => { setStats(d); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="dash-loading"><div className="dash-spin"></div><p>Loading dashboard...</p></div>;
  if (!stats)  return <div className="dash-error"><h3>⚠️ Could not load. Is the backend running?</h3></div>;

  const maxDept = Math.max(...(stats.departmentStats||[]).map(d=>d.count), 1);

  return (
    <div className="dash-page">
      <div className="dash-header"><h1>📊 Dashboard</h1><p>Platform statistics at a glance</p></div>

      {/* Top Stats */}
      <div className="dash-stats-grid">
        {[
          { icon:"📚", label:"Total Notes",    val: stats.totalNotes,      color:"#4f46e5" },
          { icon:"👥", label:"Total Students", val: stats.totalStudents,   color:"#0891b2" },
          { icon:"📬", label:"Open Requests",  val: stats.pendingRequests, color:"#d97706" },
          { icon:"🏢", label:"Departments",    val: stats.departmentStats?.length, color:"#059669" },
        ].map((s) => (
          <div key={s.label} className="dash-stat-card" style={{ borderTopColor: s.color }}>
            <div className="dsc-icon" style={{ background: s.color+"18", color: s.color }}>{s.icon}</div>
            <div><span className="dsc-val">{s.val ?? "—"}</span><span className="dsc-lbl">{s.label}</span></div>
          </div>
        ))}
      </div>

      {/* Dept bars */}
      <div className="dash-section">
        <h2>📂 Notes by Department</h2>
        <div className="dept-bars">
          {(stats.departmentStats||[]).map((d) => (
            <div key={d._id} className="db-row">
              <span className="db-lbl">{d._id}</span>
              <div className="db-track"><div className="db-fill" style={{ width:`${(d.count/maxDept)*100}%` }}></div></div>
              <span className="db-val">{d.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Rank lists */}
      <div className="dash-rank-grid">
        {[
          { title:"👁 Most Viewed",     items: stats.mostViewed,    key:"views",         unit:"views" },
          { title:"⬇️ Most Downloaded", items: stats.mostDownloaded, key:"downloads",    unit:"downloads" },
          { title:"⭐ Top Rated",        items: stats.topRated,      key:"averageRating", unit:"★" },
        ].map(({ title, items, key, unit }) => (
          <div key={title} className="rank-card">
            <h3>{title}</h3>
            {(!items || items.length === 0) ? (
              <p className="rank-empty">No data yet</p>
            ) : (
              <ol className="rank-list">
                {items.map((item, i) => (
                  <li key={item._id || i} className="rank-item">
                    <span className="rank-num">{i+1}</span>
                    <div className="rank-info">
                      <span className="rank-subj">{item.subject}</span>
                      <span className="rank-dept">{item.department}</span>
                    </div>
                    <span className="rank-val">{item[key]} {unit}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        ))}
      </div>

      {/* Recent uploads */}
      <div className="dash-section">
        <h2>🕐 Recently Uploaded</h2>
        <div className="recent-wrap">
          <table className="recent-tbl">
            <thead><tr><th>#</th><th>Subject</th><th>Department</th><th>By</th><th>Date</th></tr></thead>
            <tbody>
              {(stats.recentNotes||[]).map((n,i) => (
                <tr key={n._id}>
                  <td>{i+1}</td>
                  <td>{n.subject}</td>
                  <td><span className="tbl-dept">{n.department}</span></td>
                  <td>{n.uploadedBy}</td>
                  <td>{new Date(n.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
export default Dashboard;
