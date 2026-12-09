import { useState } from "react";
import { CreditCard, Plus, Save } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function AdminPlansPage() {
  const { plans, setPlans, showToast } = useApp();
  const [name, setName] = useState("");
  const [price, setPrice] = useState(299);
  const [discount, setDiscount] = useState(8);
  const [limit, setLimit] = useState("10");
  const [priority, setPriority] = useState("Priority Support");

  const editField = (id, field, val) => {
    setPlans((prev) => prev.map((p) => {
      if (p._id !== id) return p;
      const u = { ...p, [field]: val };
      u.benefits = [u.discount_percentage + "% Fee Discount", u.alert_limit + " Rate Alerts", u.support_priority];
      return u;
    }));
  };

  const addPlan = (e) => {
    e.preventDefault();
    if (!name.trim()) return showToast("Enter a plan name.");
    setPlans((prev) => [...prev, {
      _id: "plan_" + Date.now(),
      plan_name: name.trim(),
      plan_price: Number(price || 0),
      discount_percentage: Number(discount || 0),
      alert_limit: limit.trim() || 5,
      support_priority: priority.trim() || "Standard Support",
      duration_days: 30,
      benefits: [Number(discount || 0) + "% Fee Discount", (limit.trim() || 5) + " Rate Alerts", priority.trim() || "Standard Support"],
      is_active: true,
    }]);
    setName("");
    showToast("Plan added.");
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: 20 }}><CreditCard size={20} color="#2563eb" /> Subscription Plan Management</h1>
          <button type="button" className="btn-primary" onClick={() => showToast("Plan changes saved.")}><Save size={15} /> Save Changes</button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead><tr><th>Plan</th><th>Price (₹)</th><th>Discount (%)</th><th>Alert Limit</th><th>Support</th><th>Status</th></tr></thead>
            <tbody>
              {plans.map((p) => (
                <tr key={p._id}>
                  <td><input type="text" className="input-control" style={{ padding: "6px 9px", fontSize: 13 }} value={p.plan_name} onChange={(e) => editField(p._id, "plan_name", e.target.value)} /></td>
                  <td><input type="number" min="0" className="input-control" style={{ padding: "6px 9px", fontSize: 13, width: 95 }} value={p.plan_price} onChange={(e) => editField(p._id, "plan_price", Number(e.target.value))} /></td>
                  <td><input type="number" min="0" max="100" className="input-control" style={{ padding: "6px 9px", fontSize: 13, width: 85 }} value={p.discount_percentage} onChange={(e) => editField(p._id, "discount_percentage", Number(e.target.value))} /></td>
                  <td><input type="text" className="input-control" style={{ padding: "6px 9px", fontSize: 13, width: 105 }} value={p.alert_limit} onChange={(e) => editField(p._id, "alert_limit", e.target.value)} /></td>
                  <td><input type="text" className="input-control" style={{ padding: "6px 9px", fontSize: 13 }} value={p.support_priority} onChange={(e) => editField(p._id, "support_priority", e.target.value)} /></td>
                  <td><button type="button" className={p.is_active !== false ? "status-pill status-confirmed" : "status-pill status-rejected"} onClick={() => editField(p._id, "is_active", p.is_active === false)}>{p.is_active !== false ? "Active" : "Inactive"}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 14 }}><Plus size={18} color="#2563eb" /> Add Plan Tier</h2>
        <form onSubmit={addPlan} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))", gap: 12, alignItems: "end" }}>
          <div><label className="field-label">Name</label><input type="text" className="input-control" value={name} onChange={(e) => setName(e.target.value)} /></div>
          <div><label className="field-label">Price (₹)</label><input type="number" min="0" className="input-control" value={price} onChange={(e) => setPrice(e.target.value)} /></div>
          <div><label className="field-label">Discount (%)</label><input type="number" min="0" max="100" className="input-control" value={discount} onChange={(e) => setDiscount(e.target.value)} /></div>
          <div><label className="field-label">Alert Limit</label><input type="text" className="input-control" value={limit} onChange={(e) => setLimit(e.target.value)} /></div>
          <div><label className="field-label">Support</label><input type="text" className="input-control" value={priority} onChange={(e) => setPriority(e.target.value)} /></div>
          <button type="submit" className="btn-primary" style={{ height: 40 }}>+ Create Plan</button>
        </form>
      </section>
    </div>
  );
}
