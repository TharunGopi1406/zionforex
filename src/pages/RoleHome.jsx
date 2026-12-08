import { Link } from 'react-router-dom';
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
