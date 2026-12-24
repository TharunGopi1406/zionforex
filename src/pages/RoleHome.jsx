import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ClipboardList,
  BellRing,
  Ticket,
  Users,
  Sliders,
  Activity,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import { api } from '../shared/services/api';
import Dashboard from './Dashboard';

function normStatus(s) {
  const low = String(s || 'pending').trim().toLowerCase();
  if (low === 'pending review') return 'pending';
  if (low === 'cancelled' || low === 'rejected') return 'rejected';
  if (low === 'contacted') return 'contacted';
  if (low === 'confirmed') return 'confirmed';
  return 'pending';
}

export default function RoleHome() {
  const {
    currentUser,
    exchangeRequests,
    setExchangeRequests,
    rateAlerts,
    plans,
    users,
    setUsers,
    showToast,
  } = useApp();
  const role = currentUser ? currentUser.role : 'customer';
  const [loading, setLoading] = useState(false);

  const refreshData = useCallback(
    async (notify = false) => {
      if (role === 'customer' || !localStorage.getItem('zion_token')) return;
      setLoading(true);
      try {
        if (role === 'admin') {
          const [uList, exList] = await Promise.all([api.getUsers(), api.getExchanges()]);
          if (Array.isArray(uList)) setUsers(uList);
          if (Array.isArray(exList)) setExchangeRequests(exList);
        } else {
          const exList = await api.getExchanges();
          if (Array.isArray(exList)) setExchangeRequests(exList);
        }
        if (notify) showToast('Dashboard overview refreshed.');
      } catch (err) {
        if (notify) showToast(err.message || 'Could not refresh dashboard.');
      } finally {
        setLoading(false);
      }
    },
    [role, setUsers, setExchangeRequests, showToast]
  );

  useEffect(() => {
    refreshData(false);
  }, [refreshData]);

  const unassignedCount = useMemo(
    () => exchangeRequests.filter((r) => !r.assigned_to).length,
    [exchangeRequests]
  );

  if (role === 'customer') {
    return <Dashboard />;
  }

  if (role === 'employee') {
    const myId = String(currentUser?._id || '');
    const assignedToMe = exchangeRequests.filter(
      (r) => String(r.assigned_to || '') === myId
    ).length;
    const pendingCount = exchangeRequests.filter(
      (r) => normStatus(r.request_status) === 'pending'
    ).length;
    const triggeredAlerts = rateAlerts.filter(
      (a) => String(a.alert_status || a.status || '').toLowerCase() === 'triggered'
    ).length;

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <section className="welcome-banner">
          <div>
            <h1>Staff Workspace — {currentUser.full_name}</h1>
            <p>
              Review assigned exchange enquiries, follow up on triggered target-rate alerts, and
              resolve customer tickets.
            </p>
          </div>
        </section>

        <div
          className="kpi-grid"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}
        >
          <div className="card">
            <span className="field-label">Assigned to Me</span>
            <h2 style={{ fontSize: 28, margin: '6px 0' }}>{assignedToMe}</h2>
            <Link to="/employee/enquiries" className="view-all-link">
              <UserCheck size={14} /> Open My Work →
            </Link>
          </div>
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

  // Admin Overview (clean KPI hub)
  const customerCount = users.filter((u) => u.role === 'customer').length;
  const employeeCount = users.filter((u) => u.role === 'employee').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section
        className="welcome-banner"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <h1>Admin Control Center — {currentUser.full_name}</h1>
          <p>
            Oversee service charges, subscription tiers, KYC reviews, employee workload, and login
            security logs.
          </p>
        </div>
        <button
          type="button"
          className="btn-outline"
          style={{
            width: 'auto',
            background: '#ffffff',
            color: '#1e293b',
            padding: '7px 12px',
            fontSize: 12.5,
          }}
          onClick={() => refreshData(true)}
          disabled={loading}
        >
          <RefreshCw size={13} /> {loading ? 'Refreshing...' : 'Refresh'}
        </button>
      </section>

      <div
        className="kpi-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))' }}
      >
        <div className="card">
          <span className="field-label">Registered Customers</span>
          <h2 style={{ fontSize: 28, margin: '6px 0' }}>{customerCount}</h2>
          <Link to="/admin/kyc" className="view-all-link">
            <Users size={14} /> Manage Users & KYC →
          </Link>
        </div>

        <div className="card">
          <span className="field-label">Unassigned Enquiries</span>
          <h2
            style={{
              fontSize: 28,
              margin: '6px 0',
              color: unassignedCount > 0 ? '#b45309' : '#0f172a',
            }}
          >
            {unassignedCount}
          </h2>
          <Link to="/admin/workload" className="view-all-link">
            <UserCheck size={14} /> Staff Workload & Assign ({exchangeRequests.length}) →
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
          <span className="field-label">Staff & Security Logs</span>
          <h2 style={{ fontSize: 28, margin: '6px 0' }}>{employeeCount}</h2>
          <Link to="/admin/logs" className="view-all-link">
            <Activity size={14} /> Active Staff · View Logs →
          </Link>
        </div>
      </div>
    </div>
  );
}