import { Link, NavLink, useNavigate } from 'react-router-dom';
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
  UserCheck,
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
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { isModuleEnabled } from '../moduleFlags';

export default function Sidebar({ mobileOpen = false, onClose = () => {} }) {
  const { currentUser, logout, unreadCount } = useApp();
  const navigate = useNavigate();
  const role = currentUser ? currentUser.role : 'customer';

  const customerLinks = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/currencies', label: 'Currency Monitoring', icon: TrendingUp, modules: ['currencies'] },
    { to: '/watchlist', label: 'My Watchlist', icon: Star, modules: ['watchlist'] },
    { to: '/exchange', label: 'Exchange Enquiry', icon: ArrowLeftRight, modules: ['exchange'] },
    { to: '/my-requests', label: 'My Enquiries', icon: ClipboardList, modules: ['my-requests', 'enquiries'] },
    { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard, modules: ['subscriptions'] },
    { to: '/alerts', label: 'Target-Rate Alerts', icon: BellRing, modules: ['alerts'] },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount, modules: ['notifications'] },
    { to: '/profile', label: 'Profile & KYC Vault', icon: User, modules: ['profile', 'kyc'] },
    { to: '/support', label: 'Help & Support', icon: HelpCircle, modules: ['support'] },
  ];

  const employeeLinks = [
    { to: '/dashboard', label: 'Staff Dashboard', icon: LayoutDashboard },
    { to: '/employee/enquiries', label: 'Assigned Enquiries', icon: ClipboardList, modules: ['enquiries', 'my-requests', 'exchange'] },
    { to: '/alerts', label: 'Triggered Alerts', icon: BellRing, modules: ['alerts'] },
    { to: '/employee/tickets', label: 'Support Tickets', icon: Ticket, modules: ['support', 'tickets'] },
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unreadCount, modules: ['notifications'] },
  ];

  const adminLinks = [
    { to: '/dashboard', label: 'Admin Dashboard', icon: LayoutDashboard },
    { to: '/admin/workload', label: 'Staff & Enquiries', icon: UserCheck },
    { to: '/admin/charges', label: 'Service Charges', icon: Sliders, modules: ['charges'] },
    { to: '/admin/plans', label: 'Subscription Plans', icon: CreditCard, modules: ['subscriptions', 'plans'] },
    { to: '/admin/alerts', label: 'Alert Monitoring', icon: BellRing, modules: ['alerts'] },
    { to: '/admin/kyc', label: 'Users & KYC Review', icon: FileText, modules: ['kyc', 'profile'] },
    { to: '/admin/logs', label: 'Security & Logs', icon: Activity, modules: ['logs'] },
  ];

  const roleLinks =
    role === 'admin' ? adminLinks : role === 'employee' ? employeeLinks : customerLinks;

  const links = roleLinks.filter(
    (item) => !item.modules || isModuleEnabled(...item.modules)
  );

  const handleLogout = () => {
    onClose();
    logout();
    navigate('/login');
  };

  return (
    <aside className={'sidebar ' + (mobileOpen ? 'open' : '')}>
      <div className="brand-box">
        <Link to="/" className="brand-box-left" onClick={onClose} title="Go to Home Page">
          <div className="brand-logo">ZF</div>
          <div>
            <div className="brand-title">Zion Forex</div>
            <div className="brand-sub">Exchange Smarter</div>
          </div>
        </Link>
        <button
          type="button"
          className="sidebar-close-btn"
          onClick={onClose}
          aria-label="Close navigation menu"
        >
          <X size={18} />
        </button>
      </div>

      <nav className="nav-list">
        {links.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/dashboard'}
              onClick={onClose}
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
          {isModuleEnabled('subscriptions') && (
            <div className="premium-box">
              <Crown size={22} color="#fbbf24" />
              <h4>Go Premium!</h4>
              <p>Get up to 15% off service charges, priority support & more rate alerts.</p>
              <NavLink to="/subscriptions" className="btn-gold" onClick={onClose}>
                View Plans →
              </NavLink>
            </div>
          )}

          {isModuleEnabled('support') && (
            <NavLink to="/support" className="help-mini" onClick={onClose}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                <Headphones size={16} color="#93c5fd" />
                <span>
                  <strong style={{ display: 'block', fontSize: 12.5 }}>Need Help?</strong>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>Contact Support</span>
                </span>
              </span>
              <ChevronRight size={15} />
            </NavLink>
          )}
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