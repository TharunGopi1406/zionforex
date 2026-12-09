import { useState } from 'react';
import { ClipboardList, PhoneCall } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function EmployeeEnquiriesPage() {
  const { exchangeRequests, setExchangeRequests, searchQuery, showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState('All');

  const updateStatus = (id, nextStatus) => {
    setExchangeRequests((prev) =>
      prev.map((req) => (req._id === id ? { ...req, request_status: nextStatus } : req))
    );
    showToast('Enquiry status updated to ' + nextStatus + '.');
  };

  const q = searchQuery.trim().toLowerCase();
  const filtered = exchangeRequests.filter((r) => {
    const matchesStatus = statusFilter === 'All' || r.request_status === statusFilter;
    const matchesSearch =
      !q ||
      r.reference_number.toLowerCase().includes(q) ||
      (r.customer_name || '').toLowerCase().includes(q) ||
      r.from_currency.toLowerCase().includes(q);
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
              <ClipboardList size={20} color="#2563eb" /> Assigned Exchange Enquiries
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Contact customers for offline verification and update enquiry progress.
            </p>
          </div>
          <div className="tf-pills" style={{ flexWrap: 'wrap' }}>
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
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference #</th>
                <th>Customer</th>
                <th>Contact</th>
                <th>Pair & Amount</th>
                <th>Est. Total</th>
                <th>Status</th>
                <th>Update Status</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((req) => (
                <tr key={req._id}>
                  <td>
                    <strong>{req.reference_number}</strong>
                    <div style={{ fontSize: 11.5, color: '#64748b' }}>{req.created_at}</div>
                  </td>
                  <td>{req.customer_name || 'Customer'}</td>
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
                      {req.from_amount.toLocaleString()} {req.from_currency}
                    </strong>{' '}
                    → {req.to_currency}
                  </td>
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
                    <span className={statusClass(req.request_status)}>{req.request_status}</span>
                  </td>
                  <td>
                    <select
                      className="input-control"
                      style={{ padding: '6px 8px', fontSize: 12.5, width: 'auto' }}
                      value={req.request_status}
                      onChange={(e) => updateStatus(req._id, e.target.value)}
                    >
                      <option value="Pending Review">Pending Review</option>
                      <option value="Contacted">Contacted</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
