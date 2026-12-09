import { useState } from "react";
import { Activity, ShieldCheck } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

const BASE_LOGS = [
  { _id: "l1", actor: "Admin", event_type: "2FA_LOGIN_SUCCESS", detail: "Verified 6-digit OTP login", ip: "192.168.1.14", time: "Today" },
  { _id: "l2", actor: "Employee", event_type: "ENQUIRY_STATUS_UPDATED", detail: "Updated customer enquiry status", ip: "192.168.1.22", time: "Today" },
  { _id: "l3", actor: "Customer", event_type: "RATE_ALERT_TRIGGERED", detail: "Target rate hit — notification sent", ip: "103.21.54.88", time: "Today" },
  { _id: "l4", actor: "Policy Guard", event_type: "RBAC_CHECK_PASSED", detail: "Enquiry-only mode active", ip: "127.0.0.1", time: "Today" },
];

export default function AdminLogsPage() {
  const { exchangeRequests } = useApp();
  const [filter, setFilter] = useState("ALL");
  const dyn = exchangeRequests.slice(0, 3).map((r, i) => ({ _id: "d_" + r._id, actor: r.customer_name || "Customer", event_type: "EXCHANGE_ENQUIRY_LOGGED", detail: r.reference_number + ": " + r.from_amount + " " + r.from_currency + " → " + r.to_currency, ip: "103.21.54." + (80 + i), time: r.created_at }));
  const logs = [...dyn, ...BASE_LOGS].filter((l) => filter === "ALL" || l.event_type.includes(filter));

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: 20 }}><Activity size={20} color="#2563eb" /> Security & Activity Logs</h1>
          <div className="tf-pills">
            {["ALL", "2FA", "ENQUIRY", "ALERT"].map((k) => <button key={k} type="button" className={"tf-pill " + (filter === k ? "active" : "")} onClick={() => setFilter(k)}>{k}</button>)}
          </div>
        </div>
        <table className="data-table">
          <thead><tr><th>Event</th><th>Actor</th><th>Detail</th><th>IP</th><th>Time</th></tr></thead>
          <tbody>{logs.map((l) => <tr key={l._id}><td><span className="status-pill status-pending">{l.event_type}</span></td><td><strong>{l.actor}</strong></td><td>{l.detail}</td><td style={{ fontFamily: "monospace", fontSize: 12 }}>{l.ip}</td><td>{l.time}</td></tr>)}</tbody>
        </table>
        <div style={{ marginTop: 14, padding: "10px 14px", borderRadius: 10, background: "#ecfdf5", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#166534" }}>
          <ShieldCheck size={16} color="#16a34a" /> Protected by Role-Based Access Control and 2FA.
        </div>
      </section>
    </div>
  );
}
