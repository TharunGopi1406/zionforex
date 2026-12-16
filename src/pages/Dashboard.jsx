import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  TrendingUp,
  ArrowLeftRight,
  Crown,
  BellRing,
  ClipboardList,
  Bell,
  Check,
  Star,
  PhoneCall,
  BarChart3,
  RefreshCw,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useApp } from '../shared/context/AppContext';
import { PERFORMANCE_HISTORY } from '../shared/data/mockData';
import { api } from '../shared/services/api';

export default function Dashboard() {
  const {
    currentUser,
    currencies,
    liveMeta,
    refreshLiveRates,
    watchlist,
    toggleWatchlist,
    plans,
    activePlan,
    activatePlan,
    getApplicableCharge,
    exchangeRequests,
    submitExchangeRequest,
    notifications,
    showToast,
  } = useApp();

  const [timeframe, setTimeframe] = useState('24h');
  const [chartData, setChartData] = useState(PERFORMANCE_HISTORY['24h']);
  const [chartLoading, setChartLoading] = useState(false);
  const [chartSource, setChartSource] = useState('Demo Cache');
  const [calcTab, setCalcTab] = useState('quick');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');
  const [amount, setAmount] = useState(1000);
  const [phoneInput, setPhoneInput] = useState(currentUser.phone);

  useEffect(() => {
    let cancelled = false;
    setChartLoading(true);

    api
      .getHistoricalRates(timeframe)
      .then((res) => {
        if (cancelled) return;
        if (res?.points?.length) {
          setChartData(res.points);
          setChartSource(res.fallback ? 'Offline Fallback' : 'Live · Frankfurter');
        } else {
          setChartData(PERFORMANCE_HISTORY[timeframe]);
          setChartSource('Demo Cache');
        }
      })
      .catch(() => {
        if (cancelled) return;
        setChartData(PERFORMANCE_HISTORY[timeframe]);
        setChartSource('Demo Cache');
      })
      .finally(() => {
        if (!cancelled) setChartLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [timeframe]);

  const topFour = currencies.slice(0, 4);
  const selectedFrom = currencies.find((c) => c.currency_code === fromCurrency) || currencies[0];
  const isFromInr = fromCurrency === 'INR';
  const targetObj = currencies.find((c) => c.currency_code === toCurrency) || currencies[0];
  const activeRate = isFromInr ? 1 / targetObj.current_rate : selectedFrom.current_rate;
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

  const handleSubmitEnquiry = (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) {
      showToast('Please enter a valid exchange amount.');
      return;
    }
    submitExchangeRequest({
      from_currency: fromCurrency,
      to_currency: toCurrency,
      from_amount: Number(amount),
      exchange_rate: Number(activeRate.toFixed(4)),
      service_charge: feeInfo.finalFee,
      discount_amount: feeInfo.discount,
      estimated_amount: Number(estimatedReceive.toFixed(2)),
      callback_requested: calcTab === 'callback',
      contact_phone: phoneInput,
    });
  };

  const statusClass = (status) => {
    if (status === 'Confirmed') return 'status-pill status-confirmed';
    if (status === 'Contacted') return 'status-pill status-contacted';
    return 'status-pill status-pending';
  };

  return (
    <div>
      <div className="dashboard-grid">
        <div className="dash-left">
          <section className="welcome-banner">
            <div>
              <h1>Welcome back, {currentUser.full_name.split(' ')[0]}! 👋</h1>
              <p>
                Stay updated with the latest INR exchange rates and manage your forex enquiries
                effortlessly.
              </p>
            </div>
            <div className="banner-coins">
              <div className="coin-badge" style={{ background: '#f59e0b' }}>$</div>
              <div className="coin-badge" style={{ background: '#1e3a8a' }}>€</div>
              <div className="coin-badge" style={{ background: '#eab308' }}>£</div>
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <TrendingUp size={18} color="#2563eb" /> Live Currency Rates (vs INR)
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span
                  style={{
                    fontSize: 11,
                    padding: '2px 8px',
                    borderRadius: 999,
                    background: liveMeta.isLive ? '#dcfce7' : '#f1f5f9',
                    color: liveMeta.isLive ? '#15803d' : '#64748b',
                    fontWeight: 600,
                  }}
                >
                  {liveMeta.loading ? 'Syncing...' : liveMeta.source}
                </span>
                <button
                  type="button"
                  onClick={() => refreshLiveRates(true)}
                  title="Refresh live rates"
                  style={{
                    background: 'transparent',
                    color: '#2563eb',
                    display: 'inline-flex',
                    alignItems: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <RefreshCw size={14} />
                </button>
                <Link to="/currencies" className="view-all-link">
                  View All →
                </Link>
              </div>
            </div>

            <div className="rates-grid">
              {topFour.map((c) => {
                const isUp = c.change_percent >= 0;
                const isWatched = watchlist.includes(c.currency_code);
                return (
                  <div key={c._id} className="rate-card">
                    <div className="rate-top">
                      <span className="rate-code">
                        <span>{c.flag}</span> {c.currency_code}
                      </span>
                      <button
                        onClick={() => toggleWatchlist(c.currency_code)}
                        style={{ background: 'transparent' }}
                        title="Toggle Watchlist"
                      >
                        <Star
                          size={15}
                          color={isWatched ? '#f59e0b' : '#94a3b8'}
                          fill={isWatched ? '#f59e0b' : 'none'}
                        />
                      </button>
                    </div>
                    <div className="rate-value">₹{c.current_rate.toFixed(2)}</div>
                    <div className={'rate-change ' + (isUp ? 'up' : 'down')}>
                      {isUp ? '▲' : '▼'} {isUp ? '+' : ''}
                      {c.change_percent}%
                    </div>
                    <div className="rate-hl">
                      H: ₹{c.high.toFixed(2)} &nbsp; L: ₹{c.low.toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <BarChart3 size={18} color="#2563eb" /> Currency Performance
                <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500, marginLeft: 8 }}>
                  {chartLoading ? 'Loading...' : chartSource}
                </span>
              </h2>
              <div className="tf-pills">
                {['24h', '7D', '30D', '6M', '1Y'].map((tf) => (
                  <button
                    key={tf}
                    className={'tf-pill ' + (timeframe === tf ? 'active' : '')}
                    onClick={() => setTimeframe(tf)}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 18, justifyContent: 'center', marginBottom: 8, fontSize: 12 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#2563eb' }} />
                USD/INR
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 9, height: 9, borderRadius: '50%', background: '#8b5cf6' }} />
                EUR/INR
              </span>
            </div>

            <div style={{ width: '100%', height: 220 }}>
              <ResponsiveContainer>
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="usdFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.22} />
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis domain={['auto', 'auto']} tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={42} />
                  <Tooltip
                    contentStyle={{
                      background: '#111936',
                      border: 'none',
                      borderRadius: 8,
                      color: '#fff',
                      fontSize: 12,
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="USD"
                    name="USD/INR (₹)"
                    stroke="#2563eb"
                    strokeWidth={2.5}
                    fill="url(#usdFill)"
                  />
                  <Area
                    type="monotone"
                    dataKey="EUR"
                    name="EUR/INR (₹)"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    fill="transparent"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="bottom-split">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2 className="card-title">
                    <Crown size={17} color="#f59e0b" /> Subscription Plans
                  </h2>
                  <p style={{ fontSize: 12, color: '#64748b', marginTop: 2 }}>
                    Unlock service-charge discounts & extra target-rate alerts.
                  </p>
                </div>
                <Link to="/subscriptions" className="view-all-link">
                  View Plans →
                </Link>
              </div>

              <div className="mini-plans-grid">
                {plans.map((p) => {
                  const isCurrent = activePlan._id === p._id;
                  return (
                    <div key={p._id} className={'mini-plan ' + (p.popular ? 'popular' : '')}>
                      {p.popular && <span className="popular-tag">Most Popular</span>}
                      <div>
                        <h4>{p.plan_name}</h4>
                        <div className="mini-price">
                          {p.plan_price === 0 ? 'Free' : '₹' + p.plan_price}
                          {p.plan_price > 0 && <span>/mo</span>}
                        </div>
                        <ul className="mini-perks">
                          {p.benefits.map((b) => (
                            <li key={b}>
                              <Check size={12} color="#16a34a" /> {b}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        onClick={() => activatePlan(p._id)}
                        className={
                          isCurrent
                            ? 'btn-outline'
                            : p.popular
                            ? 'btn-gold'
                            : 'btn-primary'
                        }
                        style={{ padding: '7px 8px', fontSize: 11.5 }}
                      >
                        {isCurrent ? 'Active Plan' : p.plan_price === 0 ? 'Select' : 'Subscribe'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>

            <section className="card alert-promo">
              <div>
                <div className="card-header">
                  <h2 className="card-title" style={{ color: '#5b21b6' }}>
                    <BellRing size={17} color="#7c3aed" /> Target-Rate Alerts
                  </h2>
                  <Link to="/alerts" className="view-all-link" style={{ color: '#7c3aed' }}>
                    View All →
                  </Link>
                </div>
                <p style={{ fontSize: 12.5, color: '#475569', marginBottom: 14 }}>
                  Set your desired rate and get notified the moment it is reached.
                </p>

                <ul className="mini-perks" style={{ fontSize: 12.5, gap: 8, marginBottom: 16 }}>
                  <li>
                    <Check size={14} color="#7c3aed" /> Set currency pair & target rate
                  </li>
                  <li>
                    <Check size={14} color="#7c3aed" /> Automatic rate monitoring
                  </li>
                  <li>
                    <Check size={14} color="#7c3aed" /> Instant alert for staff confirmation
                  </li>
                </ul>
              </div>

              <Link to="/alerts" className="btn-purple">
                Create Rate Alert →
              </Link>
            </section>
          </div>
        </div>

        <div className="dash-right">
          <section className="card">
            <div className="card-header" style={{ marginBottom: 10 }}>
              <h2 className="card-title">
                <ArrowLeftRight size={17} color="#2563eb" /> Exchange Enquiry
              </h2>
            </div>

            <div className="calc-tabs">
              <button
                className={'calc-tab ' + (calcTab === 'quick' ? 'active' : '')}
                onClick={() => setCalcTab('quick')}
              >
                Quick Estimate
              </button>
              <button
                className={'calc-tab ' + (calcTab === 'callback' ? 'active' : '')}
                onClick={() => setCalcTab('callback')}
              >
                With Callback
              </button>
            </div>

            <form onSubmit={handleSubmitEnquiry}>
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
                        {c.flag} {c.currency_code}
                      </option>
                    ))}
                  </select>
                </div>

                <button type="button" className="swap-btn" onClick={handleSwap} title="Swap">
                  <ArrowLeftRight size={15} />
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
                        {c.flag} {c.currency_code}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label">Amount ({fromCurrency})</label>
                <input
                  type="number"
                  min="1"
                  className="input-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>

              {calcTab === 'callback' && (
                <div style={{ marginTop: 10 }}>
                  <label className="field-label">Callback Contact Number</label>
                  <input
                    type="text"
                    className="input-control"
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                  />
                </div>
              )}

              <div className="calc-summary">
                <div>
                  <span>Est. Exchange Rate</span>
                  <strong>
                    1 {fromCurrency} = {activeRate.toFixed(2)} {toCurrency}
                  </strong>
                </div>
                <div>
                  <span>
                    Est. Service Charge ({activePlan.discount_percentage}% off)
                  </span>
                  <strong>₹{feeInfo.finalFee.toFixed(2)}</strong>
                </div>
              </div>

              <div className="estimate-box">
                <span>Estimated Total</span>
                <strong>
                  {toCurrency === 'INR' ? '₹' : ''}
                  {estimatedReceive.toLocaleString('en-IN', { maximumFractionDigits: 2 })}{' '}
                  {toCurrency !== 'INR' ? toCurrency : ''}
                </strong>
              </div>

              <p className="disclaimer-text">
                *Rates & charges are estimates. No online payment is processed—a Zion Forex
                representative will contact you to confirm final details.
              </p>

              <button type="submit" className="btn-primary" style={{ width: '100%' }}>
                Submit Exchange Request →
              </button>
            </form>
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <ClipboardList size={17} color="#2563eb" /> Recent Enquiries
              </h2>
              <Link to="/my-requests" className="view-all-link">
                View All →
              </Link>
            </div>

            <div className="list-stack">
              {exchangeRequests.slice(0, 3).map((req) => (
                <div key={req._id} className="enquiry-item">
                  <div>
                    <strong style={{ display: 'block', fontSize: 13 }}>
                      {req.from_currency} → {req.to_currency}
                    </strong>
                    <span style={{ fontSize: 11.5, color: '#64748b' }}>
                      {req.reference_number} · {req.from_amount.toLocaleString()} {req.from_currency}
                    </span>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className={statusClass(req.request_status)}>{req.request_status}</span>
                    <div style={{ fontSize: 11, color: '#94a3b8', marginTop: 3 }}>
                      {req.created_at}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="card-header">
              <h2 className="card-title">
                <Bell size={17} color="#2563eb" /> Notifications
              </h2>
              <Link to="/notifications" className="view-all-link">
                View All →
              </Link>
            </div>

            <div className="list-stack">
              {notifications.slice(0, 3).map((n) => (
                <div key={n._id} className="notif-item">
                  <div style={{ display: 'flex', gap: 8 }}>
                    <span
                      className="notif-dot"
                      style={{
                        background:
                          n.notification_type === 'alert'
                            ? '#22c55e'
                            : n.notification_type === 'kyc'
                            ? '#f59e0b'
                            : '#2563eb',
                      }}
                    />
                    <span style={{ color: '#334155', lineHeight: 1.35 }}>
                      {n.notification_message}
                    </span>
                  </div>
                  <span style={{ fontSize: 11, color: '#94a3b8', whiteSpace: 'nowrap' }}>
                    {n.time_ago}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="cta-banner">
        <div>
          <h3>Need Direct Forex Assistance or Bulk Rates?</h3>
          <p>
            Connect with a Zion Forex representative for travel forex, overseas tuition, or instant
            enquiry confirmation.
          </p>
        </div>
        <button
          className="btn-gold"
          style={{ width: 'auto', padding: '11px 20px', whiteSpace: 'nowrap' }}
          onClick={() =>
            showToast('Callback request logged! Zion Forex desk (+91-80-XXXX-XXXX) will reach out.')
          }
        >
          <PhoneCall size={15} /> Request Callback / WhatsApp
        </button>
      </section>
    </div>
  );
}