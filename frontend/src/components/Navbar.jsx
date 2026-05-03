import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../css/Navbar.css";

function Navbar() {
  const [open,         setOpen]         = useState(false);
  const [unreadCount,  setUnreadCount]  = useState(0);
  const location  = useLocation();
  const navigate  = useNavigate();
  const isActive  = (p) => p === "/" ? location.pathname === "/" : location.pathname.startsWith(p);
  const user      = JSON.parse(localStorage.getItem("user") || "null");

  // Fetch unread notification count
  useEffect(() => {
    if (!user) return;
    const uid = user?._id || user?.id;
    fetch(`http://localhost:5000/api/notifications/${uid}`)
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setUnreadCount(data.filter((n) => !n.isRead).length);
        }
      })
      .catch(() => {});
  }, [location.pathname]); // refresh count on every page change

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setOpen(false);
    navigate("/login");
  };

  const links = [
    { to: "/",          label: "Home"      },
    { to: "/notes",     label: "Notes"     },
    { to: "/upload",    label: "Upload"    },
    { to: "/requests",  label: "Requests"  },
    { to: "/dashboard", label: "Dashboard" },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-logo" onClick={() => setOpen(false)}>
          <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
            <rect width="28" height="28" rx="8" fill="#4f46e5"/>
            <path d="M7 8h14M7 12h10M7 16h12M7 20h8" stroke="white" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          <span className="logo-text">Note<span className="logo-accent">Vault</span></span>
        </Link>

        <ul className={`nav-links ${open ? "nav-open" : ""}`}>
          {links.map(({ to, label }) => (
            <li key={to}>
              <Link to={to} className={isActive(to) ? "nav-link active" : "nav-link"}
                onClick={() => setOpen(false)}>{label}</Link>
            </li>
          ))}

          {user ? (
            <>
              {/* 🔔 Notification Bell */}
              <li>
                <Link to="/notifications" className="nav-bell" onClick={() => setOpen(false)}
                  title="Notifications">
                  🔔
                  {unreadCount > 0 && (
                    <span className="nav-bell-badge">{unreadCount > 9 ? "9+" : unreadCount}</span>
                  )}
                </Link>
              </li>
              {/* 👤 Profile */}
              <li>
                <Link to="/profile" className="nav-profile-btn" onClick={() => setOpen(false)}>
                  <span className="nav-avatar">
                    {user.name ? user.name[0].toUpperCase() : "U"}
                  </span>
                  <span className="nav-uname">{user.name?.split(" ")[0]}</span>
                </Link>
              </li>
              <li>
                <button className="nav-logout-btn" onClick={handleLogout}>Logout</button>
              </li>
            </>
          ) : (
            <>
              <li><Link to="/login"    className={isActive("/login")    ? "nav-link active":"nav-link"} onClick={() => setOpen(false)}>Login</Link></li>
              <li><Link to="/register" className="nav-btn"              onClick={() => setOpen(false)}>Register</Link></li>
            </>
          )}
        </ul>

        <button className="hamburger" onClick={() => setOpen(!open)}>
          <span className="bar"></span><span className="bar"></span><span className="bar"></span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;