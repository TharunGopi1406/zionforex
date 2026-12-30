import { useState, useEffect } from "react";
import {
  User,
  Lock,
  FileText,
  UploadCloud,
  ShieldCheck,
  CalendarClock,
  AlertTriangle,
  IdCard,
} from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function getDaysRemaining(val) {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

const ERROR_INPUT_STYLE = {
  borderColor: "#dc2626",
  backgroundColor: "#fef2f2",
  color: "#991b1b",
  boxShadow: "0 0 0 3px rgba(220, 38, 38, 0.14)",
};

export default function ProfilePage() {
  const { currentUser, setCurrentUser, setUsers, showToast } = useApp();
  const [fullName, setFullName] = useState(currentUser?.full_name || "");
  const [phone, setPhone] = useState(currentUser?.phone || "");
  const [savingProfile, setSavingProfile] = useState(false);

  const [curPwd, setCurPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [curPwdError, setCurPwdError] = useState("");
  const [newPwdError, setNewPwdError] = useState("");
  const [savingPwd, setSavingPwd] = useState(false);

  const [docType, setDocType] = useState("Passport");
  const [docNumber, setDocNumber] = useState("");
  const [fileName, setFileName] = useState("");
  const [uploadingKyc, setUploadingKyc] = useState(false);

  useEffect(() => {
    setFullName(currentUser?.full_name || "");
    setPhone(currentUser?.phone || "");
  }, [currentUser?._id, currentUser?.full_name, currentUser?.phone]);

  const docs = Array.isArray(currentUser?.kyc_documents) ? currentUser.kyc_documents : [];
  const kycStatus = currentUser?.verification_status || "pending";
  const daysLeft = getDaysRemaining(currentUser?.kyc_next_review_at);
  const isExpired =
    kycStatus === "reverification_required" ||
    (daysLeft !== null && daysLeft <= 0 && kycStatus === "approved");
  const isDueSoon = !isExpired && kycStatus === "approved" && daysLeft !== null && daysLeft <= 30;

  const saveLocalUser = (u) => {
    setCurrentUser(u);
    setUsers((prev) => prev.map((x) => (String(x._id) === String(u._id) ? u : x)));
    try {
      localStorage.setItem("zion_forex_user", JSON.stringify(u));
    } catch {}
  };

  const pill = (s) => {
    if (s === "approved") return "status-pill status-confirmed";
    if (s === "rejected") return "status-pill status-rejected";
    return "status-pill status-pending";
  };

  const statusLabel = (s) => {
    if (s === "reverification_required") return "RE-VERIFICATION DUE";
    return String(s || "pending").toUpperCase();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!fullName.trim()) return showToast("Full name cannot be empty.");
    setSavingProfile(true);
    try {
      const updated = await api.updateProfile({
        full_name: fullName.trim(),
        phone: phone.trim(),
      });
      saveLocalUser(updated);
      showToast("Profile updated.");
    } catch (err) {
      showToast(err.message || "Could not update profile.");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleUploadKyc = async (e) => {
    e.preventDefault();
    if (!docNumber.trim()) return showToast("Enter document number.");
    setUploadingKyc(true);
    try {
      const res = await api.uploadKyc({
        document_type: docType,
        document_number: docNumber.trim().toUpperCase(),
        file_name: fileName || "kyc_document.pdf",
      });
      const nextDocs = Array.isArray(res) ? res : res?.kyc_documents || docs;
      saveLocalUser({
        ...currentUser,
        kyc_documents: nextDocs,
        verification_status: res?.verification_status || "pending",
        kyc_verified_at: res?.kyc_verified_at ?? currentUser?.kyc_verified_at ?? null,
        kyc_next_review_at: res?.kyc_next_review_at ?? currentUser?.kyc_next_review_at ?? null,
      });
      setDocNumber("");
      setFileName("");
      showToast("KYC document submitted for review.");
    } catch (err) {
      showToast(err.message || "Could not upload KYC document.");
    } finally {
      setUploadingKyc(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setCurPwdError("");
    setNewPwdError("");

    if (newPwd.length < 6) {
      setNewPwdError("New password must be at least 6 characters.");
      return showToast("Min 6 characters.");
    }

    setSavingPwd(true);
    try {
      await api.changePassword({ currentPassword: curPwd, newPassword: newPwd });
      setCurPwd("");
      setNewPwd("");
      showToast("Password updated.");
    } catch (err) {
      const msg = err.message || "Current password is incorrect.";
      if (msg.toLowerCase().includes("new")) {
        setNewPwdError(msg);
      } else {
        setCurPwdError(msg);
      }
      showToast(msg);
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        <section className="card">
          <div className="card-header">
            <h1 className="card-title" style={{ fontSize: 20 }}>
              <User size={20} color="#2563eb" /> Profile &amp; Security
            </h1>
            <span className={pill(isExpired ? "rejected" : kycStatus)}>
              KYC: {statusLabel(isExpired ? "reverification_required" : kycStatus)}
            </span>
          </div>

          <form
            onSubmit={handleSaveProfile}
            style={{ display: "flex", flexDirection: "column", gap: 14 }}
          >
            <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label className="field-label">
                  {currentUser?.role === "employee"
                    ? "Employee ID"
                    : currentUser?.role === "admin"
                    ? "Admin ID"
                    : "Customer ID"}
                </label>
                <div
                  className="input-control"
                  style={{
                    background: "#eff6ff",
                    borderColor: "#bfdbfe",
                    color: "#1d4ed8",
                    fontWeight: 700,
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <IdCard size={15} /> {currentUser?.customer_id || "Generating..."}
                </div>
              </div>
              <div>
                <label className="field-label">Email</label>
                <input
                  type="email"
                  className="input-control"
                  value={currentUser?.email || ""}
                  disabled
                  style={{ background: "#f1f5f9" }}
                />
              </div>
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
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
                <label className="field-label">Phone</label>
                <input
                  type="tel"
                  className="input-control"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </div>

            <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
              <div>
                <label className="field-label">Role &amp; 2FA</label>
                <div
                  className="input-control"
                  style={{
                    background: "#f8fafc",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    textTransform: "capitalize",
                  }}
                >
                  <ShieldCheck size={15} color="#16a34a" /> {currentUser?.role} · 2FA On
                </div>
              </div>
              <div style={{ display: "flex", alignItems: "end" }}>
                <button
                  type="submit"
                  disabled={savingProfile}
                  className="btn-primary"
                  style={{ width: "fit-content" }}
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>
              </div>
            </div>
          </form>
        </section>

        <section className="card">
          <div className="card-header" style={{ flexWrap: "wrap", gap: 8 }}>
            <h2 className="card-title" style={{ fontSize: 18 }}>
              <FileText size={18} color="#2563eb" /> KYC Document Vault
            </h2>
            <span
              style={{
                fontSize: 12,
                color: "#475569",
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                fontWeight: 600,
              }}
            >
              <CalendarClock size={14} color="#2563eb" /> Re-verification cycle: Every 6 months
            </span>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: 10,
              padding: 12,
              borderRadius: 10,
              marginBottom: 14,
              background: isExpired ? "#fef2f2" : isDueSoon ? "#fffbeb" : "#f8fafc",
              border: `1px solid ${isExpired ? "#fecaca" : isDueSoon ? "#fde68a" : "#e2e8f0"}`,
            }}
          >
            <div>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Last Verified</div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
                {formatDate(currentUser?.kyc_verified_at)}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                Next Re-verification
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: "#0f172a" }}>
                {currentUser?.kyc_next_review_at
                  ? formatDate(currentUser.kyc_next_review_at)
                  : "After approval"}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Validity Status</div>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: isExpired
                    ? "#b91c1c"
                    : isDueSoon
                    ? "#b45309"
                    : kycStatus === "approved"
                    ? "#15803d"
                    : "#475569",
                }}
              >
                {isExpired
                  ? "Expired — re-upload now"
                  : kycStatus === "approved" && daysLeft !== null
                  ? `${daysLeft} day${daysLeft === 1 ? "" : "s"} remaining`
                  : kycStatus === "pending"
                  ? "Awaiting admin review"
                  : "Action needed"}
              </div>
            </div>
          </div>

          {(isExpired || isDueSoon) && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                padding: "10px 12px",
                borderRadius: 8,
                marginBottom: 14,
                fontSize: 12.5,
                fontWeight: 600,
                background: isExpired ? "#fee2e2" : "#fef3c7",
                color: isExpired ? "#991b1b" : "#92400e",
              }}
            >
              <AlertTriangle size={15} />
              {isExpired
                ? "Your 6-month KYC period has expired. Please upload a fresh document below for re-verification."
                : `Your KYC re-verification is due in ${daysLeft} day${
                    daysLeft === 1 ? "" : "s"
                  }. You can re-upload early below.`}
            </div>
          )}

          <form
            onSubmit={handleUploadKyc}
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 12,
              alignItems: "end",
              marginBottom: 16,
            }}
          >
            <div>
              <label className="field-label">Document Type</label>
              <select
                className="input-control"
                value={docType}
                onChange={(e) => setDocType(e.target.value)}
              >
                <option>Passport</option>
                <option>PAN Card</option>
                <option>Aadhaar ID</option>
              </select>
            </div>
            <div>
              <label className="field-label">Document #</label>
              <input
                type="text"
                className="input-control"
                placeholder="Enter document number"
                value={docNumber}
                onChange={(e) => setDocNumber(e.target.value)}
              />
            </div>
            <div>
              <label className="field-label">File</label>
              <input
                type="file"
                className="input-control"
                style={{ padding: "7px 10px", fontSize: 12 }}
                onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
              />
            </div>
            <div>
              <button
                type="submit"
                disabled={uploadingKyc}
                className="btn-primary"
                style={{ height: 40, width: "100%" }}
              >
                <UploadCloud size={15} /> {uploadingKyc ? "Uploading..." : "Upload / Re-verify"}
              </button>
            </div>
          </form>

          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Number</th>
                <th>File</th>
                <th>Uploaded</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "#64748b", padding: 18 }}>
                    No KYC documents uploaded yet.
                  </td>
                </tr>
              ) : (
                docs.map((d) => (
                  <tr key={d._id}>
                    <td>
                      <strong>{d.document_type}</strong>
                    </td>
                    <td>{d.document_number}</td>
                    <td>{d.file_name}</td>
                    <td>{formatDate(d.uploaded_at)}</td>
                    <td>
                      <span className={pill(d.verification_status)}>
                        {String(d.verification_status || "pending").toUpperCase()}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 14 }}>
            <Lock size={17} color="#2563eb" /> Change Password
          </h2>
          <form
            onSubmit={handleChangePassword}
            style={{ display: "flex", flexDirection: "column", gap: 12 }}
          >
            <div>
              <label
                className="field-label"
                style={curPwdError ? { color: "#dc2626" } : undefined}
              >
                Current Password
              </label>
              <input
                type="password"
                required
                className="input-control"
                aria-invalid={Boolean(curPwdError)}
                style={curPwdError ? ERROR_INPUT_STYLE : undefined}
                value={curPwd}
                onChange={(e) => {
                  setCurPwd(e.target.value);
                  if (curPwdError) setCurPwdError("");
                }}
              />
              {curPwdError && (
                <p style={{ color: "#dc2626", fontSize: 12, marginTop: 5, fontWeight: 500 }}>
                  {curPwdError}
                </p>
              )}
            </div>

            <div>
              <label
                className="field-label"
                style={newPwdError ? { color: "#dc2626" } : undefined}
              >
                New Password
              </label>
              <input
                type="password"
                required
                className="input-control"
                aria-invalid={Boolean(newPwdError)}
                style={newPwdError ? ERROR_INPUT_STYLE : undefined}
                value={newPwd}
                onChange={(e) => {
                  setNewPwd(e.target.value);
                  if (newPwdError) setNewPwdError("");
                }}
              />
              {newPwdError && (
                <p style={{ color: "#dc2626", fontSize: 12, marginTop: 5, fontWeight: 500 }}>
                  {newPwdError}
                </p>
              )}
            </div>

            <button type="submit" disabled={savingPwd} className="btn-primary">
              {savingPwd ? "Updating..." : "Update Password"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}