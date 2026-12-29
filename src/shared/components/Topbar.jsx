import { useState, useEffect, useRef, useMemo } from 'react';
import { Search, Bell, TrendingUp, ClipboardList, Users, Compass, X, Menu } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const CUSTOMER_PAGES = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Currency Monitoring', path: '/currencies' },
  { label: 'My Watchlist', path: '/watchlist' },
  { label: 'Exchange Enquiry', path: '/exchange' },
  { label: 'My Enquiries', path: '/my-requests' },
  { label: 'Subscriptions', path: '/subscriptions' },
  { label: 'Target-Rate Alerts', path: '/alerts' },
  { label: 'Notifications', path: '/notifications' },
  { label: 'Profile & KYC Vault', path: '/profile' },
  { label: 'Help & Support', path: '/support' },
];

export default function Topbar({ onMenuClick = () => {} }) {
  const {
    currentUser,
    unreadCount,
    searchQuery,
    setSearchQuery,
    currencies = [],
    exchangeRequests = [],
    users = [],
  } = useApp();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  const fullName = currentUser?.full_name || 'User';
  const role = currentUser?.role || 'customer';
  const isCustomer = role === 'customer';

  const initials = fullName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const q = searchQuery.trim().toLowerCase();

  const results = useMemo(() => {
    if (!q) return { currencies: [], enquiries: [], users: [], pages: [] };

    const matchedCurrencies = currencies
      .filter(
        (c) =>
          String(c.currency_code || '').toLowerCase().includes(q) ||
          String(c.currency_name || '').toLowerCase().includes(q)
      )
      .slice(0, 5);

    const matchedEnquiries = exchangeRequests
      .filter((r) =>
        [
          r.reference_number,
          r.from_currency,
          r.to_currency,
          r.customer_name,
          r.request_status,
          r.purpose_notes,
          r.notes,
        ]
          .join(' ')
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 5);

    const matchedUsers = isCustomer
      ? []
      : users
          .filter((u) =>
            [u.full_name, u.email, u.customer_id, u.phone, u.role]
              .join(' ')
              .toLowerCase()
              .includes(q)
          )
          .slice(0, 5);

    const matchedPages = isCustomer
      ? CUSTOMER_PAGES.filter((p) => p.label.toLowerCase().includes(q)).slice(0, 4)
      : [];

    return {
      currencies: matchedCurrencies,
      enquiries: matchedEnquiries,
      users: matchedUsers,
      pages: matchedPages,
    };
  }, [q, currencies, exchangeRequests, users, isCustomer]);

  const totalMatches =
    results.currencies.length +
    results.enquiries.length +
    results.users.length +
    results.pages.length;

  const goCurrency = (code) => {
    setOpen(false);
    if (isCustomer) {
      navigate(`/exchange?from=${code}`);
    } else {
      setSearchQuery(code);
    }
  };

  const goEnquiry = (refNo) => {
    setOpen(false);
    setSearchQuery(refNo || searchQuery);
    if (isCustomer) {
      navigate('/my-requests');
    }
  };

  const goUser = (u) => {
    setOpen(false);
    setSearchQuery(u.customer_id || u.email || u.full_name);
  };

  const goPage = (path) => {
    setOpen(false);
    setSearchQuery('');
    navigate(path);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'Enter' && q) {
      e.preventDefault();
      if (results.currencies.length) goCurrency(results.currencies[0].currency_code);
      else if (results.enquiries.length) goEnquiry(results.enquiries[0].reference_number);
      else if (results.pages.length) goPage(results.pages[0].path);
      else if (results.users.length) goUser(results.users[0]);
    }
  };

  const itemStyle = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    padding: '8px 10px',
    borderRadius: 8,
    background: 'transparent',
    border: 'none',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: 13,
    color: '#0f172a',
  };

  const sectionLabelStyle = {
    fontSize: 11,
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#64748b',
    padding: '6px 10px 4px',
    display: 'flex',
    alignItems: 'center',
    gap: 5,
  };

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-toggle-btn"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>

        <div className="search-box" ref={boxRef} style={{ position: 'relative' }}>
          <Search size={16} color="#64748b" style={{ flexShrink: 0 }} />
          <input
            type="text"
            placeholder="Search currencies, enquiries..."
            value={searchQuery}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setOpen(false);
              }}
              title="Clear search"
              style={{
                background: 'transparent',
                border: 'none',
                color: '#94a3b8',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                padding: 2,
              }}
            >
              <X size={14} />
            </button>
          )}

          {open && q && (
            <div
              className="search-dropdown"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                left: 0,
                width: 'min(360px, calc(100vw - 32px))',
                maxHeight: 380,
                overflowY: 'auto',
                background: '#ffffff',
                border: '1px solid #e2e8f0',
                borderRadius: 12,
                boxShadow: '0 12px 28px rgba(15, 23, 42, 0.14)',
                padding: 6,
                zIndex: 1000,
              }}
            >
              {totalMatches === 0 ? (
                <div style={{ padding: '14px 12px', fontSize: 13, color: '#64748b', textAlign: 'center' }}>
                  No results for &ldquo;{searchQuery.trim()}&rdquo;
                </div>
              ) : (
                <>
                  {results.currencies.length > 0 && (
                    <div>
                      <div style={sectionLabelStyle}>
                        <TrendingUp size={12} /> Currencies
                      </div>
                      {results.currencies.map((c) => (
                        <button
                          key={c._id || c.currency_code}
                          type="button"
                          style={itemStyle}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          onClick={() => goCurrency(c.currency_code)}
                        >
                          <span>
                            <strong>
                              {c.flag} {c.currency_code}
                            </strong>{' '}
                            <span style={{ color: '#64748b', fontSize: 12 }}>— {c.currency_name}</span>
                          </span>
                          <span style={{ fontWeight: 600, fontSize: 12, color: '#2563eb' }}>
                            ₹{Number(c.current_rate || 0).toFixed(2)}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.enquiries.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <div style={sectionLabelStyle}>
                        <ClipboardList size={12} /> Enquiries
                      </div>
                      {results.enquiries.map((r) => (
                        <button
                          key={r._id || r.reference_number}
                          type="button"
                          style={itemStyle}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          onClick={() => goEnquiry(r.reference_number)}
                        >
                          <span>
                            <strong>{r.reference_number}</strong>{' '}
                            <span style={{ color: '#64748b', fontSize: 12 }}>
                              {r.from_currency} → {r.to_currency}
                            </span>
                          </span>
                          <span style={{ fontSize: 11, fontWeight: 600, color: '#475569' }}>
                            {r.request_status}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.users.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <div style={sectionLabelStyle}>
                        <Users size={12} /> Accounts
                      </div>
                      {results.users.map((u) => (
                        <button
                          key={u._id || u.email}
                          type="button"
                          style={itemStyle}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          onClick={() => goUser(u)}
                        >
                          <span>
                            <strong>{u.full_name}</strong>{' '}
                            <span style={{ color: '#64748b', fontSize: 12 }}>
                              {u.customer_id ? `${u.customer_id} · ` : ''}
                              {u.email}
                            </span>
                          </span>
                          <span style={{ fontSize: 11, textTransform: 'capitalize', color: '#475569' }}>
                            {u.role}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  {results.pages.length > 0 && (
                    <div style={{ marginTop: 4 }}>
                      <div style={sectionLabelStyle}>
                        <Compass size={12} /> Pages
                      </div>
                      {results.pages.map((p) => (
                        <button
                          key={p.path}
                          type="button"
                          style={itemStyle}
                          onMouseEnter={(e) => (e.currentTarget.style.background = '#f1f5f9')}
                          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          onClick={() => goPage(p.path)}
                        >
                          <span>{p.label}</span>
                          <span style={{ fontSize: 11, color: '#2563eb' }}>Open →</span>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="topbar-right">
        <Link to="/notifications" className="icon-btn" title="Notifications">
          <Bell size={18} />
          {unreadCount > 0 && <span className="icon-dot" />}
        </Link>

        <Link to="/profile" className="user-pill">
          <div className="avatar">{initials}</div>
          <div className="user-meta">
            <span className="user-name">{fullName}</span>
            <span className="user-role-tag">{role}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}