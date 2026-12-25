import { useState, useEffect, useCallback, useMemo } from 'react';
import { ClipboardList, PhoneCall, RefreshCw, UserCheck } from 'lucide-react';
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
  if (n === 'pending') return 'Pending Review';
  if (n === 'contacted') return 'Contacted';
  if (n === 'confirmed') return 'Confirmed';
  return 'Rejected';
}

function statusClass(status) {
  const n = normStatus(status);
  if (n === 'confirmed') return 'status-pill status-confirmed';
  if (n === 'contacted') return 'status-pill status-contacted';
  if (n === 'rejected') return 'status-pill status-rejected';
  return 'status-pill status-pending';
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

export default function EmployeeEnquiriesPage() {
  const { currentUser, exchangeRequests, setExchangeRequests, searchQuery = '', showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');
  const [scopeFilter, setScopeFilter] = useState('all');
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState('');

  const loadEnquiries = useCallback(
    async (notify = false) => {
      if (!localStorage.getItem('zion_token')) return;
      setLoading(true);
      try {
        const list = await api.getExchanges();
        if (Array.isArray(list)) {
          setExchangeRequests(list.map(normalizeExchangeItem));
        }
        if (notify) showToast('Enquiries refreshed.');
      } catch (err) {
        if (notify) showToast(err.message || 'Could not load enquiries.');
      } finally {
        setLoading(false);
      }
    },
    [setExchangeRequests, showToast]
  );

  useEffect(() => {
    loadEnquiries(false);
  }, [loadEnquiries]);

  const updateStatus = async (id, nextStatus) => {
    setBusyId(id);
    try {
      const updated = await api.updateExchangeStatus(id, { request_status: nextStatus });
      const norm = normalizeExchangeItem(updated);
      setExchangeRequests((prev) =>
        prev.map((req) => (String(req._id) === String(id) ? norm : req))
      );
      showToast(`Enquiry status updated to ${statusLabel(nextStatus)}.`);
    } catch (err) {
      showToast(err.message || 'Could not update enquiry status.');
    } finally {
      setBusyId('');
    }
  };

  const myId = String(currentUser?._id || '');
  const q = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return exchangeRequests.filter((r) => {
      const st = normStatus(r.request_status);
      const matchesStatus = statusFilter === 'all' || st === statusFilter;
      const matchesScope =
        scopeFilter === 'all' ||
        (scopeFilter === 'mine' && String(r.assigned_to || '') === myId) ||
        (scopeFilter === 'unassigned' && !r.assigned_to);
      const matchesSearch =
        !q ||
        String(r.reference_number || '').toLowerCase().includes(q) ||
        String(r.customer_name || '').toLowerCase().includes(q) ||
        String(r.from_currency || '').toLowerCase().includes(q) ||
        String(r.assigned_to_name || '').toLowerCase().includes(q);
      return matchesStatus && matchesScope && matchesSearch;
    });
  }, [exchangeRequests, statusFilter, scopeFilter, myId, q]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <ClipboardList size={20} color="#2563eb" /> Assigned Exchange Enquiries
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Contact customers for offline verification and update enquiry progress.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn-outline"
              style={{ width: 'auto', padding: '6px 10px', fontSize: 12 }}
              onClick={() => loadEnquiries(true)}
              disabled={loading}
            >
              <RefreshCw size={13} /> {loading ? 'Refreshing...' : 'Refresh'}
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, marginBottom: 14 }}>
          <div className="tf-pills" style={{ flexWrap: 'wrap' }}>
            {[
              ['all', 'All'],
              ['mine', 'Assigned to Me'],
              ['unassigned', 'Unassigned'],
            ].map(([val, label]) => (
              <button
                key={val}
                type="button"
                className={'tf-pill ' + (scopeFilter === val ? 'active' : '')}
                onClick={() => setScopeFilter(val)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className="tf-pills" style={{ flexWrap: 'wrap' }}>
            {[
              ['all', 'All Statuses'],
              ['pending', 'Pending'],
              ['contacted', 'Contacted'],
              ['confirmed', 'Confirmed'],
              ['rejected', 'Rejected'],
            ].map(([st, label]) => (
              <button
                key={st}
                type="button"
                className={'tf-pill ' + (statusFilter === st ? 'active' : '')}
                onClick={() => setStatusFilter(st)}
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
                <th>Reference #</th>
                <th>Customer</th>
                <th>Assigned To</th>
                <th>Contact</th>
                <th>Pair & Amount</th>
                <th>Est. Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', color: '#64748b', padding: 20 }}>
                    No enquiries match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => {
                  const st = normStatus(req.request_status);
                  const isMine = String(req.assigned_to || '') === myId;
                  return (
                    <tr key={req._id}>
                      <td>
                        <strong>{req.reference_number}</strong>
                        <div style={{ fontSize: 11.5, color: '#64748b' }}>
                          {req.created_at ||
                            (req.createdAt
                              ? new Date(req.createdAt).toLocaleDateString('en-IN')
                              : '—')}
                        </div>
                      </td>
                      <td>{req.customer_name || 'Customer'}</td>
                      <td>
                        {req.assigned_to_name ? (
                          <span
                            className={isMine ? 'status-pill status-confirmed' : 'status-pill status-pending'}
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                          >
                            <UserCheck size={11} /> {isMine ? 'You' : req.assigned_to_name}
                          </span>
                        ) : (
                          <span style={{ fontSize: 12, color: '#94a3b8' }}>Unassigned</span>
                        )}
                      </td>
                      <td>
                        <div style={{ fontSize: 12.5 }}>{req.contact_phone || '—'}</div>
                        {req.callback_requested && (
                          <span
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 11,
                              color: '#2563eb',
                              fontWeight: 600,
                            }}
                          >
                            <PhoneCall size={11} /> Callback Requested
                          </span>
                        )}
                      </td>
                      <td>
                        <strong>
                          {Number(req.from_amount || 0).toLocaleString()} {req.from_currency}
                        </strong>{' '}
                        → {req.to_currency}
                      </td>
                      <td>
                        <strong>
                          {req.to_currency === 'INR' ? '₹' : ''}
                          {Number(req.estimated_amount ?? req.estimated_inr ?? 0).toLocaleString(
                            'en-IN',
                            { maximumFractionDigits: 2 }
                          )}{' '}
                          {req.to_currency !== 'INR' ? req.to_currency : ''}
                        </strong>
                      </td>
                      <td>
                        <span className={statusClass(st)}>{statusLabel(st)}</span>
                      </td>
                      <td>
                        <select
                          className="input-control"
                          disabled={busyId === req._id}
                          style={{ padding: '6px 8px', fontSize: 12.5, width: 'auto' }}
                          value={st}
                          onChange={(e) => updateStatus(req._id, e.target.value)}
                        >
                          <option value="pending">Pending Review</option>
                          <option value="contacted">Contacted</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}