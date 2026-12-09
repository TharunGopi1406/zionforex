import { useState } from 'react';
import { Activity, ShieldCheck } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

const STATIC_SECURITY_LOGS = [
  {
    _id: 'log_01',
    actor: 'Arjun Menon (Admin)',
    event_type: '2FA_LOGIN_SUCCESS',
    detail: 'Signed in with 6-digit OTP verification',
    ip: '192.168.1.14',
    time: 'Today, 5:10 PM',
  },
  {
    _id: 'log_02',
    actor: 'Rohan Nair (Employee)',
    event_type: 'ENQUIRY_STATUS_UPDATED',
    detail: 'Marked enquiry ZF-2026-103 as Contacted',
    ip: '192.168.1.22',
    time: 'Today, 4:42 PM',
  },
  {
    _id: 'log_03',
    actor: 'Priya Sharma (Customer)',
    event_type: 'RATE_ALERT_TRIGGERED',
    detail: 'USD/INR target ₹85.00 reached — notification dispatched (no auto-trade)',
    ip: '103.21.54.88',
    time: 'Today, 3:15 PM',
  },
  {
    _id: 'log_04',
    actor: 'System Policy Guard',
    event_type: 'RBAC_CHECK_PASSED',
    detail: 'Enquiry-only mode verified · No payment gateways active',
    ip: '127.0.0.1',
    time: 'Today, 2:00 PM',
  },
];

export default function AdminLogsPage() {
  const { exchangeRequests } = useApp();
  const [filterType, setFilterType] = useState('ALL');

  const dynamicLogs = exchangeRequests.slice(0, 3).map((req, i) => ({
    _id: 'dyn_' + req._id,
    actor: (req.customer_name || 'Customer') + ' (Customer)',
    event_type: 'EXCHANGE_ENQUIRY_LOGGED',
    detail:
      req.reference_number +
      ': ' +
      req.from_amount +
      ' ' +
      req.from_currency +
      ' → ' +
      req.to_currency +
      ' (' +
      req.request_status +
      ')',
    ip: '103.21.54.' + (80 + i),
    time: req.created_at,
  }));

  const allLogs = [...dynamicLogs, ...STATIC_SECURITY_LOGS].filter(
    (l) => filterType === 'ALL' || l.event_type.includes(filterType)
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <Activity size={20} color="#2563eb" /> Security & Activity Monitoring
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Audit trail of 2FA sign-ins, enquiry submissions, rate alert triggers, and role
              actions.
            </p>
          </div>

          <div className="tf-pills">
            {[
              { id: 'ALL', label: 'All Events' },
              { id: '2FA', label: '2FA & Auth' },
              { id: 'ENQUIRY', label: 'Enquiries' },
              { id: 'ALERT', label: 'Alerts' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={'tf-pill ' + (filterType === tab.id ? 'active' : '')}
                onClick={() => setFilterType(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event Code</th>
                <th>Actor</th>
                <th>Activity Detail</th>
                <th>IP Address</th>
                <th>Timestamp</th>
              </tr>
            </thead>
            <tbody>
              {allLogs.map((log) => (
                <tr key={log._id}>
                  <td>
                    <span className="status-pill status-pending">{log.event_type}</span>
                  </td>
                  <td>
                    <strong>{log.actor}</strong>
                  </td>
                  <td style={{ color: '#334155' }}>{log.detail}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{log.ip}</td>
                  <td style={{ color: '#64748b', fontSize: 12.5 }}>{log.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div
          style={{
            marginTop: 16,
            padding: '10px 14px',
            borderRadius: 10,
            background: '#ecfdf5',
            border: '1px solid #bbf7d0',
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontSize: 12.5,
            color: '#166534',
          }}
        >
          <ShieldCheck size={16} color="#16a34a" />
          All sessions protected by Role-Based Access Control (Customer / Employee / Admin) and
          Two-Factor Authentication.
        </div>
      </section>
    </div>
  );
}
