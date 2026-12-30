import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus, RefreshCw } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

function normStatus(s) {
  const low = String(s || 'pending').trim().toLowerCase();
  if (low === 'pending review' || low === 'pending') return 'pending';
  if (low === 'contacted') return 'contacted';
  if (low === 'confirmed') return 'confirmed';
  if (low === 'cancelled' || low === 'rejected') return 'rejected';
  return 'pending';
}

function statusLabel(s) {
  const n = normStatus(s);
  if (n === 'confirmed') return 'Confirmed';
  if (n === 'contacted') return 'Contacted';
  if (n === 'rejected') return 'Rejected';
  return 'Pending Review';
}

function statusClass(s) {
  const n = normStatus(s);
  if (n === 'confirmed') return 'status-pill status-confirmed';
  if (n === 'contacted') return 'status-pill status-contacted';
  if (n === 'rejected') return 'status-pill status-rejected';
  return 'status-pill status-pending';
}

function formatRate(rate) {
  const num = Number(rate || 0);
  if (!Number.isFinite(num)) return '0.00';
  return num > 0 && num < 1 ? num.toFixed(4) : num.toFixed(2);
}

const FILTER_TABS = [
  ['all', 'All'],
  ['pending', 'Pending Review'],
  ['contacted', 'Contacted'],
  ['confirmed', 'Confirmed'],
  ['rejected', 'Rejected'],
];

export default function MyRequestsPage() {
  const {
    exchangeRequests,
    syncingData,
    syncBackendData,
    searchQuery = '',
    showToast,
  } = useApp();
  const [statusFilter, setStatusFilter] = useState('all');

  const q = String(searchQuery || '').trim().toLowerCase();
  const filtered = exchangeRequests.filter((r) => {
    const matchesStatus = statusFilter === 'all' || normStatus(r.request_status) === statusFilter;
    const matchesSearch =
      !q ||
      String(r.reference_number || '').toLowerCase().includes(q) ||
      String(r.from_currency || '').toLowerCase().includes(q) ||
      String(r.to_currency || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header" style={{ flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <ClipboardList size={20} color="#2563eb" /> My Exchange Enquiries
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Track your submitted forex enquiries and callback status.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <button
              type="button"
              className="btn-outline"
              style={{ width: 'auto', padding: '7px 11px', fontSize: 12.5 }}
              onClick={() => syncBackendData()}
              disabled={syncingData}
            >
              <RefreshCw size={13} /> {syncingData ? 'Syncing...' : 'Refresh'}
            </button>
            <Link to="/exchange" className="btn-primary">
              <Plus size={16} /> New Enquiry
            </Link>
          </div>
        </div>

        <div className="tf-pills" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
          {FILTER_TABS.map(([val, label]) => (
            <button
              key={val}
              type="button"
              className={'tf-pill ' + (statusFilter === val ? 'active' : '')}
              onClick={() => setStatusFilter(val)}
            >
              {label}
            </button>
          ))}
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference #</th>
                <th>Pair</th>
                <th>Amount</th>
                <th>Est. Rate</th>
                <th>Est. Fee</th>
                <th>Est. Total</th>
                <th>Callback</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {syncingData && exchangeRequests.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    Loading your exchange enquiries...
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No exchange enquiries match this filter.
                  </td>
                </tr>
              ) : (
                filtered.map((req) => (
                  <tr key={req._id}>
                    <td>
                      <strong>{req.reference_number}</strong>
                    </td>
                    <td>
                      {req.from_currency} → {req.to_currency}
                    </td>
                    <td>
                      {Number(req.from_amount || 0).toLocaleString()} {req.from_currency}
                    </td>
                    <td>{formatRate(req.exchange_rate ?? req.applied_rate)}</td>
                    <td>₹{Number(req.service_charge ?? req.net_fee ?? 0).toFixed(2)}</td>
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
                      {req.callback_requested ? (
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ width: 'auto', padding: '4px 8px', fontSize: 11 }}
                          onClick={() =>
                            showToast(
                              'Callback noted for ' +
                                req.reference_number +
                                ' (' +
                                (req.contact_phone || 'registered phone') +
                                ').'
                            )
                          }
                        >
                          Requested
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: '#94a3b8' }}>No</span>
                      )}
                    </td>
                    <td>
                      <span className={statusClass(req.request_status)}>
                        {statusLabel(req.request_status)}
                      </span>
                    </td>
                    <td style={{ color: '#64748b', fontSize: 12.5 }}>{req.created_at}</td>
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