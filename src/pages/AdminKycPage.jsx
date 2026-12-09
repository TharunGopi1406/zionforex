import { Users, ShieldCheck } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function AdminKycPage() {
  const { users, setUsers, showToast } = useApp();
  const pill = (s) => (s === "approved" ? "status-pill status-confirmed" : s === "rejected" ? "status-pill status-rejected" : "status-pill status-pending");

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header">
          <h1 className="card-title" style={{ fontSize: 20 }}><Users size={20} color="#2563eb" /> Accounts & KYC Review</h1>
          <span className="status-pill status-pending"><ShieldCheck size={12} /> {users.length} Users</span>
        </div>
        <table className="data-table">
          <thead><tr><th>Name</th><th>Email & Phone</th><th>Role</th><th>Account</th><th>KYC</th><th>Actions</th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td><strong>{u.full_name}</strong></td>
                <td><div>{u.email}</div><div style={{ fontSize: 12, color: "#64748b" }}>{u.phone}</div></td>
                <td style={{ textTransform: "capitalize" }}>{u.role}</td>
                <td><span className={u.account_status === "active" ? "status-pill status-confirmed" : "status-pill status-rejected"}>{u.account_status}</span></td>
                <td><span className={pill(u.verification_status)}>{u.verification_status}</span></td>
                <td>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                    {u.role === "customer" && (
                      <>
                        <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#15803d" }} onClick={() => { setUsers((p) => p.map((x) => (x._id === u._id ? { ...x, verification_status: "approved" } : x))); showToast("KYC approved."); }}>Approve</button>
                        <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#b91c1c" }} onClick={() => { setUsers((p) => p.map((x) => (x._id === u._id ? { ...x, verification_status: "rejected" } : x))); showToast("KYC rejected."); }}>Reject</button>
                      </>
                    )}
                    {u.role !== "admin" && (
                      <button type="button" className="btn-outline" style={{ width: "auto", padding: "5px 8px", fontSize: 11.5 }} onClick={() => { const next = u.account_status === "suspended" ? "active" : "suspended"; setUsers((p) => p.map((x) => (x._id === u._id ? { ...x, account_status: next } : x))); showToast("Account " + next + "."); }}>
                        {u.account_status === "suspended" ? "Activate" : "Suspend"}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
