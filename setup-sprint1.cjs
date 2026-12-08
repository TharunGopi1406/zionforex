const fs = require('fs');
const path = require('path');

const files = {
  'src/shared/styles/theme.css': `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

:root {
  --sidebar-bg: #111936;
  --sidebar-hover: #1d284d;
  --sidebar-active: #2563eb;
  --bg-main: #f4f7fe;
  --card-bg: #ffffff;
  --border-color: #e6ecf5;
  --text-primary: #131c36;
  --text-secondary: #64748b;
  --primary-blue: #2563eb;
  --primary-blue-hover: #1d4ed8;
  --accent-gold: #f59e0b;
  --accent-purple: #7c3aed;
  --accent-green: #16a34a;
  --accent-red: #dc2626;
  --radius-lg: 16px;
  --radius-md: 12px;
  --radius-sm: 8px;
  --shadow-sm: 0 2px 10px rgba(17, 25, 54, 0.04);
  --shadow-md: 0 8px 24px rgba(17, 25, 54, 0.08);
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
  background-color: var(--bg-main);
  color: var(--text-primary);
  -webkit-font-smoothing: antialiased;
}

a {
  text-decoration: none;
  color: inherit;
}

button {
  font-family: inherit;
  cursor: pointer;
  border: none;
  outline: none;
}

.app-shell {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 248px;
  background: var(--sidebar-bg);
  color: #cbd5e1;
  display: flex;
  flex-direction: column;
  padding: 20px 14px;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 50;
  overflow-y: auto;
}

.brand-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 4px 10px 22px;
}

.brand-logo {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  background: linear-gradient(135deg, #3b82f6, #1d4ed8);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 700;
  font-size: 18px;
}

.brand-title {
  color: #fff;
  font-size: 18px;
  font-weight: 700;
  line-height: 1.1;
}

.brand-sub {
  font-size: 11px;
  color: #94a3b8;
}

.role-switcher {
  background: rgba(255, 255, 255, 0.06);
  border-radius: var(--radius-sm);
  padding: 4px;
  display: flex;
  gap: 4px;
  margin-bottom: 16px;
}

.role-btn {
  flex: 1;
  padding: 6px 4px;
  font-size: 11px;
  font-weight: 600;
  border-radius: 6px;
  background: transparent;
  color: #94a3b8;
  transition: 0.2s;
}

.role-btn.active {
  background: var(--primary-blue);
  color: #fff;
}

.nav-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  flex: 1;
}

.nav-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 10px;
  color: #cbd5e1;
  font-size: 13.5px;
  font-weight: 500;
  transition: 0.2s;
}

.nav-item-left {
  display: flex;
  align-items: center;
  gap: 11px;
}

.nav-item:hover {
  background: var(--sidebar-hover);
  color: #fff;
}

.nav-item.active {
  background: var(--sidebar-active);
  color: #fff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.35);
}

.nav-badge {
  background: #ef4444;
  color: #fff;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}

.premium-box {
  margin-top: 18px;
  background: linear-gradient(145deg, #1b2852, #141e3f);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: var(--radius-md);
  padding: 16px 14px;
  text-align: center;
}

.premium-box h4 {
  color: #fbbf24;
  font-size: 14px;
  margin: 6px 0 4px;
}

.premium-box p {
  font-size: 11.5px;
  color: #cbd5e1;
  margin-bottom: 12px;
  line-height: 1.4;
}

.btn-gold {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  background: linear-gradient(90deg, #f59e0b, #fbbf24);
  color: #111936;
  font-weight: 700;
  font-size: 12.5px;
  padding: 8px 14px;
  border-radius: 8px;
  width: 100%;
  transition: 0.2s;
}

.btn-gold:hover {
  filter: brightness(1.06);
}

.help-mini {
  margin-top: 12px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.04);
  color: #e2e8f0;
  font-size: 12.5px;
  transition: 0.2s;
}

.help-mini:hover {
  background: rgba(255, 255, 255, 0.09);
}

.main-wrapper {
  margin-left: 248px;
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.topbar {
  height: 68px;
  background: #fff;
  border-bottom: 1px solid var(--border-color);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 28px;
  position: sticky;
  top: 0;
  z-index: 40;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 10px;
  background: #f1f5f9;
  padding: 9px 14px;
  border-radius: 10px;
  width: 340px;
}

.search-box input {
  border: none;
  background: transparent;
  outline: none;
  font-size: 13.5px;
  width: 100%;
  color: var(--text-primary);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 18px;
}

.icon-btn {
  position: relative;
  background: #f8fafc;
  width: 40px;
  height: 40px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #334155;
  border: 1px solid var(--border-color);
}

.icon-dot {
  position: absolute;
  top: 7px;
  right: 8px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #ef4444;
}

.user-pill {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 5px 10px 5px 5px;
  border-radius: 999px;
  background: #f8fafc;
  border: 1px solid var(--border-color);
}

.avatar {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: linear-gradient(135deg, #2563eb, #7c3aed);
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-meta {
  display: flex;
  flex-direction: column;
  line-height: 1.15;
}

.user-name {
  font-size: 13px;
  font-weight: 600;
}

.user-role-tag {
  font-size: 11px;
  color: var(--text-secondary);
  text-transform: capitalize;
}

.page-content {
  padding: 24px 28px 36px;
  max-width: 1440px;
  width: 100%;
  margin: 0 auto;
}

.card {
  background: var(--card-bg);
  border: 1px solid var(--border-color);
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 14px;
  gap: 12px;
}

.card-title {
  font-size: 15.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
}

.view-all-link {
  font-size: 12.5px;
  font-weight: 600;
  color: var(--primary-blue);
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.dashboard-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 20px;
  align-items: start;
}

.dash-left,
.dash-right {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.welcome-banner {
  background: linear-gradient(110deg, #dbeafe 0%, #eff6ff 55%, #dbeafe 100%);
  border: 1px solid #bfdbfe;
  border-radius: var(--radius-lg);
  padding: 22px 26px;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.welcome-banner h1 {
  font-size: 24px;
  font-weight: 700;
  margin-bottom: 6px;
  color: #0f172a;
}

.welcome-banner p {
  font-size: 13.5px;
  color: #475569;
}

.banner-coins {
  display: flex;
  gap: 10px;
}

.coin-badge {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 18px;
  color: #fff;
  box-shadow: var(--shadow-md);
}

.rates-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 14px;
}

.rate-card {
  background: #f8fafc;
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 14px;
  transition: 0.2s;
}

.rate-card:hover {
  border-color: #93c5fd;
  background: #fff;
  box-shadow: var(--shadow-sm);
}

.rate-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.rate-code {
  display: flex;
  align-items: center;
  gap: 7px;
  font-weight: 700;
  font-size: 14px;
}

.rate-value {
  font-size: 21px;
  font-weight: 700;
  color: var(--text-primary);
  margin-bottom: 4px;
}

.rate-change {
  font-size: 12px;
  font-weight: 600;
  margin-bottom: 6px;
}

.rate-change.up {
  color: var(--accent-green);
}

.rate-change.down {
  color: var(--accent-red);
}

.rate-hl {
  font-size: 11px;
  color: var(--text-secondary);
}

.tf-pills {
  display: flex;
  gap: 6px;
}

.tf-pill {
  padding: 5px 11px;
  border-radius: 999px;
  font-size: 12px;
  font-weight: 600;
  background: #f1f5f9;
  color: var(--text-secondary);
}

.tf-pill.active {
  background: var(--primary-blue);
  color: #fff;
}

.bottom-split {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  gap: 18px;
}

.mini-plans-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.mini-plan {
  border: 1px solid var(--border-color);
  border-radius: var(--radius-md);
  padding: 12px 10px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: relative;
  background: #fff;
}

.mini-plan.popular {
  border: 1.5px solid #f59e0b;
  background: #fffbeb;
}

.popular-tag {
  position: absolute;
  top: -10px;
  left: 50%;
  transform: translateX(-50%);
  background: #f59e0b;
  color: #fff;
  font-size: 9.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 999px;
  white-space: nowrap;
}

.mini-plan h4 {
  font-size: 13.5px;
  text-align: center;
  margin-bottom: 4px;
}

.mini-price {
  text-align: center;
  font-size: 14px;
  font-weight: 700;
  margin-bottom: 10px;
  color: var(--text-primary);
}

.mini-price span {
  font-size: 10px;
  font-weight: 500;
  color: var(--text-secondary);
}

.mini-perks {
  list-style: none;
  font-size: 11px;
  color: #334155;
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 12px;
}

.mini-perks li {
  display: flex;
  align-items: center;
  gap: 5px;
}

.btn-primary {
  background: var(--primary-blue);
  color: #fff;
  font-weight: 600;
  font-size: 13px;
  padding: 10px 14px;
  border-radius: 10px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  transition: 0.2s;
}

.btn-primary:hover {
  background: var(--primary-blue-hover);
}

.btn-outline {
  background: #f8fafc;
  color: var(--text-primary);
  border: 1px solid var(--border-color);
  font-weight: 600;
  font-size: 12px;
  padding: 7px 10px;
  border-radius: 8px;
  width: 100%;
}

.btn-purple {
  background: linear-gradient(90deg, #7c3aed, #6d28d9);
  color: #fff;
  font-weight: 600;
  font-size: 13px;
  padding: 10px 14px;
  border-radius: 10px;
  width: 100%;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.alert-promo {
  background: linear-gradient(155deg, #f5f3ff 0%, #ffffff 100%);
  border-color: #ddd6fe;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}

.calc-tabs {
  display: flex;
  background: #f1f5f9;
  padding: 4px;
  border-radius: 10px;
  margin-bottom: 14px;
}

.calc-tab {
  flex: 1;
  padding: 7px;
  border-radius: 8px;
  font-size: 12.5px;
  font-weight: 600;
  background: transparent;
  color: var(--text-secondary);
}

.calc-tab.active {
  background: #fff;
  color: var(--primary-blue);
  box-shadow: var(--shadow-sm);
}

.currency-row {
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  gap: 8px;
  align-items: end;
  margin-bottom: 12px;
}

.field-label {
  display: block;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text-secondary);
  margin-bottom: 5px;
}

.input-control {
  width: 100%;
  padding: 9px 11px;
  border: 1px solid var(--border-color);
  border-radius: 9px;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text-primary);
  background: #fff;
}

.swap-btn {
  width: 34px;
  height: 36px;
  border-radius: 8px;
  background: #eff6ff;
  color: var(--primary-blue);
  display: flex;
  align-items: center;
  justify-content: center;
}

.calc-summary {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  background: #f8fafc;
  padding: 10px 12px;
  border-radius: 10px;
  margin: 12px 0;
  text-align: center;
}

.calc-summary span {
  display: block;
  font-size: 11px;
  color: var(--text-secondary);
}

.calc-summary strong {
  font-size: 13.5px;
}

.estimate-box {
  background: #ecfdf5;
  border: 1px solid #bbf7d0;
  border-radius: 10px;
  padding: 11px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.estimate-box span {
  font-size: 12.5px;
  font-weight: 600;
  color: #166534;
}

.estimate-box strong {
  font-size: 20px;
  color: #15803d;
}

.disclaimer-text {
  font-size: 11px;
  color: var(--text-secondary);
  line-height: 1.4;
  margin-bottom: 12px;
}

.list-stack {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.enquiry-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: 13px;
}

.enquiry-item:last-child {
  border-bottom: none;
}

.status-pill {
  font-size: 11px;
  font-weight: 600;
  padding: 3px 9px;
  border-radius: 999px;
  display: inline-block;
}

.status-confirmed {
  background: #dcfce7;
  color: #15803d;
}

.status-pending {
  background: #dbeafe;
  color: #1d4ed8;
}

.status-contacted {
  background: #fef3c7;
  color: #b45309;
}

.status-rejected {
  background: #fee2e2;
  color: #b91c1c;
}

.notif-item {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 0;
  border-bottom: 1px solid #f1f5f9;
  font-size: 12.5px;
}

.notif-item:last-child {
  border-bottom: none;
}

.notif-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  margin-top: 5px;
  flex-shrink: 0;
}

.cta-banner {
  margin-top: 20px;
  background: linear-gradient(95deg, #111936 0%, #312e81 55%, #1e3a8a 100%);
  border-radius: var(--radius-lg);
  padding: 20px 26px;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
}

.cta-banner h3 {
  font-size: 18px;
  color: #fbbf24;
  margin-bottom: 4px;
}

.cta-banner p {
  font-size: 13px;
  color: #e2e8f0;
}

.toast {
  position: fixed;
  bottom: 24px;
  right: 24px;
  background: #111936;
  color: #fff;
  padding: 12px 18px;
  border-radius: 10px;
  font-size: 13px;
  font-weight: 500;
  box-shadow: var(--shadow-md);
  z-index: 100;
  border-left: 4px solid #22c55e;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13.5px;
}

.data-table th {
  text-align: left;
  padding: 11px 12px;
  font-size: 12px;
  color: var(--text-secondary);
  border-bottom: 1px solid var(--border-color);
  background: #f8fafc;
}

.data-table td {
  padding: 12px;
  border-bottom: 1px solid #f1f5f9;
}

@media (max-width: 1180px) {
  .dashboard-grid {
    grid-template-columns: 1fr;
  }
  .rates-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .bottom-split {
    grid-template-columns: 1fr;
  }
  .mini-plans-grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 860px) {
  .sidebar {
    display: none;
  }
  .main-wrapper {
    margin-left: 0;
  }
  .search-box {
    width: 200px;
  }
}
`,

  'src/shared/data/mockData.js': `export const INITIAL_USER = {
  _id: 'usr_cust_001',
  full_name: 'Priya Sharma',
  email: 'priya.sharma@example.com',
  phone: '+91 98450 12345',
  role: 'customer',
  account_status: 'active',
  verification_status: 'approved',
  two_fa_enabled: true,
};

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
  INITIAL_USER,
  INITIAL_CURRENCIES,
  INITIAL_SUBSCRIPTION_PLANS,
  INITIAL_SERVICE_CHARGES,
  INITIAL_EXCHANGE_REQUESTS,
  INITIAL_ALERTS,
  INITIAL_NOTIFICATIONS,
} from '../data/mockData';

const AppContext = createContext();

export function AppProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(INITIAL_USER);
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

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const activePlan = plans.find((p) => p._id === activePlanId) || plans[0];

  const switchRole = (role) => {
    setCurrentUser((prev) => ({ ...prev, role }));
    showToast('Switched preview view to ' + role.toUpperCase());
  };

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
      user_id: currentUser._id,
      customer_name: currentUser.full_name,
      contact_phone: payload.contact_phone || currentUser.phone,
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
        user_id: currentUser._id,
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
        currentUser,
        setCurrentUser,
        switchRole,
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

  'src/shared/components/Sidebar.jsx': `import { NavLink } from 'react-router-dom';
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
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function Sidebar() {
  const { currentUser, switchRole, unreadCount } = useApp();
  const role = currentUser.role;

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
    { to: '/', label: 'Staff Overview', icon: LayoutDashboard },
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

  return (
    <aside className="sidebar">
      <div className="brand-box">
        <div className="brand-logo">ZF</div>
        <div>
          <div className="brand-title">Zion Forex</div>
          <div className="brand-sub">Exchange Smarter</div>
        </div>
      </div>

      <div className="role-switcher" title="Preview Role Views">
        {['customer', 'employee', 'admin'].map((r) => (
          <button
            key={r}
            className={'role-btn ' + (role === r ? 'active' : '')}
            onClick={() => switchRole(r)}
          >
            {r.charAt(0).toUpperCase() + r.slice(1)}
          </button>
        ))}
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
            <span style={{ fontSize: 11.5 }}>RBAC + 2FA Active</span>
          </span>
        </div>
      )}
    </aside>
  );
}
`,

  'src/shared/components/Topbar.jsx': `import { Search, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';

export default function Topbar() {
  const { currentUser, unreadCount, searchQuery, setSearchQuery } = useApp();

  const initials = currentUser.full_name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="topbar">
      <div className="search-box">
        <Search size={16} color="#64748b" />
        <input
          type="text"
          placeholder="Search currencies, enquiries..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
      </div>

      <div className="topbar-right">
        <Link to="/notifications" className="icon-btn" title="Notifications">
          <Bell size={18} />
          {unreadCount > 0 && <span className="icon-dot" />}
        </Link>

        <Link to="/profile" className="user-pill">
          <div className="avatar">{initials}</div>
          <div className="user-meta">
            <span className="user-name">{currentUser.full_name}</span>
            <span className="user-role-tag">{currentUser.role}</span>
          </div>
        </Link>
      </div>
    </header>
  );
}
`,

  'src/shared/components/Layout.jsx': `import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function Layout() {
  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-wrapper">
        <Topbar />
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
`,

  'src/pages/Dashboard.jsx': `import { useState } from 'react';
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

export default function Dashboard() {
  const {
    currentUser,
    currencies,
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
  const [calcTab, setCalcTab] = useState('quick');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('INR');
  const [amount, setAmount] = useState(1000);
  const [phoneInput, setPhoneInput] = useState(currentUser.phone);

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
              <Link to="/currencies" className="view-all-link">
                View All →
              </Link>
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
                <AreaChart data={PERFORMANCE_HISTORY[timeframe]}>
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
`,

  'src/pages/ComingSoon.jsx': `export default function ComingSoon({ title, moduleName }) {
  return (
    <div className="card" style={{ padding: 36, textAlign: 'center' }}>
      <span className="status-pill status-pending">{moduleName}</span>
      <h2 style={{ margin: '12px 0 8px' }}>{title}</h2>
      <p style={{ color: '#64748b', fontSize: 14 }}>
        Ready for build in the next sprint. Navigation and shared state are already connected.
      </p>
    </div>
  );
}
`,

  'src/App.jsx': `import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from './shared/context/AppContext';
import Layout from './shared/components/Layout';
import Dashboard from './pages/Dashboard';
import ComingSoon from './pages/ComingSoon';

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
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
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
`,

  'src/main.jsx': `import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './shared/styles/theme.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
`,
};

for (const [filePath, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Wrote:', filePath);
}

if (fs.existsSync('index.html')) {
  const html = fs.readFileSync('index.html', 'utf8');
  const updated = html.replace(/<title>.*<\/title>/, '<title>Zion Forex — Integrated Forex Management System</title>');
  fs.writeFileSync('index.html', updated, 'utf8');
  console.log('Updated: index.html');
}

console.log('\nSprint 1 complete! Now run: npm run dev');