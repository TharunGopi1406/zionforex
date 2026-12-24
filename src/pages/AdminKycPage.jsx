import { useState, useEffect, useCallback, useMemo } from "react";
import { Link } from "react-router-dom";
import { Users, ShieldCheck, Eye, RefreshCw } from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

function formatDate(val) {
  if (!val) return "—";
  const d = new Date(val);
  if (Number.isNaN(d.getTime())) return String(val);
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}

export default function AdminKycPage() {
  const { users, setUsers, searchQuery = "", showToast } = useApp();
  const [loading, setLoading] = useState(false);
  const [busyId, setBusyId] = useState("");

  const fetchUsers = useCallback(async (notify = false) => {
    setLoading(true);
    try {
      const list = await api.getUsers();
      if (Array.isArray(list)) setUsers(list);
      if (notify) showToast("Accounts & KYC list refreshed.");
    } catch (err) {
      showToast(err.message || "Could not load accounts.");
    } finally {
      setLoading(false);
    }
  }, [setUsers, showToast]);

  useEffect(() => {
    fetchUsers(false);
  }, [fetchUsers]);

  const filteredUsers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.customer_id, u.full_name, u.email, u.phone, u.role, u.verification_status]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [users, searchQuery]);

  const pill = (s) => {
    if (s === "approved") return "status-pill status-confirmed";
    if (s === "rejected" || s === "reverification_required") return "status-pill status-rejected";
    return "status-pill status-pending";
  };

  const kycText = (s) =>
    s === "reverification_required" ? "re-verify due" : s || "pending";

  const handleKyc = async (u, nextStatus) => {
    setBusyId(u._id);
    try {
      const updated = await api.updateUserKyc(u._id, nextStatus);
      setUsers((prev) =>
        prev.map((x) => (String(x._id) === String(u._id) ? updated : x))
      );
      showToast(
        nextStatus === "approved"
          ? `${u.full_name} KYC approved (valid for 6 months).`
          : `${u.full_name} KYC marked ${kycText(nextStatus)}.`
      );
    } catch (err) {
      showToast(err.message || "Could not update KYC status.");
    } finally {
      setBusyId("");
    }
  };

  const handleAccountStatus = async (u) => {
    const next = u.account_status === "suspended" ? "active" : "suspended";
    setBusyId(u._id);
    try {
      const updated = await api.updateUserStatus(u._id, next);
      setUsers((prev) =>
        prev.map((x) => (String(x._id) === String(u._id) ? updated : x))
      );
      showToast(`${u.full_name} account ${next}.`);
    } catch (err) {
      showToast(err.message || "Could not update account status.");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <section className="card">
        <div className="card-header" style={{ flexWrap: "wrap", gap: 10 }}>
          <h1 className="card-title" style={{ fontSize: 20 }}>
            <Users size={20} color="#2563eb" /> Accounts & KYC Review
          </h1>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              className="btn-outline"
              style={{ width: "auto", padding: "6px 10px", fontSize: 12 }}
              onClick={() => fetchUsers(true)}
              disabled={loading}
            >
              <RefreshCw size={13} /> {loading ? "Refreshing..." : "Refresh"}
            </button>
            <span className="status-pill status-pending">
              <ShieldCheck size={12} /> {filteredUsers.length} Users
            </span>
          </div>
        </div>

        <div style={{ overflowX: "auto" }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email & Phone</th>
                <th>Role</th>
                <th>Account</th>
                <th>KYC</th>
                <th>KYC Due (6 mo)</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: "center", color: "#64748b", padding: 20 }}>
                    No matching accounts found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => {
                  const isBusy = busyId === u._id;
                  return (
                    <tr key={u._id}>
                      <td style={{ fontFamily: "monospace", fontSize: 12, fontWeight: 700, color: "#1d4ed8", whiteSpace: "nowrap" }}>
                        {u.customer_id || "—"}
                      </td>
                      <td>
                        <strong>{u.full_name}</strong>
                      </td>
                      <td>
                        <div>{u.email}</div>
                        <div style={{ fontSize: 12, color: "#64748b" }}>{u.phone || "—"}</div>
                      </td>
                      <td style={{ textTransform: "capitalize" }}>{u.role}</td>
                      <td>
                        <span
                          className={
                            u.account_status === "active"
                              ? "status-pill status-confirmed"
                              : "status-pill status-rejected"
                          }
                        >
                          {u.account_status}
                        </span>
                      </td>
                      <td>
                        <span className={pill(u.verification_status)}>
                          {kycText(u.verification_status)}
                        </span>
                      </td>
                      <td style={{ fontSize: 12.5, whiteSpace: "nowrap", color: "#475569" }}>
                        {u.role === "customer" ? formatDate(u.kyc_next_review_at) : "—"}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <Link
                            to={`/admin/users/${u._id}`}
                            className="btn-outline"
                            style={{
                              width: "auto",
                              padding: "5px 9px",
                              fontSize: 11.5,
                              color: "#2563eb",
                              borderColor: "#bfdbfe",
                              background: "#eff6ff",
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 4,
                              textDecoration: "none",
                            }}
                          >
                            <Eye size={12} /> Details
                          </Link>

                          {u.role === "customer" && (
                            <>
                              <button
                                type="button"
                                disabled={isBusy}
                                className="btn-outline"
                                style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#15803d" }}
                                onClick={() => handleKyc(u, "approved")}
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                disabled={isBusy}
                                className="btn-outline"
                                style={{ width: "auto", padding: "5px 8px", fontSize: 11.5, color: "#b91c1c" }}
                                onClick={() => handleKyc(u, "rejected")}
                              >
                                Reject
                              </button>
                            </>
                          )}

                          {u.role !== "admin" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              className="btn-outline"
                              style={{ width: "auto", padding: "5px 8px", fontSize: 11.5 }}
                              onClick={() => handleAccountStatus(u)}
                            >
                              {u.account_status === "suspended" ? "Activate" : "Suspend"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}