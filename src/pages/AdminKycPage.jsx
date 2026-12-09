import { Users, ShieldCheck } from 'lucide-react';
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
