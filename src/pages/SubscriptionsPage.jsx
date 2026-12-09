import { Crown, Check, ShieldCheck, Calendar, AlertCircle } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function SubscriptionsPage() {
  const { plans, activePlan, activatePlan, rateAlerts, showToast } = useApp();
  const activeCount = rateAlerts.filter((a) => a.alert_status === "active" || a.alert_status === "triggered").length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card" style={{ background: "linear-gradient(110deg, #eff6ff 0%, #ffffff 70%)" }}>
        <div className="card-header">
          <div>
            <span className="status-pill status-pending">Active Membership</span>
            <h1 className="card-title" style={{ fontSize: 22, marginTop: 8 }}>
              <Crown size={22} color="#f59e0b" /> My Subscription: {activePlan.plan_name} Plan
            </h1>
            <p style={{ fontSize: 13.5, color: "#475569", marginTop: 4 }}>
              <strong>{activePlan.discount_percentage}% off</strong> service charges ·{" "}
              <strong>{activePlan.alert_limit}</strong> alerts · <strong>{activePlan.support_priority}</strong>
            </p>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{activePlan.plan_price === 0 ? "Free" : "₹" + activePlan.plan_price + "/mo"}</div>
            <div style={{ fontSize: 12, color: "#64748b", display: "flex", alignItems: "center", gap: 4, justifyContent: "flex-end", marginTop: 4 }}>
              <Calendar size={13} /> {activePlan.duration_days} Days Cycle
            </div>
            {activePlan._id !== "plan_basic" && (
              <button type="button" className="btn-outline" style={{ marginTop: 10, width: "auto", color: "#dc2626" }} onClick={() => { activatePlan("plan_basic"); showToast("Reverted to Basic plan."); }}>
                Cancel & Revert to Basic
              </button>
            )}
          </div>
        </div>
        <div className="kpi-grid">
          <div className="rate-card"><span className="field-label">Fee Discount</span><div className="rate-value">{activePlan.discount_percentage}% OFF</div><span className="rate-hl">Applied in calculator</span></div>
          <div className="rate-card"><span className="field-label">Alert Quota</span><div className="rate-value">{activeCount} / {activePlan.alert_limit}</div><span className="rate-hl">Active & triggered</span></div>
          <div className="rate-card"><span className="field-label">Support Tier</span><div className="rate-value" style={{ fontSize: 18 }}>{activePlan.support_priority}</div><span className="rate-hl">Offline desk support</span></div>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title" style={{ fontSize: 18, marginBottom: 14 }}>Compare & Switch Plans</h2>
        <div className="mini-plans-grid">
          {plans.filter((p) => p.is_active !== false).map((p) => {
            const isCurrent = activePlan._id === p._id;
            return (
              <div key={p._id} className={"mini-plan " + (p.popular ? "popular" : "")} style={{ padding: 18 }}>
                {p.popular && <span className="popular-tag">Most Popular</span>}
                <div>
                  <h4 style={{ fontSize: 17 }}>{p.plan_name}</h4>
                  <div className="mini-price" style={{ fontSize: 22, margin: "8px 0 14px" }}>
                    {p.plan_price === 0 ? "Free" : "₹" + p.plan_price}{p.plan_price > 0 && <span>/month</span>}
                  </div>
                  <ul className="mini-perks" style={{ fontSize: 12.5, gap: 8, marginBottom: 18 }}>
                    {p.benefits.map((b) => <li key={b}><Check size={14} color="#16a34a" /> {b}</li>)}
                    <li><ShieldCheck size={14} color="#2563eb" /> {p.duration_days}-day validity</li>
                  </ul>
                </div>
                <button type="button" disabled={isCurrent} onClick={() => activatePlan(p._id)} className={isCurrent ? "btn-outline" : p.popular ? "btn-gold" : "btn-primary"} style={{ opacity: isCurrent ? 0.8 : 1 }}>
                  {isCurrent ? "Current Active Plan" : p.plan_price === 0 ? "Switch to Basic" : "Activate " + p.plan_name}
                </button>
              </div>
            );
          })}
        </div>
        <div style={{ marginTop: 16, padding: "10px 14px", borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0", display: "flex", alignItems: "center", gap: 8, fontSize: 12.5, color: "#475569" }}>
          <AlertCircle size={15} color="#2563eb" /> Enquiry-only platform: plans adjust fee estimates and alert limits; no live trades or wallets.
        </div>
      </section>
    </div>
  );
}
