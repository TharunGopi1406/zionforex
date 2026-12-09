import { useState } from "react";
import { BellRing, Plus, Play, Pause, Trash2, Zap, CheckCircle2 } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function AlertsPage() {
  const { currentUser, currencies, activePlan, rateAlerts, setRateAlerts, setNotifications, showToast } = useApp();
  const [fromCurrency, setFromCurrency] = useState("USD");
  const [amount, setAmount] = useState(1000);
  const [condition, setCondition] = useState("above");
  const [targetRate, setTargetRate] = useState(85.5);
  const [expiryDate, setExpiryDate] = useState("2026-12-31");

  const isStaff = currentUser && (currentUser.role === "employee" || currentUser.role === "admin");
  const selectedCurrency = currencies.find((c) => c.currency_code === fromCurrency) || currencies[0];
  const activeCount = rateAlerts.filter((a) => a.alert_status === "active" || a.alert_status === "triggered").length;
  const numericLimit = activePlan.alert_limit === "Unlimited" ? Infinity : Number(activePlan.alert_limit);

  const createAlert = (e) => {
    e.preventDefault();
    if (!isStaff && activeCount >= numericLimit) {
      showToast("Alert limit reached (" + activePlan.alert_limit + ") on " + activePlan.plan_name + ".");
      return;
    }
    if (!targetRate || Number(targetRate) <= 0) {
      showToast("Enter a valid target rate.");
      return;
    }
    setRateAlerts((prev) => [{
      _id: "alrt_" + Date.now(),
      user_id: currentUser ? currentUser._id : "usr_cust_001",
      from_currency: fromCurrency,
      to_currency: "INR",
      amount: Number(amount || 1000),
      target_rate: Number(targetRate),
      alert_condition: condition,
      expiry_date: expiryDate,
      alert_status: "active",
    }, ...prev]);
    showToast("Alert set for " + fromCurrency + "/INR @ ₹" + Number(targetRate).toFixed(2));
  };

  const simulateHit = (al) => {
    setRateAlerts((prev) => prev.map((a) => (a._id === al._id ? { ...a, alert_status: "triggered" } : a)));
    setNotifications((prev) => [{
      _id: "not_" + Date.now(),
      user_id: al.user_id,
      alert_id: al._id,
      notification_message: al.from_currency + "/INR reached ₹" + Number(al.target_rate).toFixed(2) + " (notification only; no auto-trade).",
      notification_type: "alert",
      is_read: false,
      time_ago: "Just now",
    }, ...prev]);
    showToast("Triggered " + al.from_currency + "/INR alert.");
  };

  const badge = (s) => (s === "triggered" ? "status-pill status-confirmed" : s === "active" ? "status-pill status-pending" : s === "paused" ? "status-pill status-contacted" : "status-pill status-rejected");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {!isStaff && (
        <section className="card">
          <div className="card-header">
            <div>
              <h1 className="card-title" style={{ fontSize: 20 }}><BellRing size={20} color="#7c3aed" /> Create Target-Rate Alert</h1>
              <p style={{ fontSize: 13, color: "#64748b", marginTop: 4 }}>Notifies when target rate is hit; never auto-executes.</p>
            </div>
            <span className="status-pill status-pending">Quota: {activeCount} / {activePlan.alert_limit}</span>
          </div>
          <form onSubmit={createAlert} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, alignItems: "end" }}>
            <div>
              <label className="field-label">Currency</label>
              <select className="input-control" value={fromCurrency} onChange={(e) => { setFromCurrency(e.target.value); const f = currencies.find((c) => c.currency_code === e.target.value); if (f) setTargetRate(Number((f.current_rate + 0.35).toFixed(2))); }}>
                {currencies.map((c) => <option key={c._id} value={c.currency_code}>{c.flag} {c.currency_code} (₹{c.current_rate})</option>)}
              </select>
            </div>
            <div>
              <label className="field-label">Condition</label>
              <select className="input-control" value={condition} onChange={(e) => setCondition(e.target.value)}>
                <option value="above">Above (≥)</option>
                <option value="below">Below (≤)</option>
              </select>
            </div>
            <div>
              <label className="field-label">Target ₹ (Now ₹{selectedCurrency.current_rate.toFixed(2)})</label>
              <input type="number" step="0.01" min="0.01" className="input-control" value={targetRate} onChange={(e) => setTargetRate(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Amount</label>
              <input type="number" min="1" className="input-control" value={amount} onChange={(e) => setAmount(e.target.value)} />
            </div>
            <div>
              <label className="field-label">Expiry</label>
              <input type="date" className="input-control" value={expiryDate} onChange={(e) => setExpiryDate(e.target.value)} />
            </div>
            <button type="submit" className="btn-purple" style={{ height: 40 }}><Plus size={16} /> Set Alert</button>
          </form>
        </section>
      )}

      <section className="card">
        <div className="card-header"><h2 className="card-title" style={{ fontSize: 18 }}><CheckCircle2 size={18} color="#2563eb" /> Target-Rate Alerts</h2></div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead><tr><th>Pair</th><th>Condition</th><th>Current</th><th>Amount</th><th>Expiry</th><th>Status</th><th>Actions</th></tr></thead>
            <tbody>
              {rateAlerts.map((al) => {
                const cur = currencies.find((c) => c.currency_code === al.from_currency);
                return (
                  <tr key={al._id}>
                    <td><strong>{al.from_currency}/INR</strong></td>
                    <td>{al.alert_condition === "above" ? "≥ " : "≤ "}<strong>₹{Number(al.target_rate).toFixed(2)}</strong></td>
                    <td>{cur ? "₹" + cur.current_rate.toFixed(2) : "—"}</td>
                    <td>{Number(al.amount).toLocaleString()} {al.from_currency}</td>
                    <td style={{ fontSize: 12.5, color: "#64748b" }}>{al.expiry_date}</td>
                    <td><span className={badge(al.alert_status)}>{al.alert_status.toUpperCase()}</span></td>
                    <td>
                      <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                        {al.alert_status === "active" && (
                          <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#7c3aed" }} onClick={() => simulateHit(al)}>
                            <Zap size={12} /> Simulate Hit
                          </button>
                        )}
                        {(al.alert_status === "active" || al.alert_status === "paused") && (
                          <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5 }} onClick={() => { const next = al.alert_status === "paused" ? "active" : "paused"; setRateAlerts((prev) => prev.map((a) => (a._id === al._id ? { ...a, alert_status: next } : a))); showToast("Alert " + next + "."); }}>
                            {al.alert_status === "paused" ? <><Play size={12} /> Resume</> : <><Pause size={12} /> Pause</>}
                          </button>
                        )}
                        {al.alert_status !== "cancelled" && (
                          <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#dc2626" }} onClick={() => { setRateAlerts((prev) => prev.map((a) => (a._id === al._id ? { ...a, alert_status: "cancelled" } : a))); showToast("Alert cancelled."); }}>
                            <Trash2 size={12} /> Cancel
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
