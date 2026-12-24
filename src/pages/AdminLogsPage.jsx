import { useState, useEffect, useCallback, useMemo } from "react";
import { Activity, ShieldCheck, RefreshCw, LogIn, Clock } from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

function formatDateTime(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

const FILTERS = ["ALL", "2FA", "KYC", "ENQUIRY", "ACCOUNT", "PASSWORD", "ALERT"];

export default function AdminLogsPage() {
  const { searchQuery = "", showToast } = useApp();
  const [logs, setLogs] = useState([]);
  const [filter, setFilter] = useState("ALL");
  const [loading, setLoading] = useState(false);

  const loadLogs = useCallback(async (notify = false) => {
    setLoading(true);
    try {
      const list = await api.getLogs();
      setLogs(Array.isArray(list) ? list : []);
      if (notify) showToast("Security & activity logs refreshed.");
    } catch (err) {
      showToast(err.message || "Could not load security logs.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadLogs(false);
  }, [loadLogs]);

  const filteredLogs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return logs.filter((l) => {
      const matchesFilter =
        filter === "ALL" || String(l.event_type || "").toUpperCase().includes(filter);
      if (!matchesFilter) return false;
      if (!q) return true;
      return [l.event_type, l.actor, l.detail, l.ip]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [logs, filter, searchQuery]);

  const loginLogs = useMemo(
    () => logs.filter((l) => String(l.event_type || "").includes("LOGIN")),
    [logs]
  );

  const lastLoginTime = loginLogs.length ? formatDateTime(loginLogs[0].createdAt) : "No logins yet";

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))" }}>
        <section className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
            <Activity size={14} color="#2563eb" /> Total Recorded Events
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{logs.length}</div>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
            <LogIn size={14} color="#16a34a" /> Total 2FA Logins
          </div>
          <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{loginLogs.length}</div>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <div style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 6 }}>
            <Clock size={14} color="#7c3aed" /> Most Recent Login
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, marginTop: 6 }}>{lastLoginTime}</div>
        </section>
      </div>

      <section className="card">
        <div className="card-header" style={{ flexWrap: "wrap", gap: 10 }}>
          <h1 className="card-title" style={{ fontSize: 20 }}>
            <Activity size={20} color="#2563eb" /> Security & Activity Logs
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
            <div className="tf-pills" style={{ flexWrap: "wrap" }}>
              {FILTERS.map((k) => (
                <button
                  key={k}
                  type="button"
                  className={"tf-pill " + (filter === k ? "active" : "")}
                  onClick={() => setFilter(k)}
                >
                  {k === "2FA" ? "LOGINS" : k}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-outline"
              style={{ width: "auto", padding: "6px 10px", fontSize: 12 }}
              onClick={() => loadLogs(true)}
              disabled={loading}
            >
              <RefreshCw size={13} /> {loading ? "Loading..." : "Refresh"}
            </button>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Actor</th>
                <th>Detail</th>
                <th>IP Address</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "#64748b", padding: 20 }}>
                    {loading ? "Loading audit logs..." : "No matching logs recorded yet."}
                  </td>
                </tr>
              ) : (
                filteredLogs.map((l) => (
                  <tr key={l._id}>
                    <td>
                      <span
                        className={
                          String(l.event_type || "").includes("LOGIN")
                            ? "status-pill status-confirmed"
                            : "status-pill status-pending"
                        }
                      >
                        {l.event_type}
                      </span>
                    </td>
                    <td>
                      <strong>{l.actor}</strong>
                    </td>
                    <td>{l.detail}</td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{l.ip}</td>
                    <td style={{ fontSize: 12.5, whiteSpace: "nowrap", fontWeight: 500 }}>
                      {formatDateTime(l.createdAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div
          style={{
            marginTop: 14,
            padding: "10px 14px",
            borderRadius: 10,
            background: "#ecfdf5",
            border: "1px solid #bbf7d0",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 12.5,
            color: "#166534",
          }}
        >
          <ShieldCheck size={16} color="#16a34a" /> Every verified login and admin action is
          logged to MongoDB with timestamp and IP address.
        </div>
      </section>
    </div>
  );
}