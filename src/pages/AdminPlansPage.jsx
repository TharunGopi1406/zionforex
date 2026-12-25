import { useState, useEffect } from "react";
import { CreditCard, Plus, Save } from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

function normalizePlan(p) {
  return {
    ...p,
    plan_price: Number(p.plan_price ?? 0),
    discount_percentage: Number(p.discount_percentage ?? 0),
    popular: p.popular ?? p.plan_name === "Gold",
    benefits: Array.isArray(p.benefits) ? p.benefits : [],
  };
}

function parseAlertLimit(val) {
  const s = String(val ?? "").trim();
  if (!s) return 5;
  return /^\d+$/.test(s) ? Number(s) : s;
}

export default function AdminPlansPage() {
  const { plans, setPlans, showToast } = useApp();
  const [draftPlans, setDraftPlans] = useState(plans);
  const [dirtyIds, setDirtyIds] = useState([]);
  const [saving, setSaving] = useState(false);

  const [name, setName] = useState("");
  const [price, setPrice] = useState(299);
  const [discount, setDiscount] = useState(8);
  const [limit, setLimit] = useState("10");
  const [priority, setPriority] = useState("Priority Support");
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    setDraftPlans(plans);
    setDirtyIds([]);
  }, [plans]);

  const editField = (id, field, val) => {
    setDraftPlans((prev) =>
      prev.map((p) => {
        if (p._id !== id) return p;
        const u = { ...p, [field]: val };
        const alertLabel = u.alert_limit !== undefined && u.alert_limit !== "" ? u.alert_limit : 5;
        u.benefits = [
          `${Number(u.discount_percentage || 0)}% Fee Discount`,
          `${alertLabel} Rate Alerts`,
          u.support_priority || "Standard Support",
        ];
        return u;
      })
    );
    setDirtyIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  };

  const handleSaveChanges = async () => {
    if (dirtyIds.length === 0) {
      showToast("All plan changes are already saved.");
      return;
    }

    const toSave = draftPlans.filter((p) => dirtyIds.includes(p._id));
    for (const p of toSave) {
      if (!String(p.plan_name || "").trim()) {
        return showToast("Plan name cannot be empty.");
      }
      const numPrice = Number(p.plan_price);
      const numDiscount = Number(p.discount_percentage);
      if (!Number.isFinite(numPrice) || numPrice < 0) {
        return showToast(`Invalid price on ${p.plan_name}.`);
      }
      if (!Number.isFinite(numDiscount) || numDiscount < 0 || numDiscount > 100) {
        return showToast(`Discount on ${p.plan_name} must be between 0% and 100%.`);
      }
    }

    if (!localStorage.getItem("zion_token")) {
      setPlans(draftPlans);
      setDirtyIds([]);
      showToast("Plan changes saved locally.");
      return;
    }

    setSaving(true);
    try {
      const updatedDocs = await Promise.all(
        toSave.map((p) => {
          const cleanLimit = parseAlertLimit(p.alert_limit);
          const cleanSupport = String(p.support_priority || "Standard Support").trim();
          const numDiscount = Number(p.discount_percentage);
          const payload = {
            plan_name: String(p.plan_name).trim(),
            plan_price: Number(p.plan_price),
            discount_percentage: numDiscount,
            alert_limit: cleanLimit,
            support_priority: cleanSupport,
            duration_days: Number(p.duration_days || 30),
            benefits: [`${numDiscount}% Fee Discount`, `${cleanLimit} Rate Alerts`, cleanSupport],
            popular: Boolean(p.popular),
            is_active: p.is_active !== false,
          };
          return api.updatePlan(p._id, payload);
        })
      );

      const updatedMap = new Map(updatedDocs.map((doc) => [String(doc._id), normalizePlan(doc)]));
      const merged = plans
        .map((p) => updatedMap.get(String(p._id)) || p)
        .sort((a, b) => Number(a.plan_price) - Number(b.plan_price));

      setPlans(merged);
      setDirtyIds([]);
      showToast(`Saved ${updatedDocs.length} plan${updatedDocs.length === 1 ? "" : "s"} to MongoDB.`);
    } catch (err) {
      showToast(err.message || "Could not save plan changes.");
    } finally {
      setSaving(false);
    }
  };

  const addPlan = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    const numPrice = Number(price || 0);
    const numDiscount = Number(discount || 0);

    if (!cleanName) return showToast("Enter a plan name.");
    if (!Number.isFinite(numPrice) || numPrice < 0) return showToast("Enter a valid price.");
    if (!Number.isFinite(numDiscount) || numDiscount < 0 || numDiscount > 100) {
      return showToast("Discount must be between 0% and 100%.");
    }

    const cleanLimit = parseAlertLimit(limit);
    const cleanSupport = priority.trim() || "Standard Support";
    const payload = {
      plan_name: cleanName,
      plan_price: numPrice,
      discount_percentage: numDiscount,
      alert_limit: cleanLimit,
      support_priority: cleanSupport,
      duration_days: 30,
      benefits: [`${numDiscount}% Fee Discount`, `${cleanLimit} Rate Alerts`, cleanSupport],
      popular: false,
      is_active: true,
    };

    if (!localStorage.getItem("zion_token")) {
      setPlans((prev) => [...prev, { _id: "plan_" + Date.now(), ...payload }]);
      setName("");
      showToast("Plan added locally.");
      return;
    }

    setAdding(true);
    try {
      const created = normalizePlan(await api.createPlan(payload));
      setPlans((prev) =>
        [...prev, created].sort((a, b) => Number(a.plan_price) - Number(b.plan_price))
      );
      setName("");
      showToast(`"${created.plan_name}" plan created and saved to MongoDB.`);
    } catch (err) {
      showToast(err.message || "Could not create plan.");
    } finally {
      setAdding(false);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: 20 }}>
            <CreditCard size={20} color="#2563eb" /> Subscription Plan Management
          </h1>
          <button
            type="button"
            disabled={saving || dirtyIds.length === 0}
            className="btn-primary"
            style={{ opacity: saving || dirtyIds.length === 0 ? 0.65 : 1 }}
            onClick={handleSaveChanges}
          >
            <Save size={15} />{" "}
            {saving
              ? "Saving..."
              : dirtyIds.length > 0
              ? `Save Changes (${dirtyIds.length})`
              : "Save Changes"}
          </button>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Plan</th>
                <th>Price (₹)</th>
                <th>Discount (%)</th>
                <th>Alert Limit</th>
                <th>Support</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {draftPlans.map((p) => (
                <tr key={p._id}>
                  <td>
                    <input
                      type="text"
                      className="input-control"
                      style={{ padding: "6px 9px", fontSize: 13 }}
                      value={p.plan_name}
                      onChange={(e) => editField(p._id, "plan_name", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      className="input-control"
                      style={{ padding: "6px 9px", fontSize: 13, width: 95 }}
                      value={p.plan_price}
                      onChange={(e) => editField(p._id, "plan_price", Number(e.target.value))}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      className="input-control"
                      style={{ padding: "6px 9px", fontSize: 13, width: 85 }}
                      value={p.discount_percentage}
                      onChange={(e) =>
                        editField(p._id, "discount_percentage", Number(e.target.value))
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="input-control"
                      style={{ padding: "6px 9px", fontSize: 13, width: 105 }}
                      value={p.alert_limit}
                      onChange={(e) => editField(p._id, "alert_limit", e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="text"
                      className="input-control"
                      style={{ padding: "6px 9px", fontSize: 13 }}
                      value={p.support_priority}
                      onChange={(e) => editField(p._id, "support_priority", e.target.value)}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className={
                        p.is_active !== false
                          ? "status-pill status-confirmed"
                          : "status-pill status-rejected"
                      }
                      onClick={() => editField(p._id, "is_active", p.is_active === false)}
                    >
                      {p.is_active !== false ? "Active" : "Inactive"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 14 }}>
          <Plus size={18} color="#2563eb" /> Add Plan Tier
        </h2>
        <form
          onSubmit={addPlan}
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(145px, 1fr))",
            gap: 12,
            alignItems: "end",
          }}
        >
          <div>
            <label className="field-label">Name</label>
            <input
              type="text"
              className="input-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Price (₹)</label>
            <input
              type="number"
              min="0"
              className="input-control"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Discount (%)</label>
            <input
              type="number"
              min="0"
              max="100"
              className="input-control"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Alert Limit</label>
            <input
              type="text"
              className="input-control"
              value={limit}
              onChange={(e) => setLimit(e.target.value)}
            />
          </div>
          <div>
            <label className="field-label">Support</label>
            <input
              type="text"
              className="input-control"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
            />
          </div>
          <button type="submit" disabled={adding} className="btn-primary" style={{ height: 40 }}>
            {adding ? "Creating..." : "+ Create Plan"}
          </button>
        </form>
      </section>
    </div>
  );
}