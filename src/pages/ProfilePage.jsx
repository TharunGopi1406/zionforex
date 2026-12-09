import { useState } from "react";
import { User, Lock, FileText, UploadCloud, ShieldCheck } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

export default function ProfilePage() {
  const { currentUser, setCurrentUser, setUsers, showToast } = useApp();
  const [fullName, setFullName] = useState(currentUser.full_name);
  const [phone, setPhone] = useState(currentUser.phone);
  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [docType, setDocType] = useState("Passport");
  const [docNumber, setDocNumber] = useState("");
  const [fileName, setFileName] = useState("");
  const [docs, setDocs] = useState([{ _id: "kyc_1", document_type: "Passport", document_number: "Z5849201", file_name: "passport_scan.pdf", verification_status: currentUser.verification_status || "approved", uploaded_at: "Nov 10, 2026" }]);

  const saveUser = (u) => {
    setCurrentUser(u);
    setUsers((prev) => prev.map((x) => (x._id === u._id ? u : x)));
    try { localStorage.setItem("zion_forex_user", JSON.stringify(u)); } catch {}
  };

  const pill = (s) => (s === "approved" ? "status-pill status-confirmed" : s === "rejected" ? "status-pill status-rejected" : "status-pill status-pending");

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        <section className="card">
          <div className="card-header">
            <h1 className="card-title" style={{ fontSize: 20 }}><User size={20} color="#2563eb" /> Profile & Security</h1>
            <span className={pill(currentUser.verification_status)}>KYC: {(currentUser.verification_status || "pending").toUpperCase()}</span>
          </div>
          <form onSubmit={(e) => { e.preventDefault(); saveUser({ ...currentUser, full_name: fullName.trim() || currentUser.full_name, phone: phone.trim() || currentUser.phone }); showToast("Profile updated."); }} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div><label className="field-label">Full Name</label><input type="text" className="input-control" value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
              <div><label className="field-label">Email</label><input type="email" className="input-control" value={currentUser.email} disabled style={{ background: "#f1f5f9" }} /></div>
            </div>
            <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div><label className="field-label">Phone</label><input type="tel" className="input-control" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
              <div><label className="field-label">Role & 2FA</label><div className="input-control" style={{ background: "#f8fafc", display: "flex", alignItems: "center", gap: 6, textTransform: "capitalize" }}><ShieldCheck size={15} color="#16a34a" /> {currentUser.role} · 2FA On</div></div>
            </div>
            <button type="submit" className="btn-primary" style={{ width: "fit-content" }}>Save Profile</button>
          </form>
        </section>

        <section className="card">
          <h2 className="card-title" style={{ fontSize: 18, marginBottom: 12 }}><FileText size={18} color="#2563eb" /> KYC Document Vault</h2>
          <form onSubmit={(e) => { e.preventDefault(); if (!docNumber.trim()) return showToast("Enter document number."); setDocs((p) => [{ _id: "kyc_" + Date.now(), document_type: docType, document_number: docNumber.trim().toUpperCase(), file_name: fileName || "kyc_doc.pdf", verification_status: "pending", uploaded_at: "Today" }, ...p]); setDocNumber(""); setFileName(""); showToast("KYC document uploaded."); }} style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 12, alignItems: "end", marginBottom: 16 }}>
            <div><label className="field-label">Document Type</label><select className="input-control" value={docType} onChange={(e) => setDocType(e.target.value)}><option>Passport</option><option>PAN Card</option><option>Aadhaar ID</option></select></div>
            <div><label className="field-label">Document #</label><input type="text" className="input-control" value={docNumber} onChange={(e) => setDocNumber(e.target.value)} /></div>
            <div><label className="field-label">File</label><input type="file" className="input-control" style={{ padding: "6px 8px", fontSize: 12 }} onChange={(e) => setFileName(e.target.files?.[0]?.name || "")} /></div>
            <button type="submit" className="btn-primary" style={{ height: 40 }}><UploadCloud size={15} /> Upload</button>
          </form>
          <table className="data-table">
            <thead><tr><th>Type</th><th>Number</th><th>File</th><th>Uploaded</th><th>Status</th></tr></thead>
            <tbody>{docs.map((d) => <tr key={d._id}><td><strong>{d.document_type}</strong></td><td>{d.document_number}</td><td>{d.file_name}</td><td>{d.uploaded_at}</td><td><span className={pill(d.verification_status)}>{d.verification_status.toUpperCase()}</span></td></tr>)}</tbody>
          </table>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}><Lock size={17} color="#2563eb" /> Change Password</h2>
          <form onSubmit={(e) => { e.preventDefault(); if (curPwd !== currentUser.password) return showToast("Current password incorrect."); if (newPwd.length < 6) return showToast("Min 6 characters."); saveUser({ ...currentUser, password: newPwd }); setCurPwd(""); setNewPwd(""); showToast("Password updated."); }} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div><label className="field-label">Current Password</label><input type="password" required className="input-control" value={curPwd} onChange={(e) => setCurPwd(e.target.value)} /></div>
            <div><label className="field-label">New Password</label><input type="password" required className="input-control" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} /></div>
            <button type="submit" className="btn-primary">Update Password</button>
          </form>
        </section>
      </div>
    </div>
  );
}
