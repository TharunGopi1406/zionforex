import { useState } from 'react';
import { HelpCircle, Ticket, Send, ChevronDown } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

const INITIAL_TICKETS = [
  {
    _id: 'tkt_301',
    ticket_number: 'TKT-2026-301',
    customer_name: 'Priya Sharma',
    subject: 'Clarification on Gold plan fee discount',
    category: 'Subscription & Billing',
    priority: 'Normal',
    status: 'Resolved',
    reply: 'Your 10% service-charge discount applies automatically to every exchange enquiry.',
    created_at: 'Nov 14, 2026',
  },
  {
    _id: 'tkt_302',
    ticket_number: 'TKT-2026-302',
    customer_name: 'Priya Sharma',
    subject: 'Documents needed for student travel forex enquiry',
    category: 'KYC & Documentation',
    priority: 'High',
    status: 'In Progress',
    reply: 'Please upload your Passport and PAN Card in Profile & KYC Vault for desk review.',
    created_at: 'Nov 16, 2026',
  },
];

const FAQS = [
  {
    q: 'Does Zion Forex process online payments or live currency trades?',
    a: 'No. Zion Forex is an enquiry-first management platform. You calculate estimated rates and charges online, submit an exchange enquiry, and a representative confirms final rates and settlement offline.',
  },
  {
    q: 'What happens when a Target-Rate Alert is triggered?',
    a: 'You and our desk receive an instant notification so you can submit or confirm an enquiry at that rate. Alerts never auto-execute a transaction.',
  },
  {
    q: 'How do subscription discounts apply?',
    a: 'Silver (5%), Gold (10%), and Platinum (15%) discounts are automatically deducted from the estimated service charge inside the Exchange Calculator.',
  },
];

export default function SupportPage() {
  const { currentUser, showToast } = useApp();
  const isStaff = currentUser && (currentUser.role === 'employee' || currentUser.role === 'admin');

  const [tickets, setTickets] = useState(INITIAL_TICKETS);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Exchange Enquiry');
  const [priority, setPriority] = useState('Normal');
  const [description, setDescription] = useState('');
  const [openFaq, setOpenFaq] = useState(0);

  const handleCreateTicket = (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      showToast('Please enter a subject and description.');
      return;
    }
    const created = {
      _id: 'tkt_' + Date.now(),
      ticket_number: 'TKT-2026-' + (301 + tickets.length),
      customer_name: currentUser ? currentUser.full_name : 'Customer',
      subject: subject.trim(),
      category,
      priority,
      status: 'Open',
      reply: 'Awaiting support desk response.',
      created_at: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setTickets((prev) => [created, ...prev]);
    setSubject('');
    setDescription('');
    showToast('Support ticket ' + created.ticket_number + ' submitted.');
  };

  const updateTicketStatus = (id, status) => {
    setTickets((prev) =>
      prev.map((t) =>
        t._id === id
          ? {
              ...t,
              status,
              reply:
                status === 'Resolved'
                  ? 'Resolved by Zion Forex Support Desk.'
                  : 'Assigned to representative for follow-up.',
            }
          : t
      )
    );
    showToast('Ticket status updated to ' + status + '.');
  };

  const statusClass = (st) => {
    if (st === 'Resolved') return 'status-pill status-confirmed';
    if (st === 'In Progress') return 'status-pill status-contacted';
    return 'status-pill status-pending';
  };

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        {!isStaff && (
          <section className="card">
            <div className="card-header">
              <div>
                <h1 className="card-title" style={{ fontSize: 20 }}>
                  <HelpCircle size={20} color="#2563eb" /> Raise a Support Ticket
                </h1>
                <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
                  Need help with an enquiry reference number, KYC verification, or subscription
                  tier? Our desk will respond shortly.
                </p>
              </div>
            </div>

            <form onSubmit={handleCreateTicket} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label className="field-label">Subject</label>
                <input
                  type="text"
                  className="input-control"
                  placeholder="Briefly summarize your question..."
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>

              <div className="kpi-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <div>
                  <label className="field-label">Category</label>
                  <select
                    className="input-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    <option value="Exchange Enquiry">Exchange Enquiry</option>
                    <option value="KYC & Documentation">KYC & Documentation</option>
                    <option value="Target-Rate Alerts">Target-Rate Alerts</option>
                    <option value="Subscription & Billing">Subscription & Billing</option>
                  </select>
                </div>

                <div>
                  <label className="field-label">Priority</label>
                  <select
                    className="input-control"
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                  >
                    <option value="Normal">Normal</option>
                    <option value="High">High</option>
                    <option value="Urgent">Urgent</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="field-label">Message / Details</label>
                <textarea
                  rows={3}
                  className="input-control"
                  placeholder="Include your enquiry reference number (e.g., ZF-2026-101) if applicable..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{ resize: 'vertical', fontFamily: 'inherit' }}
                />
              </div>

              <button type="submit" className="btn-primary" style={{ width: 'fit-content' }}>
                <Send size={15} /> Submit Support Ticket
              </button>
            </form>
          </section>
        )}

        <section className="card">
          <div className="card-header">
            <h2 className="card-title" style={{ fontSize: 18 }}>
              <Ticket size={18} color="#2563eb" />{' '}
              {isStaff ? 'Customer Support Ticket Queue' : 'My Support Tickets'}
            </h2>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  {isStaff && <th>Customer</th>}
                  <th>Subject & Desk Note</th>
                  <th>Category</th>
                  <th>Status</th>
                  {isStaff && <th>Action</th>}
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <strong>{t.ticket_number}</strong>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{t.created_at}</div>
                    </td>
                    {isStaff && <td>{t.customer_name}</td>}
                    <td>
                      <strong>{t.subject}</strong>
                      <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>{t.reply}</div>
                    </td>
                    <td style={{ fontSize: 12.5 }}>{t.category}</td>
                    <td>
                      <span className={statusClass(t.status)}>{t.status}</span>
                    </td>
                    {isStaff && (
                      <td>
                        <select
                          className="input-control"
                          style={{ padding: '5px 8px', fontSize: 12, width: 'auto' }}
                          value={t.status}
                          onChange={(e) => updateTicketStatus(t._id, e.target.value)}
                        >
                          <option value="Open">Open</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 12 }}>
            Frequently Asked Questions
          </h2>
          <div className="list-stack">
            {FAQS.map((item, idx) => (
              <div
                key={item.q}
                style={{
                  border: '1px solid #e6ecf5',
                  borderRadius: 10,
                  padding: '11px 13px',
                  background: openFaq === idx ? '#f8fafc' : '#fff',
                }}
              >
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                  style={{
                    width: '100%',
                    background: 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    textAlign: 'left',
                    fontWeight: 600,
                    fontSize: 13,
                    color: '#0f172a',
                    gap: 8,
                  }}
                >
                  <span>{item.q}</span>
                  <ChevronDown size={15} />
                </button>
                {openFaq === idx && (
                  <p style={{ fontSize: 12.5, color: '#475569', marginTop: 8, lineHeight: 1.45 }}>
                    {item.a}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
