import { useState } from "react";
import { Bell, CheckCheck, Trash2 } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function NotificationsPage() {
  const { notifications, setNotifications, unreadCount, showToast } = useApp();
  const [filter, setFilter] = useState("all");
  const list = notifications.filter((n) => (filter === "unread" ? !n.is_read : filter === "alert" ? n.notification_type === "alert" : true));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}><Bell size={20} color="#2563eb" /> Notifications Center</h1>
            <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>{unreadCount} unread updates</p>
          </div>
          <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
            <div className="tf-pills">
              {[{ id: "all", label: "All" }, { id: "unread", label: "Unread" }, { id: "alert", label: "Rate Alerts" }].map((t) => (
                <button key={t.id} type="button" className={"tf-pill " + (filter === t.id ? "active" : "")} onClick={() => setFilter(t.id)}>{t.label}</button>
              ))}
            </div>
            {unreadCount > 0 && (
              <button type="button" className="btn-primary" onClick={() => { setNotifications((p) => p.map((n) => ({ ...n, is_read: true }))); showToast("All marked read."); }}>
                <CheckCheck size={15} /> Mark All Read
              </button>
            )}
          </div>
        </div>
        <div className="list-stack">
          {list.map((n) => (
            <div key={n._id} className="notif-item" style={{ background: n.is_read ? undefined : "#eff6ff", padding: "12px 14px", border: "1px solid #f1f5f9" }}>
              <div style={{ display: "flex", gap: 10 }}>
                <span className="notif-dot" style={{ background: n.notification_type === "alert" ? "#16a34a" : "#2563eb" }} />
                <div>
                  <div style={{ fontWeight: n.is_read ? 400 : 600 }}>{n.notification_message}</div>
                  <div style={{ fontSize: 11.5, color: "#64748b", marginTop: 3 }}>{n.notification_type} · {n.time_ago}</div>
                </div>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <button type="button" className="btn-outline" style={{ width: "auto", padding: "4px 9px", fontSize: 11.5 }} onClick={() => setNotifications((p) => p.map((x) => (x._id === n._id ? { ...x, is_read: !x.is_read } : x)))}>
                  {n.is_read ? "Mark Unread" : "Mark Read"}
                </button>
                <button type="button" onClick={() => { setNotifications((p) => p.filter((x) => x._id !== n._id)); showToast("Removed."); }} style={{ background: "transparent", color: "#94a3b8" }}>
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
