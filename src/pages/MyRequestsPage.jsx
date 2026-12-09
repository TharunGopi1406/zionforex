import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, Plus } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function MyRequestsPage() {
  const { exchangeRequests, searchQuery, showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');

  const q = searchQuery.trim().toLowerCase();
  const filtered = exchangeRequests.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.request_status === statusFilter;
    const matchesSearch =
      !q ||
      r.reference_number.toLowerCase().includes(q) ||
      r.from_currency.toLowerCase().includes(q) ||
      r.to_currency.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const statusClass = (status) => {
    if (status === 'Confirmed') return 'status-pill status-confirmed';
    if (status === 'Contacted') return 'status-pill status-contacted';
    if (status === 'Cancelled' || status === 'Rejected') return 'status-pill status-rejected';
    return 'status-pill status-pending';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <ClipboardList size={20} color="#2563eb" /> My Exchange Enquiries
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Track your submitted forex enquiries and callback status.
            </p>
          </div>
          <Link to="/exchange" className="btn-primary">
            <Plus size={16} /> New Enquiry
          </Link>
        </div>

        <div className="tf-pills" style={{ marginBottom: 16, flexWrap: 'wrap' }}>
          {['All', 'Pending Review', 'Contacted', 'Confirmed'].map((st) => (
            <button
              key={st}
              type="button"
              className={'tf-pill ' + (statusFilter === st ? 'active' : '')}
              onClick={() => setStatusFilter(st)}
            >
              {st}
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
              {filtered.map((req) => (
                <tr key={req._id}>
                  <td>
                    <strong>{req.reference_number}</strong>
                  </td>
                  <td>
                    {req.from_currency} → {req.to_currency}
                  </td>
                  <td>
                    {req.from_amount.toLocaleString()} {req.from_currency}
                  </td>
                  <td>{Number(req.exchange_rate).toFixed(2)}</td>
                  <td>₹{Number(req.service_charge || 0).toFixed(2)}</td>
                  <td>
                    <strong>
                      {req.to_currency === 'INR' ? '₹' : ''}
                      {Number(req.estimated_amount).toLocaleString('en-IN', {
                        maximumFractionDigits: 2,
                      })}{' '}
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
                              req.contact_phone +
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
                    <span className={statusClass(req.request_status)}>{req.request_status}</span>
                  </td>
                  <td style={{ color: '#64748b', fontSize: 12.5 }}>{req.created_at}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={9} style={{ textAlign: 'center', color: '#64748b', padding: 24 }}>
                    No exchange enquiries match this filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
