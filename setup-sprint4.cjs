const fs = require('fs');
const path = require('path');

const files = {
  'src/pages/ProfilePage.jsx': `import { useState } from 'react';
import { User, Lock, FileText, UploadCloud, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function ProfilePage() {
  const { currentUser, setCurrentUser, setUsers, showToast } = useApp();

  const [fullName, setFullName] = useState(currentUser.full_name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');

  const [docType, setDocType] = useState('Passport');
  const [docNumber, setDocNumber] = useState('');
  const [fileName, setFileName] = useState('');
  const [documents, setDocuments] = useState([
    {
      _id: 'kyc_001',
      document_type: 'Passport',
      document_number: 'Z5849201',
      file_name: 'passport_front_scan.pdf',
      verification_status: currentUser.verification_status || 'approved',
      uploaded_at: 'Nov 10, 2026',
    },
  ]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...currentUser,
      full_name: fullName.trim() || currentUser.full_name,
      phone: phone.trim() || currentUser.phone,
    };
    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u._id === updatedUser._id ? updatedUser : u)));
    try {
      localStorage.setItem('zion_forex_user', JSON.stringify(updatedUser));
    } catch {
      // ignore storage errors
    }
    showToast('Profile details updated.');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (currentPwd !== currentUser.password) {
      showToast('Current password is incorrect.');
      return;
    }
    if (newPwd.length < 6) {
      showToast('New password must be at least 6 characters.');
      return;
    }
    const updatedUser = { ...currentUser, password: newPwd };
    setCurrentUser(updatedUser);
    setUsers((prev) => prev.map((u) => (u._id === updatedUser._id ? updatedUser : u)));
    try {
      localStorage.setItem('zion_forex_user', JSON.stringify(updatedUser));
    } catch {
      // ignore storage errors
    }
    setCurrentPwd('');
    setNewPwd('');
    showToast('Password updated successfully.');
  };

  const handleUploadKyc = (e) => {
    e.preventDefault();
    if (!docNumber.trim()) {
      showToast('Enter the document ID / number.');
      return;
    }
    const newDoc = {
      _id: 'kyc_' + Date.now(),
      document_type: docType,
      document_number: docNumber.trim().toUpperCase(),
      file_name: fileName || docType.toLowerCase().replace(/\\s+/g, '_') + '_copy.pdf',
      verification_status: 'pending',
      uploaded_at: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };
    setDocuments((prev) => [newDoc, ...prev]);
    setDocNumber('');
    setFileName('');
    showToast(docType + ' uploaded to KYC Vault (Pending Admin Review).');
  };

  const statusPill = (status) => {
    if (status === 'approved') return 'status-pill status-confirmed';
    if (status === 'rejected') return 'status-pill status-rejected';
    return 'status-pill status-pending';
  };

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        <section className="card">
          <div className="card-header">
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <User size={20} color="#2563eb" /> Account Profile & Security
            </h1>
            <span className={statusPill(currentUser.verification_status)}>
              KYC: {(currentUser.verification_status || 'pending').toUpperCase()}
            </span>
          </div>

          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="kpi-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label className="field-label">Full Name</label>
                <input
                  type="text"
                  className="input-control"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Email Address (Login ID)</label>
                <input
                  type="email"
                  className="input-control"
                  value={currentUser.email}
                  disabled
                  style={{ background: '#f1f5f9', color: '#64748b' }}
                />
              </div>
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div>
                <label className="field-label">Contact Phone</label>
                <input
                  type="tel"
                  className="input-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div>
                <label className="field-label">Account Role & 2FA</label>
                <div
                  className="input-control"
                  style={{
                    background: '#f8fafc',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    textTransform: 'capitalize',
                  }}
                >
                  <ShieldCheck size={15} color="#16a34a" />
                  {currentUser.role} · 2FA Enabled
                </div>
              </div>
            </div>

            <button type="submit" className="btn-primary" style={{ width: 'fit-content' }}>
              Save Profile Changes
            </button>
          </form>
        </section>

        <section className="card">
          <div className="card-header">
            <div>
              <h2 className="card-title" style={{ fontSize: 18 }}>
                <FileText size={18} color="#2563eb" /> KYC Document Vault
              </h2>
              <p style={{ fontSize: 12.5, color: '#64748b', marginTop: 3 }}>
                Upload Passport, PAN Card, or Aadhaar reference copies for forex enquiry verification.
              </p>
            </div>
          </div>

          <form
            onSubmit={handleUploadKyc}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 12,
              alignItems: 'end',
              marginBottom: 18,
            }}
          >
            <div>
              <label className="field-label">Document Type</label>
              <select
                className="input-control"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
              >
                <option value="Passport">Passport</option>
                <option value="PAN Card">PAN Card</option>
                <option value="Aadhaar ID">Aadhaar ID</option>
                <option value="University Admission Letter">University Admission Letter</option>
              </select>
            </div>

            <div>
              <label className="field-label">Document Number</label>
              <input
                type="text"
                className="input-control"
                placeholder="e.g., ABCDE1234F"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
              />
            </div>

            <div>
              <label className="field-label">Select File (PDF / JPG)</label>
              <input
                type="file"
                className="input-control"
                style={{ padding: '6px 8px', fontSize: 12 }}
                onChange={(e) =>
                  setFileName(e.target.files && e.target.files[0] ? e.target.files[0].name : '')
                }
              />
            </div>

            <button type="submit" className="btn-primary" style={{ height: 40 }}>
              <UploadCloud size={15} /> Upload Document
            </button>
          </form>

          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Document Type</th>
                  <th>Document #</th>
                  <th>File</th>
                  <th>Uploaded</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {documents.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <strong>{doc.document_type}</strong>
                    </td>
                    <td>{doc.document_number}</td>
                    <td style={{ fontSize: 12.5, color: '#475569' }}>{doc.file_name}</td>
                    <td style={{ fontSize: 12.5, color: '#64748b' }}>{doc.uploaded_at}</td>
                    <td>
                      <span className={statusPill(doc.verification_status)}>
                        {doc.verification_status.toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            <Lock size={17} color="#2563eb" /> Change Password
          </h2>
          <form onSubmit={handleChangePassword} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="field-label">Current Password</label>
              <input
                type="password"
                required
                className="input-control"
                value={currentPwd}
                onChange={(e) => setCurrentPwd(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">New Password</label>
              <input
                type="password"
                required
                placeholder="Minimum 6 characters"
                className="input-control"
                value={newPwd}
                onChange={(e) => setNewPwd(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-primary">
              Update Password
            </button>
          </form>
        </section>

        <section className="card" style={{ background: '#f8fafc' }}>
          <h3 className="card-title" style={{ fontSize: 14.5, marginBottom: 8 }}>
            <CheckCircle2 size={16} color="#16a34a" /> RBI LRS & KYC Compliance Note
          </h3>
          <p style={{ fontSize: 12.5, color: '#475569', lineHeight: 1.5 }}>
            Verified KYC documents speed up offline branch/desk confirmation when your exchange
            enquiry is reviewed by a Zion Forex representative.
          </p>
        </section>
      </div>
    </div>
  );
}
`,

  'src/pages/SupportPage.jsx': `import { useState } from 'react';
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
`,

  'src/pages/AdminKycPage.jsx': `import { Users, ShieldCheck } from 'lucide-react';
import { useApp } from '../shared/context/AppContext';

export default function AdminKycPage() {
  const { users, setUsers, showToast } = useApp();

  const updateKyc = (userId, verification_status) => {
    setUsers((prev) =>
      prev.map((u) => (u._id === userId ? { ...u, verification_status } : u))
    );
    showToast('Customer KYC status set to ' + verification_status.toUpperCase() + '.');
  };

  const toggleAccountStatus = (user) => {
    const next = user.account_status === 'suspended' ? 'active' : 'suspended';
    setUsers((prev) =>
      prev.map((u) => (u._id === user._id ? { ...u, account_status: next } : u))
    );
    showToast(user.full_name + ' account is now ' + next + '.');
  };

  const kycPill = (st) => {
    if (st === 'approved') return 'status-pill status-confirmed';
    if (st === 'rejected') return 'status-pill status-rejected';
    return 'status-pill status-pending';
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <div>
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <Users size={20} color="#2563eb" /> Customer Accounts & KYC Review
            </h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
              Approve or reject customer KYC verification and manage account access.
            </p>
          </div>
          <span className="status-pill status-pending">
            <ShieldCheck size={12} /> {users.length} Registered Accounts
          </span>
        </div>

        <div style={{ overflowX: 'auto' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Full Name</th>
                <th>Email & Phone</th>
                <th>Role</th>
                <th>Account Status</th>
                <th>KYC Verification</th>
                <th>Review Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>
                    <strong>{u.full_name}</strong>
                  </td>
                  <td>
                    <div>{u.email}</div>
                    <div style={{ fontSize: 12, color: '#64748b' }}>{u.phone}</div>
                  </td>
                  <td style={{ textTransform: 'capitalize' }}>{u.role}</td>
                  <td>
                    <span
                      className={
                        u.account_status === 'active'
                          ? 'status-pill status-confirmed'
                          : 'status-pill status-rejected'
                      }
                    >
                      {u.account_status}
                    </span>
                  </td>
                  <td>
                    <span className={kycPill(u.verification_status)}>
                      {u.verification_status}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {u.role === 'customer' && (
                        <>
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ width: 'auto', padding: '5px 9px', fontSize: 11.5, color: '#15803d' }}
                            onClick={() => updateKyc(u._id, 'approved')}
                          >
                            Approve KYC
                          </button>
                          <button
                            type="button"
                            className="btn-outline"
                            style={{ width: 'auto', padding: '5px 9px', fontSize: 11.5, color: '#b91c1c' }}
                            onClick={() => updateKyc(u._id, 'rejected')}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      {u.role !== 'admin' && (
                        <button
                          type="button"
                          className="btn-outline"
                          style={{ width: 'auto', padding: '5px 9px', fontSize: 11.5 }}
                          onClick={() => toggleAccountStatus(u)}
                        >
                          {u.account_status === 'suspended' ? 'Activate' : 'Suspend'}
                        </button>
                      )}
                    </div>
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
`,

  'src/pages/AdminLogsPage.jsx': `import { useState } from 'react';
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
`,

  'src/App.jsx': `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './shared/context/AppContext';
import Layout from './shared/components/Layout';
import AuthPage from './pages/AuthPage';
import RoleHome from './pages/RoleHome';
import CurrenciesPage from './pages/CurrenciesPage';
import WatchlistPage from './pages/WatchlistPage';
import ExchangePage from './pages/ExchangePage';
import MyRequestsPage from './pages/MyRequestsPage';
import EmployeeEnquiriesPage from './pages/EmployeeEnquiriesPage';
import AdminChargesPage from './pages/AdminChargesPage';
import SubscriptionsPage from './pages/SubscriptionsPage';
import AlertsPage from './pages/AlertsPage';
import NotificationsPage from './pages/NotificationsPage';
import AdminPlansPage from './pages/AdminPlansPage';
import ProfilePage from './pages/ProfilePage';
import SupportPage from './pages/SupportPage';
import AdminKycPage from './pages/AdminKycPage';
import AdminLogsPage from './pages/AdminLogsPage';

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

function PublicOnlyRoute({ children }) {
  const { isAuthenticated } = useApp();
  if (isAuthenticated) {
    return <Navigate to="/" replace />;
  }
  return children;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <AuthPage />
              </PublicOnlyRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/" element={<RoleHome />} />
            <Route path="/currencies" element={<CurrenciesPage />} />
            <Route path="/watchlist" element={<WatchlistPage />} />
            <Route path="/exchange" element={<ExchangePage />} />
            <Route path="/my-requests" element={<MyRequestsPage />} />
            <Route path="/subscriptions" element={<SubscriptionsPage />} />
            <Route path="/alerts" element={<AlertsPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/employee/enquiries" element={<EmployeeEnquiriesPage />} />
            <Route path="/employee/tickets" element={<SupportPage />} />
            <Route path="/admin/charges" element={<AdminChargesPage />} />
            <Route path="/admin/plans" element={<AdminPlansPage />} />
            <Route path="/admin/alerts" element={<AlertsPage />} />
            <Route path="/admin/kyc" element={<AdminKycPage />} />
            <Route path="/admin/logs" element={<AdminLogsPage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}
`,
};

for (const [filePath, content] of Object.entries(files)) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, 'utf8');
  console.log('Wrote:', filePath);
}

console.log('\nSprint 4 complete! All 6 modules of Zion Forex frontend are now active.');