import { useState } from 'react';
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
      file_name: fileName || docType.toLowerCase().replace(/\s+/g, '_') + '_copy.pdf',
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
