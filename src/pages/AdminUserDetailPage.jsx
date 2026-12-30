import { useState, useEffect, useCallback } from "react";
import { Link, useParams, Navigate } from "react-router-dom";
import {
  ArrowLeft,
  User,
  ShieldCheck,
  CalendarClock,
  FileText,
  ArrowLeftRight,
  MessageSquare,
  Activity,
  Crown,
  RefreshCw,
} from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

function formatDateTime(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function getDaysRemaining(val) {
  if (!val) return null;
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return null;
  return Math.ceil((d.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
}

export default function AdminUserDetailPage() {
  const { id } = useParams();
  const { currentUser, showToast } = useApp();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await api.getUserDetail(id);
      setData(res);
    } catch (err) {
      setError(err.message || "Could not load account details.");
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadDetail();
  }, [loadDetail]);

  if (currentUser?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  const pill = (s) => {
    const low = String(s || "").trim().toLowerCase();
    if (low === "approved" || low === "confirmed" || low === "active" || low === "resolved") {
      return "status-pill status-confirmed";
    }
    if (low === "contacted" || low === "in progress") {
      return "status-pill status-contacted";
    }
    if (low === "rejected" || low === "suspended" || low === "reverification_required") {
      return "status-pill status-rejected";
    }
    return "status-pill status-pending";
  };

  const handleKyc = async (nextStatus) => {
    setBusy(true);
    try {
      await api.updateUserKyc(id, nextStatus);
      await loadDetail();
      showToast(`KYC updated to ${nextStatus.replaceAll("_", " ")}.`);
    } catch (err) {
      showToast(err.message || "Could not update KYC.");
    } finally {
      setBusy(false);
    }
  };

  const handleStatus = async () => {
    if (!data?.user) return;
    const next = data.user.account_status === "suspended" ? "active" : "suspended";
    setBusy(true);
    try {
      await api.updateUserStatus(id, next);
      await loadDetail();
      showToast(`Account ${next}.`);
    } catch (err) {
      showToast(err.message || "Could not update account status.");
    } finally {
      setBusy(false);
    }
  };

  if (loading && !data) {
    return (
      <section className="card">
        <p style={{ color: "#64748b", fontSize: 13.5 }}>Loading complete account profile...</p>
      </section>
    );
  }

  if (error || !data?.user) {
    return (
      <section className="card">
        <p style={{ color: "#b91c1c", fontSize: 14, marginBottom: 12 }}>
          {error || "Account not found."}
        </p>
        <Link to="/admin/kyc" className="btn-outline" style={{ width: "fit-content", textDecoration: "none" }}>
          <ArrowLeft size={14} /> Back to Accounts & KYC Review
        </Link>
      </section>
    );
  }

  const { user, enquiries = [], tickets = [], logs = [] } = data;
  const daysLeft = getDaysRemaining(user.kyc_next_review_at);
  const docs = Array.isArray(user.kyc_documents) ? user.kyc_documents : [];
  const plan = user.active_plan_id;
  const initials = (user.full_name || "U")
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 10 }}>
        <Link
          to="/admin/kyc"
          className="btn-outline"
          style={{ width: "auto", padding: "7px 12px", fontSize: 12.5, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: 6 }}
        >
          <ArrowLeft size={14} /> Back to Accounts & KYC Review
        </Link>
        <button
          type="button"
          className="btn-outline"
          style={{ width: "auto", padding: "7px 12px", fontSize: 12.5 }}
          onClick={loadDetail}
          disabled={loading}
        >
          <RefreshCw size={13} /> Refresh
        </button>
      </div>

      {/* Header & Summary */}
      <section className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div className="avatar" style={{ width: 52, height: 52, fontSize: 18 }}>
              {initials}
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                <h1 style={{ fontSize: 20, margin: 0 }}>{user.full_name}</h1>
                <span style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, padding: "2px 8px", borderRadius: 999, background: "#eff6ff", color: "#1d4ed8", border: "1px solid #bfdbfe" }}>
                  {user.customer_id || "—"}
                </span>
              </div>
              <div style={{ fontSize: 13, color: "#64748b", marginTop: 3 }}>
                {user.email} · {user.phone || "No phone"}
              </div>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 8 }}>
                <span className="status-pill status-pending" style={{ textTransform: "capitalize" }}>
                  <User size={11} /> {user.role}
                </span>
                <span className={pill(user.account_status)}>{user.account_status}</span>
                <span className={pill(user.verification_status)}>
                  KYC: {user.verification_status === "reverification_required" ? "RE-VERIFY DUE" : user.verification_status}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {user.role === "customer" && (
              <>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-primary"
                  style={{ padding: "8px 12px", fontSize: 12.5, background: "#16a34a" }}
                  onClick={() => handleKyc("approved")}
                >
                  Approve KYC (6 mo)
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-outline"
                  style={{ width: "auto", padding: "8px 12px", fontSize: 12.5, color: "#b45309" }}
                  onClick={() => handleKyc("reverification_required")}
                >
                  Request Re-verify
                </button>
                <button
                  type="button"
                  disabled={busy}
                  className="btn-outline"
                  style={{ width: "auto", padding: "8px 12px", fontSize: 12.5, color: "#b91c1c" }}
                  onClick={() => handleKyc("rejected")}
                >
                  Reject
                </button>
              </>
            )}
            {user.role !== "admin" && (
              <button
                type="button"
                disabled={busy}
                className="btn-outline"
                style={{ width: "auto", padding: "8px 12px", fontSize: 12.5 }}
                onClick={handleStatus}
              >
                {user.account_status === "suspended" ? "Activate Account" : "Suspend Account"}
              </button>
            )}
          </div>
        </div>

        <div className="kpi-grid" style={{ marginTop: 18, gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))" }}>
          <div style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>Registered On</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>{formatDateTime(user.createdAt)}</div>
          </div>
          <div style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
            <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
              <ShieldCheck size={12} style={{ verticalAlign: "middle" }} /> 2FA Security
            </div>
            <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2, color: "#15803d" }}>
              Enabled (6-digit OTP)
            </div>
          </div>
          {user.role === "customer" && (
            <>
              <div style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                  <Crown size={12} style={{ verticalAlign: "middle" }} /> Subscription Plan
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, marginTop: 2 }}>
                  {plan?.plan_name ? `${plan.plan_name} (${plan.discount_percentage}% off)` : "Basic (Free)"}
                </div>
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: "#f8fafc", border: "1px solid #e2e8f0" }}>
                <div style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                  <CalendarClock size={12} style={{ verticalAlign: "middle" }} /> 6-Month KYC Cycle
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 700, marginTop: 2 }}>
                  Verified: {formatDate(user.kyc_verified_at)}
                </div>
                <div style={{ fontSize: 12, color: "#475569" }}>
                  Next Due: {formatDate(user.kyc_next_review_at)}
                  {daysLeft !== null && user.verification_status === "approved" ? ` (${daysLeft}d left)` : ""}
                </div>
              </div>
            </>
          )}
        </div>
      </section>

      {/* KYC Documents */}
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>
          <FileText size={17} color="#2563eb" /> KYC Documents ({docs.length})
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Document #</th>
                <th>File</th>
                <th>Uploaded</th>
                <th>Verified</th>
                <th>Expires (+6 mo)</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {docs.length === 0 ? (
                <tr>
                  <td colSpan="7" style={{ textAlign: "center", color: "#64748b", padding: 16 }}>
                    No KYC documents uploaded.
                  </td>
                </tr>
              ) : (
                docs.map((d) => (
                  <tr key={d._id}>
                    <td><strong>{d.document_type}</strong></td>
                    <td>{d.document_number}</td>
                    <td>{d.file_name}</td>
                    <td>{formatDateTime(d.uploaded_at)}</td>
                    <td>{formatDate(d.verified_at)}</td>
                    <td>{formatDate(d.expires_at)}</td>
                    <td><span className={pill(d.verification_status)}>{d.verification_status}</span></td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Enquiries */}
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>
          <ArrowLeftRight size={17} color="#2563eb" />{" "}
          {user.role === "employee" ? "Assigned / Handled Enquiries" : "Exchange Enquiries"} ({enquiries.length})
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Reference</th>
                <th>Pair & Amount</th>
                <th>Est. INR</th>
                <th>Callback</th>
                <th>Status</th>
                <th>Submitted</th>
              </tr>
            </thead>
            <tbody>
              {enquiries.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: "center", color: "#64748b", padding: 16 }}>
                    {user.role === "employee"
                      ? "No enquiries linked to this employee yet (we'll wire assignment tracking next in #6)."
                      : "No exchange enquiries submitted yet."}
                  </td>
                </tr>
              ) : (
                enquiries.map((r) => (
                  <tr key={r._id}>
                    <td><strong>{r.reference_number}</strong></td>
                    <td>
                      {Number(r.from_amount || 0).toLocaleString()} {r.from_currency} → {r.to_currency}
                    </td>
                    <td>₹{Number(r.estimated_inr || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</td>
                    <td>{r.callback_requested ? r.contact_phone || "Requested" : "—"}</td>
                    <td><span className={pill(r.request_status)}>{r.request_status}</span></td>
                    <td style={{ fontSize: 12 }}>{formatDateTime(r.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Support Tickets */}
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>
          <MessageSquare size={17} color="#2563eb" /> Support Tickets ({tickets.length})
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Ticket #</th>
                <th>Subject</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan="4" style={{ textAlign: "center", color: "#64748b", padding: 16 }}>
                    No support tickets found.
                  </td>
                </tr>
              ) : (
                tickets.map((t) => (
                  <tr key={t._id}>
                    <td><strong>{t.ticket_number}</strong></td>
                    <td>{t.subject || t.message || "—"}</td>
                    <td><span className={pill(t.status)}>{t.status || "open"}</span></td>
                    <td style={{ fontSize: 12 }}>{formatDateTime(t.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Login & Activity History */}
      <section className="card">
        <h2 className="card-title" style={{ marginBottom: 12 }}>
          <Activity size={17} color="#2563eb" /> Login & Activity History ({logs.length})
        </h2>
        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Event</th>
                <th>Actor</th>
                <th>Detail</th>
                <th>IP</th>
                <th>Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: "center", color: "#64748b", padding: 16 }}>
                    No login or activity logs recorded for this user yet.
                  </td>
                </tr>
              ) : (
                logs.map((l) => (
                  <tr key={l._id}>
                    <td>
                      <span
                        className={
                          l.event_type === "2FA_LOGIN_SUCCESS"
                            ? "status-pill status-confirmed"
                            : "status-pill status-pending"
                        }
                      >
                        {l.event_type}
                      </span>
                    </td>
                    <td><strong>{l.actor}</strong></td>
                    <td>{l.detail}</td>
                    <td style={{ fontFamily: "monospace", fontSize: 12 }}>{l.ip}</td>
                    <td style={{ fontSize: 12, whiteSpace: "nowrap" }}>{formatDateTime(l.createdAt)}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}