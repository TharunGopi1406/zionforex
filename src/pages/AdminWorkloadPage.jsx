import { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ClipboardList, UserCheck, Eye, RefreshCw } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';
import { api } from '../shared/services/api';

function normStatus(s) {
  const low = String(s || 'pending').trim().toLowerCase();
  if (low === 'pending review') return 'pending';
  if (low === 'cancelled' || low === 'rejected') return 'rejected';
  if (low === 'contacted') return 'contacted';
  if (low === 'confirmed') return 'confirmed';
  return 'pending';
}

function statusLabel(s) {
  const n = normStatus(s);
  if (n === 'pending') return 'Pending';
  if (n === 'contacted') return 'Contacted';
  if (n === 'confirmed') return 'Confirmed';
  return 'Rejected';
}

function statusClass(s) {
  const n = normStatus(s);
  if (n === 'confirmed') return 'status-pill status-confirmed';
  if (n === 'contacted') return 'status-pill status-contacted';
  if (n === 'rejected') return 'status-pill status-rejected';
  return 'status-pill status-pending';
}

function formatDateTime(val) {
  if (!val) return '—';
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

function normalizeExchangeItem(req) {
  const fromCurr = String(req.from_currency || 'USD').toUpperCase();
  const amount = Number(req.from_amount ?? 0);
  const rate = Number(req.exchange_rate ?? req.applied_rate ?? 0);
  const fee = Number(req.service_charge ?? req.net_fee ?? 0);
  const discount = Number(req.discount_amount ?? 0);
  const computedFromInr = fromCurr === 'INR' && rate > 0 ? amount * rate : 0;
  const estAmt = Number(
    req.estimated_amount ?? (fromCurr === 'INR' ? computedFromInr : req.estimated_inr) ?? 0
  );

  return {
    ...req,
    from_currency: fromCurr,
    to_currency: String(req.to_currency || 'INR').toUpperCase(),
    from_amount: amount,
    exchange_rate: rate,
    applied_rate: rate,
    service_charge: fee,
    net_fee: fee,
    discount_amount: discount,
    estimated_amount: estAmt,
    estimated_inr: Number(req.estimated_inr ?? (fromCurr === 'INR' ? amount : estAmt) ?? 0),
    customer_name: req.customer_name || req.user_id?.full_name || 'Customer',
  };
}

export default function AdminWorkloadPage() {
  const {
    currentUser,
    exchangeRequests,
    setExchangeRequests,
    users,
    setUsers,
    searchQuery = '',
    showToast,
  } = useApp();

  const [loading, setLoading] = useState(false);
  const [assigningId, setAssigningId] = useState('');
  const [workFilter, setWorkFilter] = useState('all');

  const refreshData = useCallback(
    async (notify = false) => {
      if (!localStorage.getItem('zion_token')) return;
      setLoading(true);
      try {
        const [uList, exList] = await Promise.all([api.getUsers(), api.getExchanges()]);
        if (Array.isArray(uList)) setUsers(uList);
        if (Array.isArray(exList)) setExchangeRequests(exList.map(normalizeExchangeItem));
        if (notify) showToast('Workload and enquiries refreshed.');
      } catch (err) {
        if (notify) showToast(err.message || 'Could not load workload data.');
      } finally {
        setLoading(false);
      }
    },
    [setUsers, setExchangeRequests, showToast]
  );

  useEffect(() => {
    refreshData(false);
  }, [refreshData]);

  const employees = useMemo(() => users.filter((u) => u.role === 'employee'), [users]);

  const employeeStats = useMemo(() => {
    return employees.map((emp) => {
      const empId = String(emp._id);
      const assigned = exchangeRequests.filter((r) => String(r.assigned_to || '') === empId);
      const pending = assigned.filter((r) => normStatus(r.request_status) === 'pending').length;
      const contacted = assigned.filter((r) => normStatus(r.request_status) === 'contacted').length;
      const completed = assigned.filter((r) => {
        const st = normStatus(r.request_status);
        return st === 'confirmed' || st === 'rejected';
      }).length;

      const completionPct = assigned.length
        ? Math.round((completed / assigned.length) * 100)
        : 0;

      const actedDates = exchangeRequests
        .filter(
          (r) => String(r.updated_by || '') === empId && (r.last_action_at || r.updatedAt)
        )
        .map((r) => new Date(r.last_action_at || r.updatedAt).getTime())
        .filter((t) => Number.isFinite(t));

      const lastActionAt = actedDates.length ? new Date(Math.max(...actedDates)) : null;

      return {
        emp,
        assignedCount: assigned.length,
        pending,
        contacted,
        completed,
        completionPct,
        lastActionAt,
      };
    });
  }, [employees, exchangeRequests]);

  const unassignedCount = useMemo(
    () => exchangeRequests.filter((r) => !r.assigned_to).length,
    [exchangeRequests]
  );

  const inProgressCount = useMemo(
    () =>
      exchangeRequests.filter((r) => {
        const st = normStatus(r.request_status);
        return st === 'pending' || st === 'contacted';
      }).length,
    [exchangeRequests]
  );

  const completedCount = useMemo(
    () =>
      exchangeRequests.filter((r) => {
        const st = normStatus(r.request_status);
        return st === 'confirmed' || st === 'rejected';
      }).length,
    [exchangeRequests]
  );

  const filteredEnquiries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return exchangeRequests.filter((r) => {
      const st = normStatus(r.request_status);
      const matchesFilter =
        workFilter === 'all' ||
        (workFilter === 'unassigned' && !r.assigned_to) ||
        (workFilter === 'pending' && (st === 'pending' || st === 'contacted')) ||
        (workFilter === 'completed' && (st === 'confirmed' || st === 'rejected'));
      if (!matchesFilter) return false;
      if (!q) return true;
      return [
        r.reference_number,
        r.customer_name,
        r.from_currency,
        r.to_currency,
        r.assigned_to_name,
        r.contact_phone,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [exchangeRequests, workFilter, searchQuery]);

  const handleAssign = async (enquiryId, employeeId) => {
    setAssigningId(enquiryId);
    try {
      const updated = await api.assignExchange(enquiryId, employeeId || null);
      const norm = normalizeExchangeItem(updated);
      setExchangeRequests((prev) =>
        prev.map((r) => (String(r._id) === String(enquiryId) ? norm : r))
      );
      showToast(
        employeeId
          ? `${norm.reference_number} assigned to ${norm.assigned_to_name}.`
          : `${norm.reference_number} unassigned.`
      );
    } catch (err) {
      showToast(err.message || 'Could not assign enquiry.');
    } finally {
      setAssigningId('');
    }
  };

  if (currentUser?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div
        className="kpi-grid"
        style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))' }}
      >
        <section className="card" style={{ padding: 16 }}>
          <span className="field-label">Active Staff</span>
          <h2 style={{ fontSize: 24, margin: '4px 0 0' }}>{employees.length}</h2>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <span className="field-label">Unassigned Enquiries</span>
          <h2
            style={{
              fontSize: 24,
              margin: '4px 0 0',
              color: unassignedCount > 0 ? '#b45309' : '#0f172a',
            }}
          >
            {unassignedCount}
          </h2>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <span className="field-label">In Progress</span>
          <h2 style={{ fontSize: 24, margin: '4px 0 0', color: '#1d4ed8' }}>{inProgressCount}</h2>
        </section>
        <section className="card" style={{ padding: 16 }}>
          <span className="field-label">Completed</span>
          <h2 style={{ fontSize: 24, margin: '4px 0 0', color: '#15803d' }}>{completedCount}</h2>
        </section>
      </div>

      {/* Employee Work Progress */}
      <section className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <UserCheck size={20} color="#2563eb" /> Employee Work Progress
            </h1>
            <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 3 }}>
              Track whether each employee is completing their assigned enquiries and when they last
              took action.
            </p>
          </div>
          <button
            type="button"
            className="btn-outline"
            style={{ width: 'auto', padding: '6px 12px', fontSize: 12 }}
            onClick={() => refreshData(true)}
            disabled={loading}
          >
            <RefreshCw size={13} /> {loading ? 'Refreshing...' : 'Refresh'}
          </button>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Assigned</th>
                <th>Pending</th>
                <th>Contacted</th>
                <th>Completed</th>
                <th>Completion</th>
                <th>Last Action</th>
                <th>Profile</th>
              </tr>
            </thead>
            <tbody>
              {employeeStats.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: '#64748b', padding: 18 }}>
                    No employee accounts found.
                  </td>
                </tr>
              ) : (
                employeeStats.map(
                  ({
                    emp,
                    assignedCount,
                    pending,
                    contacted,
                    completed,
                    completionPct,
                    lastActionAt,
                  }) => (
                    <tr key={emp._id}>
                      <td>
                        <strong>{emp.full_name}</strong>
                        <div style={{ fontSize: 11.5, color: '#64748b', fontFamily: 'monospace' }}>
                          {emp.customer_id || emp.email}
                        </div>
                      </td>
                      <td>
                        <strong>{assignedCount}</strong>
                      </td>
                      <td
                        style={{
                          color: pending > 0 ? '#b91c1c' : '#64748b',
                          fontWeight: pending > 0 ? 700 : 400,
                        }}
                      >
                        {pending}
                      </td>
                      <td style={{ color: contacted > 0 ? '#1d4ed8' : '#64748b' }}>{contacted}</td>
                      <td style={{ color: '#15803d', fontWeight: 600 }}>{completed}</td>
                      <td style={{ minWidth: 130 }}>
                        {assignedCount === 0 ? (
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>No work assigned</span>
                        ) : (
                          <div>
                            <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 4 }}>
                              {completionPct}%
                            </div>
                            <div
                              style={{
                                height: 7,
                                borderRadius: 999,
                                background: '#e2e8f0',
                                overflow: 'hidden',
                              }}
                            >
                              <div
                                style={{
                                  width: `${completionPct}%`,
                                  height: '100%',
                                  background:
                                    completionPct >= 70
                                      ? '#16a34a'
                                      : completionPct >= 30
                                      ? '#f59e0b'
                                      : '#ef4444',
                                }}
                              />
                            </div>
                          </div>
                        )}
                      </td>
                      <td style={{ fontSize: 12, whiteSpace: 'nowrap', color: '#475569' }}>
                        {formatDateTime(lastActionAt)}
                      </td>
                      <td>
                        <Link
                          to={`/admin/users/${emp._id}`}
                          className="btn-outline"
                          style={{
                            width: 'auto',
                            padding: '5px 9px',
                            fontSize: 11.5,
                            color: '#2563eb',
                            borderColor: '#bfdbfe',
                            background: '#eff6ff',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 4,
                            textDecoration: 'none',
                          }}
                        >
                          <Eye size={12} /> Details
                        </Link>
                      </td>
                    </tr>
                  )
                )
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Assign & Monitor Enquiries */}
      <section className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h2 className="card-title" style={{ fontSize: 18 }}>
              <ClipboardList size={18} color="#2563eb" /> Assign & Monitor Enquiries
            </h2>
            <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 3 }}>
              Assign incoming enquiries to staff and monitor progress in real time.
            </p>
          </div>
          <div className="tf-pills" style={{ flexWrap: 'wrap' }}>
            {[
              ['all', 'All'],
              ['unassigned', `Unassigned (${unassignedCount})`],
              ['pending', 'In Progress'],
              ['completed', 'Completed'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={'tf-pill ' + (workFilter === val ? 'active' : '')}
                onClick={() => setWorkFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Customer</th>
                <th>Pair & Amount</th>
                <th>Status</th>
                <th>Assign Employee</th>
                <th>Last Updated</th>
              </tr>
            </thead>
            <tbody>
              {filteredEnquiries.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', color: '#64748b', padding: 18 }}>
                    No enquiries match this filter.
                  </td>
                </tr>
              ) : (
                filteredEnquiries.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <strong>{req.reference_number}</strong>
                      <div style={{ fontSize: 11, color: '#64748b' }}>
                        {formatDateTime(req.createdAt)}
                      </div>
                    </td>
                    <td>
                      {req.customer_name || 'Customer'}
                      {req.callback_requested && (
                        <div style={{ fontSize: 11, color: '#2563eb', fontWeight: 600 }}>
                          Callback: {req.contact_phone || 'Requested'}
                        </div>
                      )}
                    </td>
                    <td>
                      <strong>
                        {Number(req.from_amount || 0).toLocaleString()} {req.from_currency}
                      </strong>{' '}
                      → {req.to_currency}
                    </td>
                    <td>
                      <span className={statusClass(req.request_status)}>
                        {statusLabel(req.request_status)}
                      </span>
                    </td>
                    <td>
                      <select
                        className="input-control"
                        disabled={assigningId === req._id}
                        style={{ padding: '6px 8px', fontSize: 12.5, width: 'auto', minWidth: 160 }}
                        value={req.assigned_to || ''}
                        onChange={(e) => handleAssign(req._id, e.target.value)}
                      >
                        <option value="">Unassigned</option>
                        {employees.map((emp) => (
                          <option key={emp._id} value={emp._id}>
                            {emp.full_name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td style={{ fontSize: 12, color: '#475569' }}>
                      {req.updated_by_name ? (
                        <>
                          <div>
                            <strong>{req.updated_by_name}</strong>
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>
                            {formatDateTime(req.last_action_at || req.updatedAt)}
                          </div>
                        </>
                      ) : (
                        <span style={{ color: '#94a3b8' }}>Not worked yet</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}