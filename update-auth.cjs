const fs = require('fs');
const path = require('path');

const files = {
  'src/shared/data/mockData.js': `export const DEMO_USERS = [
  {
    _id: 'usr_cust_001',
    full_name: 'Priya Sharma',
    email: 'priya@zionforex.com',
    password: 'password123',
    phone: '+91 98450 12345',
    role: 'customer',
    account_status: 'active',
    verification_status: 'approved',
    two_fa_enabled: true,
  },
  {
    _id: 'usr_emp_001',
    full_name: 'Rohan Nair',
    email: 'employee@zionforex.com',
    password: 'password123',
    phone: '+91 98450 22222',
    role: 'employee',
    account_status: 'active',
    verification_status: 'approved',
    two_fa_enabled: true,
  },
  {
    _id: 'usr_adm_001',
    full_name: 'Arjun Menon',
    email: 'admin@zionforex.com',
    password: 'password123',
    phone: '+91 98450 99999',
    role: 'admin',
    account_status: 'active',
    verification_status: 'approved',
    two_fa_enabled: true,
  },
];

export const INITIAL_USER = DEMO_USERS[0];

export const INITIAL_CURRENCIES = [
  {
    _id: 'cur_usd',
    currency_code: 'USD',
    currency_name: 'US Dollar',
    symbol: '$',
    flag: '🇺🇸',
    current_rate: 85.12,
    open: 84.85,
    close: 84.85,
    high: 85.5,
    low: 84.6,
    change_percent: 0.32,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_eur',
    currency_code: 'EUR',
    currency_name: 'Euro',
    symbol: '€',
    flag: '🇪🇺',
    current_rate: 99.45,
    open: 99.24,
    close: 99.24,
    high: 99.8,
    low: 98.9,
    change_percent: 0.21,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_gbp',
    currency_code: 'GBP',
    currency_name: 'British Pound',
    symbol: '£',
    flag: '🇬🇧',
    current_rate: 108.2,
    open: 108.33,
    close: 108.33,
    high: 108.7,
    low: 107.5,
    change_percent: -0.12,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_aed',
    currency_code: 'AED',
    currency_name: 'UAE Dirham',
    symbol: 'د.إ',
    flag: '🇦🇪',
    current_rate: 23.18,
    open: 23.17,
    close: 23.17,
    high: 23.3,
    low: 23.1,
    change_percent: 0.05,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_aud',
    currency_code: 'AUD',
    currency_name: 'Australian Dollar',
    symbol: 'A$',
    flag: '🇦🇺',
    current_rate: 55.4,
    open: 55.1,
    close: 55.1,
    high: 55.75,
    low: 54.95,
    change_percent: 0.54,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_cad',
    currency_code: 'CAD',
    currency_name: 'Canadian Dollar',
    symbol: 'C$',
    flag: '🇨🇦',
    current_rate: 60.85,
    open: 61.0,
    close: 61.0,
    high: 61.15,
    low: 60.6,
    change_percent: -0.25,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
  {
    _id: 'cur_sgd',
    currency_code: 'SGD',
    currency_name: 'Singapore Dollar',
    symbol: 'S$',
    flag: '🇸🇬',
    current_rate: 63.45,
    open: 63.2,
    close: 63.2,
    high: 63.7,
    low: 63.05,
    change_percent: 0.39,
    source: 'Demo Feed (RBI Reference)',
    last_updated: '2026-12-06T13:30:00Z',
  },
];

export const PERFORMANCE_HISTORY = {
  '24h': [
    { label: '12AM', USD: 84.85, EUR: 99.1 },
    { label: '4AM', USD: 85.05, EUR: 99.22 },
    { label: '8AM', USD: 84.95, EUR: 99.18 },
    { label: '12PM', USD: 85.1, EUR: 99.3 },
    { label: '4PM', USD: 85.35, EUR: 99.4 },
    { label: '8PM', USD: 85.12, EUR: 99.45 },
  ],
  '7D': [
    { label: 'Mon', USD: 84.4, EUR: 98.7 },
    { label: 'Tue', USD: 84.65, EUR: 98.95 },
    { label: 'Wed', USD: 84.55, EUR: 99.05 },
    { label: 'Thu', USD: 84.9, EUR: 99.2 },
    { label: 'Fri', USD: 85.05, EUR: 99.32 },
    { label: 'Sat', USD: 85.12, EUR: 99.45 },
  ],
  '30D': [
    { label: 'Wk 1', USD: 83.9, EUR: 98.1 },
    { label: 'Wk 2', USD: 84.3, EUR: 98.6 },
    { label: 'Wk 3', USD: 84.75, EUR: 99.0 },
    { label: 'Wk 4', USD: 85.12, EUR: 99.45 },
  ],
  '6M': [
    { label: 'Jul', USD: 83.4, EUR: 97.2 },
    { label: 'Aug', USD: 83.75, EUR: 97.9 },
    { label: 'Sep', USD: 84.05, EUR: 98.4 },
    { label: 'Oct', USD: 84.45, EUR: 98.8 },
    { label: 'Nov', USD: 84.8, EUR: 99.15 },
    { label: 'Dec', USD: 85.12, EUR: 99.45 },
  ],
  '1Y': [
    { label: 'Q1', USD: 82.9, EUR: 96.4 },
    { label: 'Q2', USD: 83.5, EUR: 97.3 },
    { label: 'Q3', USD: 84.2, EUR: 98.5 },
    { label: 'Q4', USD: 85.12, EUR: 99.45 },
  ],
};

export const INITIAL_SUBSCRIPTION_PLANS = [
  {
    _id: 'plan_basic',
    plan_name: 'Basic',
    plan_price: 0,
    discount_percentage: 0,
    alert_limit: 2,
    support_priority: 'Standard Support',
    duration_days: 30,
    benefits: ['0% Fee Discount', '2 Rate Alerts', 'Standard Support'],
    is_active: true,
  },
  {
    _id: 'plan_silver',
    plan_name: 'Silver',
    plan_price: 199,
    discount_percentage: 5,
    alert_limit: 5,
    support_priority: 'Fast Support',
    duration_days: 30,
    benefits: ['5% Fee Discount', '5 Rate Alerts', 'Fast Support'],
    is_active: true,
  },
  {
    _id: 'plan_gold',
    plan_name: 'Gold',
    plan_price: 499,
    discount_percentage: 10,
    alert_limit: 15,
    support_priority: 'Priority Support',
    duration_days: 30,
    popular: true,
    benefits: ['10% Fee Discount', '15 Rate Alerts', 'Priority Support'],
    is_active: true,
  },
  {
    _id: 'plan_platinum',
    plan_name: 'Platinum',
    plan_price: 999,
    discount_percentage: 15,
    alert_limit: 'Unlimited',
    support_priority: 'Dedicated Desk',
    duration_days: 30,
    benefits: ['15% Fee Discount', 'Unlimited Alerts', 'Dedicated Desk'],
    is_active: true,
  },
];

export const INITIAL_SERVICE_CHARGES = [
  {
    _id: 'chg_001',
    charge_name: 'Standard Forex Processing Fee',
    charge_type: 'flat',
    charge_value: 50,
  },
];

export const INITIAL_EXCHANGE_REQUESTS = [
  {
    _id: 'req_101',
    reference_number: 'ZF-2026-101',
    user_id: 'usr_cust_001',
    customer_name: 'Priya Sharma',
    contact_phone: '+91 98450 12345',
    from_currency: 'USD',
    to_currency: 'INR',
    from_amount: 1000,
    exchange_rate: 85.12,
    service_charge: 50,
    discount_amount: 0,
    estimated_amount: 85070,
    callback_requested: true,
    request_status: 'Confirmed',
    created_at: 'Nov 16, 2026',
  },
  {
    _id: 'req_102',
    reference_number: 'ZF-2026-102',
    user_id: 'usr_cust_001',
    customer_name: 'Priya Sharma',
    contact_phone: '+91 98450 12345',
    from_currency: 'EUR',
    to_currency: 'INR',
    from_amount: 500,
    exchange_rate: 99.45,
    service_charge: 50,
    discount_amount: 0,
    estimated_amount: 49675,
    callback_requested: true,
    request_status: 'Pending Review',
    created_at: 'Nov 15, 2026',
  },
  {
    _id: 'req_103',
    reference_number: 'ZF-2026-103',
    user_id: 'usr_cust_001',
    customer_name: 'Priya Sharma',
    contact_phone: '+91 98450 12345',
    from_currency: 'GBP',
    to_currency: 'INR',
    from_amount: 700,
    exchange_rate: 108.2,
    service_charge: 50,
    discount_amount: 0,
    estimated_amount: 75690,
    callback_requested: false,
    request_status: 'Contacted',
    created_at: 'Nov 14, 2026',
  },
];

export const INITIAL_ALERTS = [
  {
    _id: 'alrt_001',
    user_id: 'usr_cust_001',
    from_currency: 'USD',
    to_currency: 'INR',
    amount: 1500,
    target_rate: 85.0,
    alert_condition: 'above',
    expiry_date: '2026-12-30',
    alert_status: 'triggered',
  },
  {
    _id: 'alrt_002',
    user_id: 'usr_cust_001',
    from_currency: 'EUR',
    to_currency: 'INR',
    amount: 800,
    target_rate: 98.5,
    alert_condition: 'below',
    expiry_date: '2026-12-25',
    alert_status: 'active',
  },
];

export const INITIAL_NOTIFICATIONS = [
  {
    _id: 'not_001',
    user_id: 'usr_cust_001',
    alert_id: 'alrt_001',
    notification_message: 'Your target rate for USD/INR (₹85.00) has been reached!',
    notification_type: 'alert',
    is_read: false,
    time_ago: '2m ago',
  },
  {
    _id: 'not_002',
    user_id: 'usr_cust_001',
    alert_id: null,
    notification_message: 'Subscription renewal reminder for your active plan.',
    notification_type: 'subscription',
    is_read: false,
    time_ago: '1h ago',
  },
  {
    _id: 'not_003',
    user_id: 'usr_cust_001',
    alert_id: null,
    notification_message: 'KYC verification approved for Passport document.',
    notification_type: 'kyc',
    is_read: false,
    time_ago: '3h ago',
  },
];
`,

  'src/shared/context/AppContext.jsx': `import { createContext, useContext, useState } from 'react';
import {
  DEMO_USERS,
  INITIAL_CURRENCIES,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_SERVICE_CHARGES,
  INITIAL_EXCHANGE_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppContext = createContext();

function getSavedUser() {
  try {
    const raw = localStorage.getItem('zion_forex_user');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function AppProvider({ children }) {
  const [users, setUsers] = useState(DEMO_USERS);
  const [currentUser, setCurrentUser] = useState(getSavedUser);
  const [currencies, setCurrencies] = useState(INITIAL_CURRENCIES);
  const [watchlist, setWatchlist] = useState(['USD', 'EUR', 'GBP']);
  const [plans, setPlans] = useState(INITIAL_SUBSCRIPTION_PLANS);
  const [activePlanId, setActivePlanId] = useState('plan_basic');
  const [serviceCharges, setServiceCharges] = useState(INITIAL_SERVICE_CHARGES);
  const [exchangeRequests, setExchangeRequests] = useState(INITIAL_EXCHANGE_REQUESTS);
  const [rateAlerts, setRateAlerts] = useState(INITIAL_ALERTS);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState('');

  const isAuthenticated = Boolean(currentUser);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const verifyCredentials = (email, password) => {
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );
    if (!found) {
      return { ok: false, error: 'Invalid email or password.' };
    }
    if (found.account_status === 'suspended') {
      return { ok: false, error: 'This account is suspended. Please contact Zion Forex support.' };
    }
    const otpCode = String(Math.floor(100000 + Math.random() * 900000));
    return { ok: true, user: found, requires2FA: found.two_fa_enabled, otpCode };
  };

  const completeLogin = (user) => {
    setCurrentUser(user);
    try {
      localStorage.setItem('zion_forex_user', JSON.stringify(user));
    } catch {
      // ignore storage errors
    }
    showToast('Welcome back, ' + user.full_name + '!');
  };

  const registerCustomer = ({ full_name, email, phone, password }) => {
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      return { ok: false, error: 'An account with this email already exists.' };
    }
    const newUser = {
      _id: 'usr_cust_' + Date.now(),
      full_name: full_name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      role: 'customer',
      account_status: 'active',
      verification_status: 'pending',
      two_fa_enabled: true,
    };
    setUsers((prev) => [...prev, newUser]);
    completeLogin(newUser);
    return { ok: true, user: newUser };
  };

  const logout = () => {
    setCurrentUser(null);
    try {
      localStorage.removeItem('zion_forex_user');
    } catch {
      // ignore storage errors
    }
    showToast('You have been logged out.');
  };

  const activePlan = plans.find((p) => p._id === activePlanId) || plans[0];

  const toggleWatchlist = (currencyCode) => {
    setWatchlist((prev) => {
      const exists = prev.includes(currencyCode);
      showToast(
        exists
          ? 'Removed ' + currencyCode + ' from Watchlist'
          : 'Added ' + currencyCode + ' to Watchlist'
      );
      return exists ? prev.filter((c) => c !== currencyCode) : [...prev, currencyCode];
    });
  };

  const getApplicableCharge = (grossInr) => {
    const baseCharge = serviceCharges[0] || { charge_type: 'flat', charge_value: 50 };
    const rawFee =
      baseCharge.charge_type === 'percentage'
        ? (grossInr * baseCharge.charge_value) / 100
        : baseCharge.charge_value;
    const discount = (rawFee * activePlan.discount_percentage) / 100;
    return {
      rawFee: Number(rawFee.toFixed(2)),
      discount: Number(discount.toFixed(2)),
      finalFee: Number((rawFee - discount).toFixed(2)),
    };
  };

  const submitExchangeRequest = (payload) => {
    const refNo = 'ZF-2026-' + (101 + exchangeRequests.length);
    const newReq = {
      _id: 'req_' + Date.now(),
      reference_number: refNo,
      user_id: currentUser ? currentUser._id : 'usr_cust_001',
      customer_name: currentUser ? currentUser.full_name : 'Customer',
      contact_phone: payload.contact_phone || (currentUser ? currentUser.phone : ''),
      ...payload,
      request_status: 'Pending Review',
      created_at: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setExchangeRequests((prev) => [newReq, ...prev]);
    setNotifications((prev) => [
      {
        _id: 'not_' + Date.now(),
        user_id: currentUser ? currentUser._id : 'usr_cust_001',
        alert_id: null,
        notification_message:
          'Enquiry ' + refNo + ' submitted. A Zion Forex representative will contact you shortly.',
        notification_type: 'enquiry',
        is_read: false,
        time_ago: 'Just now',
      },
      ...prev,
    ]);
    showToast('Exchange Enquiry ' + refNo + ' submitted! Representative will confirm soon.');
    return newReq;
  };

  const activatePlan = (planId) => {
    const chosen = plans.find((p) => p._id === planId);
    if (!chosen) return;
    setActivePlanId(planId);
    showToast(
      chosen.plan_name +
        ' plan activated (' +
        chosen.discount_percentage +
        '% fee discount applied).'
    );
  };

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <AppContext.Provider
      value={{
        users,
        setUsers,
        currentUser,
        setCurrentUser,
        isAuthenticated,
        verifyCredentials,
        completeLogin,
        registerCustomer,
        logout,
        currencies,
        setCurrencies,
        watchlist,
        toggleWatchlist,
        plans,
        setPlans,
        activePlan,
        activatePlan,
        serviceCharges,
        setServiceCharges,
        getApplicableCharge,
        exchangeRequests,
        setExchangeRequests,
        submitExchangeRequest,
        rateAlerts,
        setRateAlerts,
        notifications,
        setNotifications,
        unreadCount,
        searchQuery,
        setSearchQuery,
        toast,
        showToast,
      }}
    >
      {children}
      {toast && <div className="toast">{toast}</div>}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
`,

  'src/shared/components/Sidebar.jsx': `import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  TrendingUp,
  Star,
  ArrowLeftRight,
  ClipboardList,
  CreditCard,
  BellRing,
  Bell,
  User,
  FileText,
  HelpCircle,
  Crown,
  Headphones,
  ShieldCheck,
  Sliders,
  Ticket,
  Activity,
  ChevronRight,
  LogOut,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Sidebar() {
  const { currentUser, logout, unreadCount } = useApp();
  const navigate = useNavigate();
  const role = currentUser ? currentUser.role : 'customer';

  const customerLinks = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/currencies', label: 'Currency Monitoring', icon: TrendingUp },
    { to: '/watchlist', label: 'My Watchlist', icon: Star },
    { to: '/exchange', label: 'Exchange Enquiry', icon: ArrowLeftRight },
    { to: '/my-requests', label: 'My Enquiries', icon: ClipboardList },
    { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
    { to: '/alerts', label: 'Target-Rate Alerts', icon: BellRing },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
    { to: '/profile', label: 'Profile & KYC Vault', icon: User },
    { to: '/support', label: 'Help & Support', icon: HelpCircle },
  ];

  const employeeLinks = [
    { to: '/', label: 'Staff Dashboard', icon: LayoutDashboard },
    { to: '/employee/enquiries', label: 'Assigned Enquiries', icon: ClipboardList },
    { to: '/alerts', label: 'Triggered Alerts', icon: BellRing },
    { to: '/employee/tickets', label: 'Support Tickets', icon: Ticket },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount },
  ];

  const adminLinks = [
    { to: '/', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/charges', label: 'Service Charges', icon: Sliders },
    { to: '/admin/plans', label: 'Subscription Plans', icon: CreditCard },
    { to: '/admin/alerts', label: 'Alert Monitoring', icon: BellRing },
    { to: '/admin/kyc', label: 'Users & KYC Review', icon: FileText },
    { to: '/admin/logs', label: 'Security & Logs', icon: Activity },
  ];

  const links =
    role === 'admin' ? adminLinks : role === 'employee' ? employeeLinks : customerLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="sidebar">
      <div className="brand-box">
        <div className="brand-logo">ZF</div>
        <div>
          <div className="brand-title">Zion Forex</div>
          <div className="brand-sub">Exchange Smarter</div>
        </div>
      </div>

      <nav className="nav-list">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => 'nav-item ' + (isActive ? 'active' : '')}
            >
              <span className="nav-item-left">
                <Icon size={17} />
                {item.label}
              </span>
              {item.badge > 0 && <span className="nav-badge">{item.badge}</span>}
            </NavLink>
          );
        })}
      </nav>

      {role === 'customer' && (
        <>
          <div className="premium-box">
            <Crown size={22} color="#fbbf24" />
            <h4>Go Premium!</h4>
            <p>Get up to 15% off service charges, priority support & more rate alerts.</p>
            <NavLink to="/subscriptions" className="btn-gold">
              View Plans →
            </NavLink>
          </div>

          <NavLink to="/support" className="help-mini">
            <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
              <Headphones size={16} color="#93c5fd" />
              <span>
                <strong style={{ display: 'block', fontSize: 12.5 }}>Need Help?</strong>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>Contact Support</span>
              </span>
            </span>
            <ChevronRight size={15} />
          </NavLink>
        </>
      )}

      {role !== 'customer' && (
        <div className="help-mini" style={{ marginTop: 18 }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ShieldCheck size={16} color="#4ade80" />
            <span style={{ fontSize: 11.5 }}>
              {role === 'admin' ? 'Admin Access · 2FA' : 'Employee Access · 2FA'}
            </span>
          </span>
        </div>
      )}

      <button className="logout-btn" onClick={handleLogout}>
        <LogOut size={16} /> Log Out
      </button>
    </aside>
  );
}
`,

  'src/pages/AuthPage.jsx': `import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, User, Phone, KeyRound, ArrowRight } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function AuthPage() {
  const { verifyCredentials, completeLogin, registerCustomer } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [step, setStep] = useState('credentials'); // 'credentials' | '2fa'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  // Simple 2FA state
  const [pendingUser, setPendingUser] = useState(null);
  const [expectedOtp, setExpectedOtp] = useState('');
  const [otpInput, setOtpInput] = useState('');

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = verifyCredentials(email, password);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (res.requires2FA) {
      setPendingUser(res.user);
      setExpectedOtp(res.otpCode);
      setOtpInput('');
      setStep('2fa');
    } else {
      completeLogin(res.user);
      navigate('/', { replace: true });
    }
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError('');
    if (otpInput.trim() !== expectedOtp) {
      setError('Incorrect 6-digit verification code. Please try again.');
      return;
    }
    completeLogin(pendingUser);
    navigate('/', { replace: true });
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim() || !email.trim() || !phone.trim() || password.length < 6) {
      setError('Please complete all fields (password must be at least 6 characters).');
      return;
    }
    const res = registerCustomer({ full_name: fullName, email, phone, password });
    if (!res.ok) {
      setError(res.error);
      return;
    }
    navigate('/', { replace: true });
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-logo" style={{ width: 44, height: 44, fontSize: 20 }}>
            ZF
          </div>
          <div>
            <h1 style={{ fontSize: 22, color: '#0f172a' }}>Zion Forex</h1>
            <p style={{ fontSize: 12.5, color: '#64748b' }}>Integrated Forex Management System</p>
          </div>
        </div>

        {step === 'credentials' && (
          <>
            <div className="calc-tabs" style={{ marginBottom: 20 }}>
              <button
                type="button"
                className={'calc-tab ' + (mode === 'login' ? 'active' : '')}
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className={'calc-tab ' + (mode === 'register' ? 'active' : '')}
                onClick={() => {
                  setMode('register');
                  setError('');
                }}
              >
                Create Customer Account
              </button>
            </div>

            {error && <div className="auth-error">{error}</div>}

            {mode === 'login' ? (
              <form onSubmit={handleLoginSubmit} className="auth-form">
                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" />
                    <input
                      type="email"
                      required
                      placeholder="name@zionforex.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" />
                    <input
                      type="password"
                      required
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', padding: 12 }}>
                  Continue <ArrowRight size={16} />
                </button>

                <p className="auth-hint">
                  Protected by Role-Based Access Control & Two-Factor Authentication. Your dashboard
                  loads automatically based on your account.
                </p>
              </form>
            ) : (
              <form onSubmit={handleRegisterSubmit} className="auth-form">
                <div>
                  <label className="field-label">Full Name</label>
                  <div className="auth-input-wrap">
                    <User size={16} color="#64748b" />
                    <input
                      type="text"
                      required
                      placeholder="Enter your full name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Email Address</label>
                  <div className="auth-input-wrap">
                    <Mail size={16} color="#64748b" />
                    <input
                      type="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Phone Number</label>
                  <div className="auth-input-wrap">
                    <Phone size={16} color="#64748b" />
                    <input
                      type="tel"
                      required
                      placeholder="+91 98XXX XXXXX"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="field-label">Password</label>
                  <div className="auth-input-wrap">
                    <Lock size={16} color="#64748b" />
                    <input
                      type="password"
                      required
                      placeholder="Minimum 6 characters"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="btn-primary" style={{ width: '100%', padding: 12 }}>
                  Register & Sign In <ArrowRight size={16} />
                </button>
              </form>
            )}
          </>
        )}

        {step === '2fa' && (
          <form onSubmit={handleVerifyOtp} className="auth-form">
            <div className="otp-info-box">
              <ShieldCheck size={20} color="#2563eb" />
              <div>
                <strong>Two-Factor Verification</strong>
                <p style={{ fontSize: 12, color: '#475569', marginTop: 2 }}>
                  Enter the 6-digit security code for <b>{pendingUser ? pendingUser.email : ''}</b>.
                </p>
              </div>
            </div>

            <div className="otp-demo-pill">
              Demo 2FA Code: <strong>{expectedOtp}</strong>
            </div>

            {error && <div className="auth-error">{error}</div>}

            <div>
              <label className="field-label">6-Digit Code</label>
              <div className="auth-input-wrap">
                <KeyRound size={16} color="#64748b" />
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="Enter 6-digit OTP"
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  style={{ letterSpacing: 4, fontWeight: 700 }}
                />
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: '100%', padding: 12 }}>
              Verify & Enter Dashboard
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={() => {
                setStep('credentials');
                setError('');
              }}
            >
              Back to Sign In
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
`,

  'src/pages/RoleHome.jsx': `import { Link } from 'react-router-dom';
import { ClipboardList, BellRing, Ticket, Users, Sliders, Activity } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import Dashboard from './Dashboard';

export default function RoleHome() {
  const { currentUser, exchangeRequests, rateAlerts, plans, users } = useApp();
  const role = currentUser ? currentUser.role : 'customer';

  if (role === 'customer') {
    return <Dashboard />;
  }

  if (role === 'employee') {
    const pendingCount = exchangeRequests.filter((r) => r.request_status === 'Pending Review').length;
    const triggeredAlerts = rateAlerts.filter((a) => a.alert_status === 'triggered').length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="welcome-banner">
          <div>
            <h1>Staff Workspace — {currentUser.full_name}</h1>
            <p>Review assigned exchange enquiries, follow up on triggered target-rate alerts, and resolve customer tickets.</p>
          </div>
        </section>

        <div className="kpi-grid">
          <div className="card">
            <span className="field-label">Pending Enquiries</span>
            <h2 style={{ fontSize: 28, margin: '6px 0' }}>{pendingCount}</h2>
            <Link to="/employee/enquiries" className="view-all-link">
              <ClipboardList size={14} /> Open Enquiries →
            </Link>
          </div>
          <div className="card">
            <span className="field-label">Triggered Rate Alerts</span>
            <h2 style={{ fontSize: 28, margin: '6px 0' }}>{triggeredAlerts}</h2>
            <Link to="/alerts" className="view-all-link">
              <BellRing size={14} /> Follow Up Alerts →
            </Link>
          </div>
          <div className="card">
            <span className="field-label">Total Enquiries Logged</span>
            <h2 style={{ fontSize: 28, margin: '6px 0' }}>{exchangeRequests.length}</h2>
            <Link to="/employee/tickets" className="view-all-link">
              <Ticket size={14} /> Support Tickets →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Admin Overview
  const customerCount = users.filter((u) => u.role === 'customer').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="welcome-banner">
        <div>
          <h1>Admin Control Center — {currentUser.full_name}</h1>
          <p>Oversee service charges, subscription tiers, customer verification, alerts, and system security logs.</p>
        </div>
      </section>

      <div className="kpi-grid">
        <div className="card">
          <span className="field-label">Registered Customers</span>
          <h2 style={{ fontSize: 28, margin: '6px 0' }}>{customerCount}</h2>
          <Link to="/admin/kyc" className="view-all-link">
            <Users size={14} /> Manage Users & KYC →
          </Link>
        </div>
        <div className="card">
          <span className="field-label">Active Subscription Plans</span>
          <h2 style={{ fontSize: 28, margin: '6px 0' }}>{plans.length}</h2>
          <Link to="/admin/plans" className="view-all-link">
            <Sliders size={14} /> Configure Plans →
          </Link>
        </div>
        <div className="card">
          <span className="field-label">Exchange Enquiries</span>
          <h2 style={{ fontSize: 28, margin: '6px 0' }}>{exchangeRequests.length}</h2>
          <Link to="/admin/logs" className="view-all-link">
            <Activity size={14} /> View Activity Logs →
          </Link>
        </div>
      </div>
    </div>
  );
}
`,

  'src/App.jsx': `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './shared/context/AppContext';
import Layout from './shared/components/Layout';
import AuthPage from './pages/AuthPage';
import RoleHome from './pages/RoleHome';
import ComingSoon from './pages/ComingSoon';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <AuthPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<RoleHome />} />
            <Route path="/currencies" element={<ComingSoon title="Currency Search & Details" moduleName="Module 1" />} />
            <Route path="/watchlist" element={<ComingSoon title="My Watchlist" moduleName="Module 1" />} />
            <Route path="/exchange" element={<ComingSoon title="Exchange Calculator & Review" moduleName="Module 2" />} />
            <Route path="/my-requests" element={<ComingSoon title="My Exchange Requests" moduleName="Module 2" />} />
            <Route path="/subscriptions" element={<ComingSoon title="Subscription Plans & My Plan" moduleName="Module 3" />} />
            <Route path="/alerts" element={<ComingSoon title="Target-Rate Alert Management" moduleName="Module 4" />} />
            <Route path="/notifications" element={<ComingSoon title="Notifications Center" moduleName="Module 4" />} />
            <Route path="/profile" element={<ComingSoon title="Profile & Document Vault (KYC)" moduleName="Module 5" />} />
            <Route path="/support" element={<ComingSoon title="Help, FAQ & Support Tickets" moduleName="Module 6" />} />
            <Route path="/employee/enquiries" element={<ComingSoon title="Assigned Exchange Enquiries" moduleName="Employee View" />} />
            <Route path="/employee/tickets" element={<ComingSoon title="Support Ticket Management" moduleName="Module 6" />} />
            <Route path="/admin/charges" element={<ComingSoon title="Service Charge Management" moduleName="Module 2 - Admin" />} />
            <Route path="/admin/plans" element={<ComingSoon title="Subscription Plan Management" moduleName="Module 3 - Admin" />} />
            <Route path="/admin/alerts" element={<ComingSoon title="Alert Monitoring" moduleName="Module 4 - Admin" />} />
            <Route path="/admin/kyc" element={<ComingSoon title="Customer Accounts & KYC Review" moduleName="Module 5 - Admin" />} />
            <Route path="/admin/logs" element={<ComingSoon title="Security & Activity Monitoring" moduleName="Module 6 - Admin" />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
`,
};

for (const [filePath, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Updated:', filePath);
}

// Append auth, logout button, and KPI grid styles to theme.css
const cssAdditions = `
/* Auth Page & Logout Button */
.logout-btn {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(239, 68, 68, 0.14);
  color: #fca5a5;
  font-size: 13px;
  font-weight: 600;
  transition: 0.2s;
}

.logout-btn:hover {
  background: rgba(239, 68, 68, 0.25);
  color: #fff;
}

.auth-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a8a 55%, #111936 100%);
}

.auth-card {
  width: 100%;
  max-width: 430px;
  background: #ffffff;
  border-radius: 18px;
  padding: 30px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.3);
}

.auth-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 22px;
}

.auth-form {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.auth-input-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
  border: 1px solid var(--border-color);
  border-radius: 10px;
  padding: 10px 12px;
  background: #f8fafc;
}

.auth-input-wrap input {
  border: none;
  background: transparent;
  outline: none;
  width: 100%;
  font-size: 13.5px;
  color: var(--text-primary);
}

.auth-error {
  background: #fee2e2;
  color: #b91c1c;
  padding: 10px 12px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 500;
  margin-bottom: 12px;
}

.auth-hint {
  font-size: 11.5px;
  color: #64748b;
  text-align: center;
  line-height: 1.45;
  margin-top: 4px;
}

.otp-info-box {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  background: #eff6ff;
  border: 1px solid #bfdbfe;
  padding: 12px;
  border-radius: 10px;
}

.otp-demo-pill {
  background: #fef3c7;
  border: 1px dashed #f59e0b;
  color: #92400e;
  padding: 10px;
  border-radius: 10px;
  text-align: center;
  font-size: 13.5px;
}

.kpi-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 16px;
}

@media (max-width: 860px) {
  .kpi-grid {
    grid-template-columns: 1fr;
  }
}
`;

const cssPath = 'src/shared/styles/theme.css';
const existingCss = fs.readFileSync(cssPath, 'utf8');
if (!existingCss.includes('.auth-page')) {
  fs.appendFileSync(cssPath, cssAdditions, 'utf8');
  console.log('Updated:', cssPath);
}

console.log('\nDone! Role switcher removed and automatic role-based login + 2FA added.');