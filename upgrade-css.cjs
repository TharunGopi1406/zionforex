const fs = require('fs');

const cssPath = 'src/shared/styles/theme.css';
const START = '/* === ZION POLISH START === */';
const END = '/* === ZION POLISH END === */';

const polishCss = `
${START}

/* Smooth Keyframes */
@keyframes zionFadeUp {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes zionToastIn {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.96);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes zionFloat {
  0%, 100% {
    transform: translateY(0px);
  }
  50% {
    transform: translateY(-6px);
  }
}

@keyframes zionPulseDot {
  0% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0.55);
  }
  70% {
    box-shadow: 0 0 0 7px rgba(239, 68, 68, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(239, 68, 68, 0);
  }
}

@keyframes zionBellSwing {
  0%, 100% { transform: rotate(0deg); }
  25% { transform: rotate(12deg); }
  50% { transform: rotate(-10deg); }
  75% { transform: rotate(6deg); }
}

/* Custom Sleek Scrollbars */
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.28);
  border-radius: 999px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(100, 116, 139, 0.5);
}

.sidebar::-webkit-scrollbar-thumb {
  background: rgba(203, 213, 225, 0.18);
}

/* Page & Auth Entrance Transitions */
.page-content > * {
  animation: zionFadeUp 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.auth-card {
  animation: zionFadeUp 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Sidebar Micro-Interactions */
.brand-logo {
  transition: transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.28s ease;
}

.brand-box:hover .brand-logo {
  transform: scale(1.07) rotate(-4deg);
  box-shadow: 0 6px 18px rgba(37, 99, 235, 0.45);
}

.nav-item {
  position: relative;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease;
}

.nav-item:hover {
  transform: translateX(4px);
}

.nav-item.active {
  transform: translateX(2px);
}

.nav-item svg {
  transition: transform 0.22s ease;
}

.nav-item:hover svg {
  transform: scale(1.1);
}

.nav-badge {
  animation: zionPulseDot 2.2s infinite;
}

.premium-box {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease;
}

.premium-box:hover {
  transform: translateY(-3px);
  border-color: rgba(251, 191, 36, 0.35);
  box-shadow: 0 10px 24px rgba(0, 0, 0, 0.28);
}

.help-mini {
  transition: background-color 0.2s ease, transform 0.22s ease;
}

.help-mini:hover {
  transform: translateX(3px);
}

.logout-btn {
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.logout-btn:hover {
  transform: translateY(-1px);
}

.logout-btn:active {
  transform: scale(0.98);
}

/* Topbar Polish */
.search-box {
  border: 1.5px solid transparent;
  transition: background-color 0.22s ease, border-color 0.22s ease, box-shadow 0.22s ease, width 0.28s ease;
}

.search-box:focus-within {
  background: #ffffff;
  border-color: var(--primary-blue);
  box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.12);
  width: 375px;
}

.icon-btn {
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.icon-btn:hover {
  background: #ffffff;
  border-color: #bfdbfe;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.12);
}

.icon-btn:hover svg {
  animation: zionBellSwing 0.55s ease;
}

.icon-dot {
  animation: zionPulseDot 2s infinite;
}

.user-pill {
  transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.user-pill:hover {
  background: #ffffff;
  border-color: #bfdbfe;
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(17, 25, 54, 0.08);
}

/* Cards & Welcome Banner */
.card {
  transition: box-shadow 0.28s ease, border-color 0.28s ease;
}

.card:hover {
  box-shadow: 0 10px 28px rgba(17, 25, 54, 0.07);
}

.view-all-link {
  transition: color 0.2s ease, transform 0.2s ease;
}

.view-all-link:hover {
  color: var(--primary-blue-hover);
  transform: translateX(3px);
}

.welcome-banner {
  transition: box-shadow 0.3s ease, transform 0.3s ease;
}

.welcome-banner:hover {
  box-shadow: 0 10px 26px rgba(37, 99, 235, 0.12);
}

.coin-badge {
  animation: zionFloat 3.4s ease-in-out infinite;
  transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
  cursor: default;
}

.coin-badge:nth-child(2) {
  animation-delay: 0.45s;
}

.coin-badge:nth-child(3) {
  animation-delay: 0.9s;
}

.coin-badge:hover {
  animation-play-state: paused;
  transform: scale(1.16) rotate(8deg);
}

/* Live Rate Cards (Staggered Entrance + Crisp Lift) */
.rate-card {
  animation: zionFadeUp 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.25s ease;
}

.rate-card:nth-child(2) { animation-delay: 0.05s; }
.rate-card:nth-child(3) { animation-delay: 0.1s; }
.rate-card:nth-child(4) { animation-delay: 0.15s; }

.rate-card:hover {
  transform: translateY(-4px);
  border-color: #60a5fa;
  background: #ffffff;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.11);
}

.rate-top button {
  transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
}

.rate-top button:hover {
  transform: scale(1.25);
}

.rate-top button:active {
  transform: scale(0.9);
}

/* Timeframe & Calc Tabs */
.tf-pill {
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.18s ease, box-shadow 0.2s ease;
}

.tf-pill:hover:not(.active) {
  background: #e2e8f0;
  color: var(--text-primary);
  transform: translateY(-1px);
}

.tf-pill.active {
  box-shadow: 0 4px 10px rgba(37, 99, 235, 0.28);
}

.tf-pill:active,
.calc-tab:active {
  transform: scale(0.96);
}

.calc-tab {
  transition: background-color 0.22s ease, color 0.22s ease, box-shadow 0.22s ease, transform 0.18s ease;
}

.calc-tab:hover:not(.active) {
  color: var(--text-primary);
}

/* Subscription Plan Cards & Alert Promo */
.mini-plan {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.26s ease, box-shadow 0.26s ease;
}

.mini-plan:hover {
  transform: translateY(-5px);
  border-color: #93c5fd;
  box-shadow: 0 12px 24px rgba(17, 25, 54, 0.09);
}

.mini-plan.popular:hover {
  border-color: #f59e0b;
  box-shadow: 0 12px 26px rgba(245, 158, 11, 0.22);
}

.alert-promo {
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.26s ease;
}

.alert-promo:hover {
  transform: translateY(-3px);
  border-color: #c4b5fd;
  box-shadow: 0 12px 26px rgba(124, 58, 237, 0.13);
}

/* Tactile Buttons with Sheen Sweep */
.btn-primary,
.btn-gold,
.btn-purple {
  position: relative;
  overflow: hidden;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.22s ease, filter 0.22s ease, background-color 0.22s ease;
}

.btn-primary::after,
.btn-gold::after,
.btn-purple::after {
  content: '';
  position: absolute;
  top: 0;
  left: -120%;
  width: 60%;
  height: 100%;
  background: linear-gradient(120deg, transparent, rgba(255, 255, 255, 0.26), transparent);
  transition: left 0.55s ease;
  pointer-events: none;
}

.btn-primary:hover::after,
.btn-gold:hover::after,
.btn-purple:hover::after {
  left: 135%;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(37, 99, 235, 0.32);
}

.btn-gold:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(245, 158, 11, 0.35);
}

.btn-purple:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(124, 58, 237, 0.34);
}

.btn-outline {
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.18s ease, box-shadow 0.2s ease;
}

.btn-outline:hover {
  background: #ffffff;
  border-color: #93c5fd;
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(17, 25, 54, 0.06);
}

.btn-primary:active,
.btn-gold:active,
.btn-purple:active,
.btn-outline:active {
  transform: translateY(0) scale(0.98);
}

/* Swap Button Spin & Form Inputs */
.swap-btn {
  transition: transform 0.32s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.swap-btn:hover {
  transform: rotate(180deg) scale(1.06);
  background: var(--primary-blue);
  color: #ffffff;
  box-shadow: 0 4px 12px rgba(37, 99, 235, 0.28);
}

.swap-btn:active {
  transform: rotate(180deg) scale(0.94);
}

.input-control {
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.input-control:hover {
  border-color: #cbd5e1;
}

.input-control:focus {
  outline: none;
  border-color: var(--primary-blue);
  box-shadow: 0 0 0 3.5px rgba(37, 99, 235, 0.14);
}

.auth-input-wrap {
  transition: border-color 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}

.auth-input-wrap:focus-within {
  background: #ffffff;
  border-color: var(--primary-blue);
  box-shadow: 0 0 0 3.5px rgba(37, 99, 235, 0.14);
}

.estimate-box {
  transition: transform 0.22s ease, box-shadow 0.22s ease;
}

.estimate-box:hover {
  transform: scale(1.01);
  box-shadow: 0 6px 16px rgba(22, 163, 74, 0.12);
}

/* Lists, Notifications, Tables & CTA */
.enquiry-item,
.notif-item {
  border-radius: 10px;
  padding-left: 8px;
  padding-right: 8px;
  margin-left: -8px;
  margin-right: -8px;
  transition: background-color 0.2s ease, transform 0.2s ease;
}

.enquiry-item:hover,
.notif-item:hover {
  background: #f8fafc;
  transform: translateX(3px);
}

.data-table tbody tr {
  transition: background-color 0.18s ease;
}

.data-table tbody tr:hover {
  background: #f8fafc;
}

.kpi-grid .card {
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.25s ease, border-color 0.25s ease;
}

.kpi-grid .card:hover {
  transform: translateY(-4px);
  border-color: #93c5fd;
  box-shadow: 0 12px 24px rgba(37, 99, 235, 0.1);
}

.cta-banner {
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease;
}

.cta-banner:hover {
  transform: translateY(-3px);
  box-shadow: 0 14px 32px rgba(17, 25, 54, 0.22);
}

/* Toast Spring Entrance */
.toast {
  animation: zionToastIn 0.32s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Respect accessibility reduced-motion settings */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}

${END}
`;

let existing = fs.readFileSync(cssPath, 'utf8');
const startIdx = existing.indexOf(START);
if (startIdx !== -1) {
  existing = existing.slice(0, startIdx).trimEnd();
}

fs.writeFileSync(cssPath, existing + '\n' + polishCss, 'utf8');
console.log('CSS polish applied to:', cssPath);