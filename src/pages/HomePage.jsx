import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  TrendingUp,
  ArrowLeftRight,
  BellRing,
  Crown,
  Headphones,
  Phone,
  Mail,
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  RefreshCw,
  ClipboardList,
  FileText,
  Globe,
  Clock,
  Lock,
  Star,
} from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import './HomePage.css';

// Swap these constants later with the client's final desk details & live base fee
const BASE_SERVICE_CHARGE_INR = 50;
const DESK_PHONE = '+91 98765 43210';
const DESK_PHONE_LINK = 'tel:+919876543210';
const DESK_EMAIL = 'support@zionforex.com';
const AED_PER_USD_PEG = 3.6725;

const CURRENCIES = [
  { code: 'INR', name: 'Indian Rupee', symbol: '₹', flag: 'IN' },
  { code: 'USD', name: 'US Dollar', symbol: '$', flag: 'US' },
  { code: 'EUR', name: 'Euro', symbol: '€', flag: 'EU' },
  { code: 'GBP', name: 'British Pound', symbol: '£', flag: 'GB' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED', flag: 'AE' },
  { code: 'SGD', name: 'Singapore Dollar', symbol: 'S$', flag: 'SG' },
  { code: 'CAD', name: 'Canadian Dollar', symbol: 'C$', flag: 'CA' },
  { code: 'AUD', name: 'Australian Dollar', symbol: 'A$', flag: 'AU' },
  { code: 'JPY', name: 'Japanese Yen', symbol: '¥', flag: 'JP' },
];

// Fallback rates (INR per 1 unit) used if the live market feed cannot be reached
const FALLBACK_RATES_TO_INR = {
  INR: 1,
  USD: 84.8,
  EUR: 88.9,
  GBP: 106.5,
  AED: 84.8 / AED_PER_USD_PEG,
  SGD: 62.7,
  CAD: 59.1,
  AUD: 53.0,
  JPY: 0.54,
};

const HERO_CODES = ['USD', 'EUR', 'GBP', 'AED'];
const BOARD_CODES = ['USD', 'EUR', 'GBP', 'AED', 'SGD', 'CAD', 'AUD', 'JPY'];

const SERVICES = [
  {
    icon: Globe,
    tone: '',
    title: 'Travel & Leisure Forex',
    text: 'Check indicative INR rates before planning international trips and submit an enquiry for desk confirmation.',
  },
  {
    icon: TrendingUp,
    tone: 'gold',
    title: 'Live Rate Monitoring',
    text: 'Track major currencies side-by-side against INR and save your frequently watched pairs in a personal Watchlist.',
  },
  {
    icon: BellRing,
    tone: 'purple',
    title: 'Target-Rate Alerts',
    text: 'Set a preferred rate and receive notifications when market rates cross your target—no auto-execution or surprises.',
  },
  {
    icon: FileText,
    tone: 'green',
    title: 'Digital KYC Vault',
    text: 'Upload and track verification documents securely inside your portal with clear approval and renewal statuses.',
  },
  {
    icon: ClipboardList,
    tone: '',
    title: 'Enquiry Tracking',
    text: 'Submit buy or sell rate enquiries and follow live staff updates from submission through desk confirmation.',
  },
  {
    icon: Headphones,
    tone: 'gold',
    title: 'Dedicated Desk Support',
    text: 'Need bulk or corporate rates? Open a support ticket inside the portal or reach the Zion Forex desk directly.',
  },
];

const PLANS = [
  {
    name: 'Basic',
    tag: 'Ideal for occasional travelers checking rates.',
    popular: false,
    perks: [
      'Live currency monitoring dashboard',
      'Personal watchlist & enquiry history',
      'Standard service charge rates',
      'Portal help & support ticketing',
    ],
  },
  {
    name: 'Silver',
    tag: 'For regular flyers needing more rate tracking.',
    popular: false,
    perks: [
      'Everything included in Basic',
      'Expanded target-rate alert slots',
      'Service charge discounts on enquiries',
      'Faster support queue updates',
    ],
  },
  {
    name: 'Gold',
    tag: 'Best balance of savings, alerts & desk speed.',
    popular: true,
    perks: [
      'Everything included in Silver',
      'Higher service charge discount tier',
      'Priority support desk handling',
      'Extra watchlist & rate-alert capacity',
    ],
  },
  {
    name: 'Platinum',
    tag: 'Built for frequent & high-volume enquirers.',
    popular: false,
    perks: [
      'Up to 15% off base service charges',
      'Top priority desk & callback support',
      'Maximum target-rate alert slots',
      'Full VIP enquiry tracking experience',
    ],
  },
];

function formatNumber(val, decimals = 2) {
  return Number(val || 0).toLocaleString('en-IN', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

export default function HomePage() {
  const { isAuthenticated } = useApp();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [ratesToInr, setRatesToInr] = useState(FALLBACK_RATES_TO_INR);
  const [rateSource, setRateSource] = useState('fallback'); // 'live' | 'fallback'
  const [rateDate, setRateDate] = useState('');
  const [loadingRates, setLoadingRates] = useState(false);

  // Quick estimator state
  const [amount, setAmount] = useState('1000');
  const [fromCode, setFromCode] = useState('USD');
  const [toCode, setToCode] = useState('INR');

  const fetchLiveRates = async () => {
    setLoadingRates(true);
    try {
      // Try Frankfurter v2 first (supports 200+ currencies including AED natively)
      const v2Res = await fetch(
        'https://api.frankfurter.dev/v2/rates?base=INR&quotes=USD,EUR,GBP,AED,SGD,CAD,AUD,JPY'
      );

      if (v2Res.ok) {
        const rows = await v2Res.json();
        if (Array.isArray(rows) && rows.length > 0) {
          const next = { ...FALLBACK_RATES_TO_INR, INR: 1 };
          let latestDate = '';
          let gotUsd = false;
          let gotAed = false;

          for (const row of rows) {
            const code = String(row?.quote || '').toUpperCase();
            if (code && row.rate > 0) {
              next[code] = 1 / row.rate;
              if (code === 'USD') gotUsd = true;
              if (code === 'AED') gotAed = true;
              if (row.date && row.date > latestDate) latestDate = row.date;
            }
          }

          if (gotUsd) {
            if (!gotAed) next.AED = next.USD / AED_PER_USD_PEG;
            setRatesToInr(next);
            setRateDate(latestDate);
            setRateSource('live');
            return;
          }
        }
      }

      // Fallback to Frankfurter v1 on api.frankfurter.dev
      const v1Res = await fetch(
        'https://api.frankfurter.dev/v1/latest?base=INR&symbols=USD,EUR,GBP,SGD,CAD,AUD,JPY'
      );
      if (!v1Res.ok) throw new Error(`Frankfurter v1 failed (${v1Res.status})`);
      const data = await v1Res.json();
      if (!data?.rates?.USD) throw new Error('Incomplete rate payload');

      const next = { ...FALLBACK_RATES_TO_INR, INR: 1 };
      for (const [code, perInr] of Object.entries(data.rates)) {
        if (perInr > 0) next[code] = 1 / perInr;
      }
      next.AED = next.USD / AED_PER_USD_PEG;

      setRatesToInr(next);
      setRateDate(data.date || '');
      setRateSource('live');
    } catch (err) {
      console.warn('HomePage live rate fetch failed:', err);
      setRateSource('fallback');
    } finally {
      setLoadingRates(false);
    }
  };

  useEffect(() => {
    fetchLiveRates();
  }, []);

  const estimate = useMemo(() => {
    const parsedAmount = Math.max(0, parseFloat(amount) || 0);
    const fromInr = ratesToInr[fromCode] || 1;
    const toInr = ratesToInr[toCode] || 1;
    const unitRate = fromInr / toInr;
    const converted = parsedAmount * unitRate;
    const feeInr = parsedAmount > 0 ? BASE_SERVICE_CHARGE_INR : 0;

    return {
      parsedAmount,
      unitRate,
      converted,
      feeInr,
      rateDecimals: unitRate < 1 ? 4 : 2,
      convertedDecimals: toCode === 'JPY' ? 0 : 2,
    };
  }, [amount, fromCode, toCode, ratesToInr]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
  };

  const handleRequestRate = () => {
    if (isAuthenticated) {
      navigate(`/exchange?from=${fromCode}`);
    } else {
      navigate('/login');
    }
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <div className="hp-page">
      {/* Sticky Navbar */}
      <header className="hp-nav">
        <div className="hp-container hp-nav-inner">
          <Link to="/" className="hp-brand">
            <div className="brand-logo" style={{ width: 40, height: 40, fontSize: 18 }}>
              ZF
            </div>
            <div>
              <div className="hp-brand-name">Zion Forex</div>
              <div className="hp-brand-sub">Exchange Smarter</div>
            </div>
          </Link>

          <nav className="hp-nav-links" aria-label="Primary">
            <a href="#rates">Live Rates</a>
            <a href="#calculator">Calculator</a>
            <a href="#services">Services</a>
            <a href="#plans">Plans</a>
            <a href="#contact">Contact</a>
          </nav>

          <div className="hp-nav-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary">
                Go to Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="hp-btn-ghost">
                  Sign In
                </Link>
                <Link to="/login?mode=register" className="btn-primary">
                  Create Account <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="hp-menu-btn"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <div className={'hp-mobile-menu ' + (mobileMenuOpen ? 'open' : '')}>
          <a href="#rates" onClick={closeMenu}>Live Rates</a>
          <a href="#calculator" onClick={closeMenu}>Calculator</a>
          <a href="#services" onClick={closeMenu}>Services</a>
          <a href="#plans" onClick={closeMenu}>Plans</a>
          <a href="#contact" onClick={closeMenu}>Contact</a>
          <div className="hp-mobile-actions">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary" onClick={closeMenu}>
                Go to Dashboard <ArrowRight size={15} />
              </Link>
            ) : (
              <>
                <Link to="/login" className="hp-btn-ghost" onClick={closeMenu}>
                  Sign In
                </Link>
                <Link to="/login?mode=register" className="btn-primary" onClick={closeMenu}>
                  Create Account <ArrowRight size={15} />
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hp-hero">
        <div className="hp-container hp-hero-grid">
          <div>
            <div className="hp-eyebrow">
              <ShieldCheck size={14} /> 2FA-Protected Forex Enquiry Portal
            </div>
            <h1>
              Track Live Rates &amp; Manage <span>Forex Enquiries</span> Without Guesswork
            </h1>
            <p className="hp-hero-copy">
              Monitor real-time INR exchange rates, estimate service charges transparently, set
              target-rate alerts, and track every currency enquiry directly with the Zion Forex
              desk—all from one secure portal.
            </p>

            <div className="hp-hero-ctas">
              <Link
                to={isAuthenticated ? '/exchange' : '/login?mode=register'}
                className="hp-btn-hero-gold"
              >
                {isAuthenticated ? 'Submit Exchange Enquiry' : 'Get Started Free'}{' '}
                <ArrowRight size={16} />
              </Link>
              <a href="#calculator" className="hp-btn-hero-outline">
                <ArrowLeftRight size={16} /> Try Rate Estimator
              </a>
            </div>

            <div className="hp-trust-row">
              <span className="hp-trust-item">
                <Lock size={14} color="#86efac" /> Email OTP 2FA Security
              </span>
              <span className="hp-trust-item">
                <CheckCircle2 size={14} color="#86efac" /> Enquiry-Only, Zero Hidden Charges
              </span>
              <span className="hp-trust-item">
                <Clock size={14} color="#86efac" /> Fast Desk Follow-Up
              </span>
            </div>
          </div>

          <div className="hp-board">
            <div className="hp-board-head">
              <div>
                <div className="hp-board-title">Today&apos;s INR Snapshot</div>
              </div>
              <span className={'hp-live-pill ' + (rateSource === 'live' ? '' : 'fallback')}>
                <span className="hp-live-dot" />
                {rateSource === 'live' ? 'Live Feed' : 'Indicative'}
              </span>
            </div>

            <div className="hp-board-list">
              {HERO_CODES.map((code) => {
                const info = CURRENCIES.find((c) => c.code === code);
                return (
                  <div className="hp-board-row" key={code}>
                    <div className="hp-board-curr">
                      <div className="hp-flag-badge">{info.flag}</div>
                      <div>
                        <div className="hp-board-code">{info.code}</div>
                        <div className="hp-board-name">{info.name}</div>
                      </div>
                    </div>
                    <div>
                      <div className="hp-board-rate">₹{formatNumber(ratesToInr[code], 2)}</div>
                      <div className="hp-board-unit">per 1 {info.code}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="hp-board-foot">
              <span>
                {rateSource === 'live' && rateDate
                  ? `Reference date: ${rateDate}`
                  : 'Sample reference rates shown'}
              </span>
              <button
                type="button"
                className="hp-refresh-btn"
                onClick={fetchLiveRates}
                disabled={loadingRates}
              >
                <RefreshCw size={12} /> {loadingRates ? 'Updating...' : 'Refresh'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Live Currency Board */}
      <section className="hp-section" id="rates">
        <div className="hp-container">
          <div className="hp-section-head">
            <div>
              <span className="hp-kicker">Market Snapshot</span>
              <h2>Live Currency Rates Against INR</h2>
              <p>
                Indicative mid-market conversion rates updated from our live feed. Sign in to add
                pairs to your watchlist and submit an enquiry for desk confirmation.
              </p>
            </div>
            <Link to={isAuthenticated ? '/currencies' : '/login'} className="hp-btn-ghost">
              <Star size={14} /> Open Full Monitor
            </Link>
          </div>

          <div className="hp-rates-grid">
            {BOARD_CODES.map((code) => {
              const info = CURRENCIES.find((c) => c.code === code);
              const decimals = code === 'JPY' ? 3 : 2;
              return (
                <div className="hp-rate-card" key={code}>
                  <div className="hp-rate-card-top">
                    <div>
                      <div className="hp-rate-code">{info.code}</div>
                      <div className="hp-rate-name">{info.name}</div>
                    </div>
                    <div className="hp-rate-symbol">{info.symbol}</div>
                  </div>
                  <div className="hp-rate-val">₹{formatNumber(ratesToInr[code], decimals)}</div>
                  <Link
                    to={isAuthenticated ? `/exchange?from=${code}` : '/login'}
                    className="hp-rate-link"
                  >
                    Enquire on {code} <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Quick Estimate Calculator */}
      <section className="hp-section alt" id="calculator">
        <div className="hp-container">
          <div className="hp-section-head">
            <div>
              <span className="hp-kicker">Quick Estimator</span>
              <h2>Estimate Your Exchange Before You Enquire</h2>
              <p>
                Preview an indicative conversion with our base service charge. Final confirmed
                rates are provided directly by the Zion Forex desk after you submit an enquiry.
              </p>
            </div>
          </div>

          <div className="hp-calc-grid">
            <div className="hp-calc-card">
              <div style={{ marginBottom: 16 }}>
                <label className="field-label" htmlFor="hp-amount">
                  Amount to Convert
                </label>
                <input
                  id="hp-amount"
                  type="number"
                  min="0"
                  step="any"
                  className="input-control"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Enter amount"
                />
              </div>

              <div className="currency-row" style={{ marginBottom: 16 }}>
                <div>
                  <label className="field-label" htmlFor="hp-from">From</label>
                  <select
                    id="hp-from"
                    className="input-control"
                    value={fromCode}
                    onChange={(e) => setFromCode(e.target.value)}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  type="button"
                  className="swap-btn"
                  onClick={handleSwap}
                  title="Swap currencies"
                  aria-label="Swap currencies"
                >
                  <ArrowLeftRight size={16} />
                </button>

                <div>
                  <label className="field-label" htmlFor="hp-to">To</label>
                  <select
                    id="hp-to"
                    className="input-control"
                    value={toCode}
                    onChange={(e) => setToCode(e.target.value)}
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <button
                type="button"
                className="btn-primary"
                style={{ width: '100%', padding: 12 }}
                onClick={handleRequestRate}
              >
                {isAuthenticated ? 'Continue to Exchange Enquiry' : 'Sign In to Request Rate'}{' '}
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="hp-calc-summary-card">
              <div>
                <div style={{ fontSize: 13, color: '#93c5fd', fontWeight: 600, marginBottom: 8 }}>
                  Indicative Breakdown
                </div>

                <div className="hp-summary-row">
                  <span>Entered Amount</span>
                  <strong>
                    {formatNumber(estimate.parsedAmount, 2)} {fromCode}
                  </strong>
                </div>

                <div className="hp-summary-row">
                  <span>Indicative Rate</span>
                  <strong>
                    1 {fromCode} = {formatNumber(estimate.unitRate, estimate.rateDecimals)}{' '}
                    {toCode}
                  </strong>
                </div>

                <div className="hp-summary-row">
                  <span>Base Service Charge</span>
                  <strong>₹{formatNumber(estimate.feeInr, 2)}</strong>
                </div>
              </div>

              <div>
                <div className="hp-summary-total">
                  <span>Estimated Conversion</span>
                  <strong>
                    {formatNumber(estimate.converted, estimate.convertedDecimals)} {toCode}
                  </strong>
                </div>
                <p className="hp-note" style={{ marginTop: 10 }}>
                  Enquiry-only portal: no online payment or automatic trade execution occurs here.
                  Active Silver, Gold, and Platinum plans apply service-charge discounts inside your
                  account.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services & How It Works */}
      <section className="hp-section" id="services">
        <div className="hp-container">
          <div className="hp-section-head center">
            <span className="hp-kicker">Platform Features</span>
            <h2>Everything Built Around Transparent Forex Enquiries</h2>
            <p>
              Designed for individual customers, staff handling enquiries, and administrators
              managing charges, plans, and KYC reviews.
            </p>
          </div>

          <div className="hp-grid-3">
            {SERVICES.map((svc) => {
              const Icon = svc.icon;
              return (
                <div className="hp-feature-card" key={svc.title}>
                  <div className={'hp-icon-box ' + svc.tone}>
                    <Icon size={21} />
                  </div>
                  <h3>{svc.title}</h3>
                  <p>{svc.text}</p>
                </div>
              );
            })}
          </div>

          <div className="hp-steps-strip">
            <div className="hp-step">
              <div className="hp-step-num">1</div>
              <div>
                <h4>Create Account &amp; Verify 2FA</h4>
                <p>Sign up in minutes with email OTP verification and submit your KYC details.</p>
              </div>
            </div>
            <div className="hp-step">
              <div className="hp-step-num">2</div>
              <div>
                <h4>Check Rates &amp; Raise Enquiry</h4>
                <p>Compare live INR pairs, estimate fees, or set a target-rate alert first.</p>
              </div>
            </div>
            <div className="hp-step">
              <div className="hp-step-num">3</div>
              <div>
                <h4>Get Confirmed by Our Desk</h4>
                <p>Track staff follow-up notifications and status updates inside My Enquiries.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Plans Preview */}
      <section className="hp-section alt" id="plans">
        <div className="hp-container">
          <div className="hp-section-head center">
            <span className="hp-kicker">Subscription Tiers</span>
            <h2>Choose a Plan That Matches Your Forex Frequency</h2>
            <p>
              Save up to 15% on base service charges, unlock additional target-rate alerts, and
              receive priority desk support.
            </p>
          </div>

          <div className="hp-plans-grid">
            {PLANS.map((plan) => (
              <div
                className={'hp-plan-card ' + (plan.popular ? 'popular' : '')}
                key={plan.name}
              >
                {plan.popular && (
                  <span className="hp-plan-badge">
                    <Crown size={11} style={{ marginRight: 4, verticalAlign: '-1px' }} />
                    Most Popular
                  </span>
                )}
                <div>
                  <h3>{plan.name}</h3>
                  <p className="hp-plan-tag">{plan.tag}</p>
                  <ul className="hp-plan-list">
                    {plan.perks.map((perk) => (
                      <li key={perk}>
                        <CheckCircle2
                          size={15}
                          color={plan.popular ? '#d97706' : '#16a34a'}
                          style={{ flexShrink: 0, marginTop: 1 }}
                        />
                        <span>{perk}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={isAuthenticated ? '/subscriptions' : '/login?mode=register'}
                  className={plan.popular ? 'btn-gold' : 'btn-outline'}
                >
                  {isAuthenticated ? 'View Live Pricing' : `Explore ${plan.name}`}
                </Link>
              </div>
            ))}
          </div>

          <p className="hp-plan-foot-note">
            Current tier pricing and exact fee discounts are managed dynamically inside the Zion
            Forex portal.
          </p>
        </div>
      </section>

      {/* Direct Desk CTA */}
      <section className="hp-section" id="contact">
        <div className="hp-container">
          <div className="hp-cta-box">
            <div>
              <h2>Need Direct Forex Assistance or Bulk Rates?</h2>
              <p>
                Speak with the Zion Forex desk for high-value travel, overseas tuition, or
                corporate currency enquiries before raising your portal request.
              </p>
            </div>
            <div className="hp-cta-actions">
              <a href={DESK_PHONE_LINK} className="hp-btn-hero-gold">
                <Phone size={15} /> {DESK_PHONE}
              </a>
              <a href={`mailto:${DESK_EMAIL}`} className="hp-btn-hero-outline">
                <Mail size={15} /> Email Desk
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="hp-footer">
        <div className="hp-container">
          <div className="hp-footer-grid">
            <div className="hp-brand">
              <div className="brand-logo" style={{ width: 38, height: 38, fontSize: 16 }}>
                ZF
              </div>
              <div>
                <div className="hp-brand-name" style={{ color: '#ffffff' }}>
                  Zion Forex
                </div>
                <div className="hp-brand-sub">Integrated Forex Management System</div>
              </div>
            </div>

            <div className="hp-footer-links">
              <a href="#rates">Live Rates</a>
              <a href="#calculator">Calculator</a>
              <a href="#services">Services</a>
              <a href="#plans">Plans</a>
              <Link to={isAuthenticated ? '/dashboard' : '/login'}>
                {isAuthenticated ? 'Open Dashboard' : 'Client Login'}
              </Link>
            </div>
          </div>

          <div className="hp-footer-bottom">
            <span>© {new Date().getFullYear()} Zion Forex. All rights reserved.</span>
            <span>Indicative rates shown for enquiry purposes only. No live online execution.</span>
          </div>
        </div>
      </footer>
    </div>
  );
}