import { useState, useEffect } from 'react';
import { Sliders, Save } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import { api } from '../shared/services/api';

export default function AdminChargesPage() {
  const { serviceCharges, setServiceCharges, plans, showToast } = useApp();
  const currentCharge = serviceCharges[0] || {
    _id: 'chg_001',
    charge_name: 'Standard Forex Processing Fee',
    charge_type: 'flat',
    charge_value: 50,
  };

  const [chargeName, setChargeName] = useState(currentCharge.charge_name);
  const [chargeType, setChargeType] = useState(currentCharge.charge_type);
  const [chargeValue, setChargeValue] = useState(currentCharge.charge_value);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setChargeName(currentCharge.charge_name || 'Standard Forex Processing Fee');
    setChargeType(currentCharge.charge_type || 'flat');
    setChargeValue(currentCharge.charge_value ?? 50);
  }, [
    currentCharge._id,
    currentCharge.charge_name,
    currentCharge.charge_type,
    currentCharge.charge_value,
  ]);

  const handleSave = async (e) => {
    e.preventDefault();
    const numericVal = Number(chargeValue);
    if (!Number.isFinite(numericVal) || numericVal < 0) {
      showToast('Please enter a valid non-negative charge value.');
      return;
    }
    if (chargeType === 'percentage' && numericVal > 100) {
      showToast('Percentage charge cannot exceed 100%.');
      return;
    }

    const payload = {
      _id: currentCharge._id,
      charge_name: chargeName.trim() || 'Standard Forex Processing Fee',
      charge_type: chargeType,
      charge_value: numericVal,
    };

    if (!localStorage.getItem('zion_token')) {
      setServiceCharges([{ ...currentCharge, ...payload }]);
      showToast('Service charge rule updated locally.');
      return;
    }

    setSaving(true);
    try {
      const saved = await api.updateServiceCharge(payload);
      setServiceCharges([saved]);
      showToast('Service charge rule saved to MongoDB and synced across calculators.');
    } catch (err) {
      showToast(err.message || 'Could not save service charge rule.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        <section className="card">
          <div className="card-header">
            <div>
              <h1 className="card-title" style={{ fontSize: 20 }}>
                <Sliders size={20} color="#2563eb" /> Service Charge Management
              </h1>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                Configure the base service fee applied to exchange enquiries before subscription
                discounts.
              </p>
            </div>
          </div>

          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div>
              <label className="field-label">Charge Rule Name</label>
              <input
                type="text"
                className="input-control"
                value={chargeName}
                onChange={(e) => setChargeName(e.target.value)}
              />
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label className="field-label">Charge Type</label>
                <select
                  className="input-control"
                  value={chargeType}
                  onChange={(e) => setChargeType(e.target.value)}
                >
                  <option value="flat">Flat Fee (₹)</option>
                  <option value="percentage">Percentage (% of INR value)</option>
                </select>
              </div>

              <div>
                <label className="field-label">
                  Charge Value ({chargeType === 'percentage' ? '%' : '₹'})
                </label>
                <input
                  type="number"
                  min="0"
                  max={chargeType === 'percentage' ? '100' : undefined}
                  step="any"
                  className="input-control"
                  value={chargeValue}
                  onChange={(e) => setChargeValue(e.target.value)}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="btn-primary"
              style={{ width: 'fit-content', opacity: saving ? 0.75 : 1 }}
            >
              <Save size={15} /> {saving ? 'Saving...' : 'Save Service Charge Rule'}
            </button>
          </form>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 12 }}>
            Plan Discount Preview
          </h2>
          <p style={{ fontSize: 12.5, color: '#64748b', marginBottom: 12 }}>
            Customers receive their active subscription tier discount on top of this base charge:
          </p>
          <div className="list-stack">
            {plans.map((p) => {
              const baseVal = Number(chargeValue || 0);
              const discounted = baseVal - (baseVal * p.discount_percentage) / 100;
              return (
                <div key={p._id} className="enquiry-item">
                  <div>
                    <strong>{p.plan_name}</strong>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>
                      {p.discount_percentage}% discount
                    </div>
                  </div>
                  <strong>
                    {chargeType === 'percentage'
                      ? discounted.toFixed(2) + '%'
                      : '₹' + discounted.toFixed(2)}
                  </strong>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}