import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeftRight, CheckCircle2, ClipboardList } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function ExchangePage() {
  const { currentUser, currencies, activePlan, getApplicableCharge, submitExchangeRequest, showToast } =
    useApp();
  const [searchParams] = useSearchParams();

  const initialFromParam = searchParams.get('from');
  const validInitialFrom =
    initialFromParam && currencies.some((c) => c.currency_code === initialFromParam)
      ? initialFromParam
      : 'USD';

  const [fromCurrency, setFromCurrency] = useState(validInitialFrom);
  const [toCurrency, setToCurrency] = useState(validInitialFrom === 'INR' ? 'USD' : 'INR');
  const [amount, setAmount] = useState(1000);
  const [callbackRequested, setCallbackRequested] = useState(true);
  const [contactPhone, setContactPhone] = useState(currentUser ? currentUser.phone : '');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmitted, setLastSubmitted] = useState(null);

  useEffect(() => {
    if (currentUser && currentUser.phone && !contactPhone) {
      setContactPhone(currentUser.phone);
    }
  }, [currentUser, contactPhone]);

  const selectedFrom =
    currencies.find((c) => c.currency_code === fromCurrency) ||
    currencies[0] || { current_rate: 1 };
  const isFromInr = fromCurrency === 'INR';
  const targetObj =
    currencies.find((c) => c.currency_code === toCurrency) ||
    currencies[0] || { current_rate: 1 };
  const activeRate = isFromInr
    ? 1 / (Number(targetObj.current_rate) || 1)
    : Number(selectedFrom.current_rate || 1);
  const grossConverted = Number(amount || 0) * activeRate;
  const feeInfo = getApplicableCharge(isFromInr ? Number(amount || 0) : grossConverted);
  const estimatedReceive = Math.max(
    0,
    isFromInr ? grossConverted : grossConverted - feeInfo.finalFee
  );

  const handleSwap = () => {
    const prevFrom = fromCurrency;
    setFromCurrency(toCurrency);
    setToCurrency(prevFrom);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      showToast('Please enter a valid amount greater than 0.');
      return;
    }
    if (callbackRequested && !contactPhone.trim()) {
      showToast('Please enter a callback contact number.');
      return;
    }

    const finalEstimated = Number(estimatedReceive.toFixed(2));
    const finalNetFee = Number(feeInfo.finalFee || 0);
    const finalDiscount = Number(feeInfo.discount || 0);
    const finalBaseFee = Number(feeInfo.rawFee ?? finalNetFee + finalDiscount);

    setSubmitting(true);
    try {
      const created = await submitExchangeRequest({
        from_currency: fromCurrency,
        to_currency: toCurrency,
        from_amount: Number(amount),
        applied_rate: Number(activeRate.toFixed(4)),
        base_fee: Number(finalBaseFee.toFixed(2)),
        discount_amount: Number(finalDiscount.toFixed(2)),
        net_fee: Number(finalNetFee.toFixed(2)),
        estimated_inr: isFromInr ? Number(amount) : finalEstimated,
        exchange_rate: Number(activeRate.toFixed(4)),
        service_charge: Number(finalNetFee.toFixed(2)),
        estimated_amount: finalEstimated,
        callback_requested: callbackRequested,
        contact_phone: callbackRequested ? contactPhone.trim() : '',
        notes: notes.trim(),
        purpose_notes: notes.trim(),
      });

      if (created) {
        setLastSubmitted(created);
        setNotes('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        <section className="card">
          <div className="card-header">
            <div>
              <h1 className="card-title" style={{ fontSize: 20 }}>
                <ArrowLeftRight size={20} color="#2563eb" /> Exchange Calculator & Enquiry Review
              </h1>
              <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                Enquiry-only estimation tool. No online payments or live trades occur in-app.
              </p>
            </div>
            <Link to="/my-requests" className="view-all-link">
              <ClipboardList size={15} /> My Enquiries →
            </Link>
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="currency-row">
              <div>
                <label className="field-label">From Currency</label>
                <select
                  className="input-control"
                  value={fromCurrency}
                  onChange={(e) => {
                    const val = e.target.value;
                    setFromCurrency(val);
                    if (val !== 'INR') setToCurrency('INR');
                    else if (toCurrency === 'INR') setToCurrency('USD');
                  }}
                >
                  <option value="INR">🇮🇳 INR</option>
                  {currencies.map((c) => (
                    <option key={c._id} value={c.currency_code}>
                      {c.flag} {c.currency_code} — {c.currency_name}
                    </option>
                  ))}
                </select>
              </div>

              <button type="button" className="swap-btn" onClick={handleSwap} title="Swap Currencies">
                <ArrowLeftRight size={16} />
              </button>

              <div>
                <label className="field-label">To Currency</label>
                <select
                  className="input-control"
                  value={toCurrency}
                  onChange={(e) => {
                    const val = e.target.value;
                    setToCurrency(val);
                    if (val !== 'INR') setFromCurrency('INR');
                    else if (fromCurrency === 'INR') setFromCurrency('USD');
                  }}
                >
                  <option value="INR">🇮🇳 INR</option>
                  {currencies.map((c) => (
                    <option key={c._id} value={c.currency_code}>
                      {c.flag} {c.currency_code} — {c.currency_name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label className="field-label">Amount ({fromCurrency})</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  className="input-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Callback Phone Number</label>
                <input
                  type="tel"
                  className="input-control"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                />
              </div>
            </div>

            <div>
              <label className="field-label">Purpose / Notes (Optional)</label>
              <input
                type="text"
                className="input-control"
                placeholder="e.g., Overseas tuition, leisure travel, branch pickup..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                fontSize: 13,
                color: '#334155',
                cursor: 'pointer',
              }}
            >
              <input
                type="checkbox"
                checked={callbackRequested}
                onChange={(e) => setCallbackRequested(e.target.checked)}
              />
              Request a callback from a Zion Forex representative to confirm final details
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary"
              style={{ padding: 12, opacity: submitting ? 0.75 : 1 }}
            >
              {submitting ? 'Submitting...' : 'Submit Exchange Request →'}
            </button>
          </form>
        </section>

        {lastSubmitted && (
          <section className="card" style={{ borderColor: '#86efac', background: '#f0fdf4' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
              <CheckCircle2 size={20} color="#16a34a" />
              <h3 style={{ fontSize: 16, color: '#14532d' }}>
                Enquiry Logged — {lastSubmitted.reference_number}
              </h3>
            </div>
            <p style={{ fontSize: 13, color: '#166534', marginBottom: 12 }}>
              {Number(lastSubmitted.from_amount ?? 0).toLocaleString()} {lastSubmitted.from_currency}{' '}
              →{' '}
              {Number(
                lastSubmitted.estimated_amount ?? lastSubmitted.estimated_inr ?? 0
              ).toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
              {lastSubmitted.to_currency} (Status: <strong>{lastSubmitted.request_status}</strong>).
              No online payment was taken; our staff will follow up offline.
            </p>
            <Link to="/my-requests" className="view-all-link">
              View All My Enquiries →
            </Link>
          </section>
        )}
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            Estimate Breakdown
          </h2>

          <div className="list-stack" style={{ fontSize: 13 }}>
            <div className="enquiry-item">
              <span style={{ color: '#64748b' }}>Indicative Rate</span>
              <strong>
                1 {fromCurrency} = {activeRate.toFixed(2)} {toCurrency}
              </strong>
            </div>
            <div className="enquiry-item">
              <span style={{ color: '#64748b' }}>Active Plan</span>
              <span className="status-pill status-pending">
                {activePlan.plan_name} ({activePlan.discount_percentage}% off)
              </span>
            </div>
            <div className="enquiry-item">
              <span style={{ color: '#64748b' }}>Base Processing Fee</span>
              <span>₹{feeInfo.rawFee.toFixed(2)}</span>
            </div>
            <div className="enquiry-item">
              <span style={{ color: '#64748b' }}>Plan Discount</span>
              <span style={{ color: '#16a34a', fontWeight: 600 }}>
                -₹{feeInfo.discount.toFixed(2)}
              </span>
            </div>
            <div className="enquiry-item">
              <span style={{ color: '#64748b' }}>Est. Service Charge</span>
              <strong>₹{feeInfo.finalFee.toFixed(2)}</strong>
            </div>
          </div>

          <div className="estimate-box" style={{ marginTop: 14 }}>
            <span>Estimated Total</span>
            <strong>
              {toCurrency === 'INR' ? '₹' : ''}
              {estimatedReceive.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
              {toCurrency !== 'INR' ? toCurrency : ''}
            </strong>
          </div>

          <p className="disclaimer-text">
            *Indicative estimate only. Final rates, applicable charges, and documentation are
            confirmed directly by a Zion Forex representative.
          </p>
        </section>
      </div>
    </div>
  );
}