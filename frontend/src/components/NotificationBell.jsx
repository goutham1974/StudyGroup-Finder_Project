import { useState, useEffect, useRef } from "react";
import { Badge } from "react-bootstrap";
import api from "../api";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const fetchCount = async () => {
    try {
      const res = await api.get("/api/notifications/unread-count");
      setCount(res.data.count || 0);
    } catch {}
  };

  const fetchNotifications = async () => {
    try {
      const res = await api.get("/api/notifications");
      setNotifications(res.data);
    } catch {}
  };

  useEffect(() => {
    fetchCount();
    const interval = setInterval(fetchCount, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleOpen = async () => {
    if (!open) await fetchNotifications();
    setOpen(!open);
  };

  const handleMarkAllRead = async () => {
    try {
      await api.post("/api/notifications/read-all");
      setCount(0);
      setNotifications(prev => prev.map(n => ({ ...n, status: "READ" })));
    } catch {}
  };

  const typeIcon = (type) => {
    switch (type) {
      case "REMINDER":      return "bi-alarm-fill text-warning";
      case "INVITATION":    return "bi-envelope-fill text-info";
      case "JOIN_REQUEST":  return "bi-person-plus-fill text-primary";
      case "JOIN_ACCEPTED": return "bi-check-circle-fill text-success";
      case "JOIN_REJECTED": return "bi-x-circle-fill text-danger";
      default:              return "bi-megaphone-fill text-secondary";
    }
  };

  return (
    <div className="position-relative" ref={ref}>
      <button className="btn btn-link text-white position-relative p-1 border-0"
        onClick={handleOpen} title="Notifications">
        <i className="bi bi-bell-fill fs-5" />
        {count > 0 && (
          <Badge bg="danger" pill className="position-absolute top-0 start-100 translate-middle badge-pulse"
            style={{ fontSize: ".65rem" }}>
            {count > 99 ? "99+" : count}
          </Badge>
        )}
      </button>

      {open && (
        <div className="position-absolute end-0 mt-2 shadow-lg rounded-4 bg-white border"
          style={{ width: 340, zIndex: 1050, maxHeight: 420, overflow: "hidden" }}>
          {/* Header */}
          <div className="d-flex justify-content-between align-items-center px-3 py-2 border-bottom bg-light rounded-top-4">
            <span className="fw-bold small">Notifications</span>
            {count > 0 && (
              <button className="btn btn-sm btn-link text-decoration-none p-0 small" onClick={handleMarkAllRead}>
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div style={{ maxHeight: 360, overflowY: "auto" }}>
            {notifications.length === 0 && (
              <p className="text-center text-muted py-4 mb-0 small">No notifications yet.</p>
            )}
            {notifications.map((n) => (
              <div key={n.id}
                className={`d-flex align-items-start gap-2 px-3 py-2 border-bottom ${n.status === "UNREAD" ? "bg-primary bg-opacity-10" : ""}`}>
                <div className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 bg-light"
                  style={{ width: 34, height: 34 }}>
                  <i className={`bi ${typeIcon(n.type)}`} />
                </div>
                <div className="flex-grow-1 small">
                  <p className="mb-0 lh-sm">{n.message}</p>
                  <span className="text-muted" style={{ fontSize: ".75rem" }}>
                    {n.createdAt ? new Date(n.createdAt).toLocaleString([], { dateStyle: "short", timeStyle: "short" }) : ""}
                  </span>
                </div>
                {n.status === "UNREAD" && (
                  <span className="rounded-circle bg-primary flex-shrink-0 mt-1" style={{ width: 8, height: 8 }} />
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
