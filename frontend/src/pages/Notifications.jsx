import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../css/Notifications.css";

const TYPE_ICONS = {
  download:           "📥",
  like:               "❤️",
  comment:            "💬",
  rating:             "⭐",
  request_fulfilled:  "✅",
};

function Notifications() {
  const navigate = useNavigate();
  const user     = JSON.parse(localStorage.getItem("user") || "null");

  const [notifications, setNotifications] = useState([]);
  const [loading,       setLoading]       = useState(true);

  useEffect(() => {
    if (!user) { navigate("/login"); return; }
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const uid = user?._id || user?.id;
      const res  = await fetch(`http://localhost:5000/api/notifications/${uid}`);
      const data = await res.json();
      setNotifications(Array.isArray(data) ? data : []);
    } catch { setNotifications([]); }
    setLoading(false);
  };

  const markAllRead = async () => {
    try {
      const uid = user?._id || user?.id;
      await fetch(`http://localhost:5000/api/notifications/${uid}/read-all`, { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch { alert("Error. Try again."); }
  };

  const markOneRead = async (id) => {
    try {
      await fetch(`http://localhost:5000/api/notifications/${id}/read`, { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => n._id === id ? { ...n, isRead: true } : n));
    } catch {}
  };

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const timeAgo = (date) => {
    const diff = Math.floor((Date.now() - new Date(date)) / 1000);
    if (diff < 60)   return "just now";
    if (diff < 3600) return `${Math.floor(diff / 60)} min ago`;
    if (diff < 86400)return `${Math.floor(diff / 3600)} hr ago`;
    return new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  };

  if (!user) return null;

  return (
    <div className="notif-page">
      <div className="notif-header">
        <div>
          <h1>🔔 Notifications</h1>
          <p>{unreadCount > 0 ? `${unreadCount} unread notification${unreadCount > 1 ? "s" : ""}` : "All caught up!"}</p>
        </div>
        {unreadCount > 0 && (
          <button className="notif-read-all-btn" onClick={markAllRead}>
            ✓ Mark all as read
          </button>
        )}
      </div>

      <div className="notif-list">
        {loading ? (
          <div className="notif-loading">
            <div className="notif-spin"></div>
            <p>Loading notifications...</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="empty-state">
            <div className="empty-ico">🔔</div>
            <h3>No notifications yet</h3>
            <p>When someone downloads, likes or comments on your notes, you'll see it here!</p>
          </div>
        ) : (
          notifications.map((n) => (
            <div
              key={n._id}
              className={`notif-card ${!n.isRead ? "notif-unread" : ""}`}
              onClick={() => markOneRead(n._id)}
            >
              <div className="notif-icon">{TYPE_ICONS[n.type] || "🔔"}</div>
              <div className="notif-body">
                <p className="notif-msg">{n.message}</p>
                <span className="notif-time">{timeAgo(n.createdAt)}</span>
              </div>
              {!n.isRead && <div className="notif-dot"></div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Notifications;