import { useState, useEffect, useCallback } from "react";
import { HelpCircle, Ticket, Send, ChevronDown, RefreshCw } from "lucide-react";
import { useApp } from "../shared/context/AppContext";
import { api } from "../shared/services/api";

const FAQS = [
  { q: "Does Zion Forex run live trades or hold wallet funds?", a: "No. It is an enquiry-first platform with offline representative confirmation." },
  { q: "Do rate alerts auto-execute?", a: "No. Alerts send notifications only so you or our desk can follow up." },
  { q: "How do plan discounts apply?", a: "Silver (5%), Gold (10%), and Platinum (15%) reduce estimated service fees." },
];

function formatDate(dateVal) {
  if (!dateVal) return "Today";
  const d = new Date(dateVal);
  if (Number.isNaN(d.getTime())) return String(dateVal);
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function SupportPage() {
  const { currentUser, showToast } = useApp();
  const isStaff = currentUser && (currentUser.role === "employee" || currentUser.role === "admin");

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [replyDrafts, setReplyDrafts] = useState({});

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Enquiry");
  const [priority, setPriority] = useState("Normal");
  const [description, setDescription] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const loadTickets = useCallback(async (silent = false) => {
    if (!localStorage.getItem("zion_token")) {
      setLoading(false);
      return;
    }
    if (!silent) setLoading(true);
    try {
      const data = await api.getTickets();
      setTickets(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err.message || "Could not load support tickets.");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (currentUser?._id) {
      loadTickets();
    }
  }, [currentUser?._id, loadTickets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !description.trim()) {
      return showToast("Fill in both subject and details.");
    }

    setSubmitting(true);
    try {
      const created = await api.createTicket({
        subject: subject.trim(),
        category,
        priority,
        description: description.trim(),
      });
      setTickets((prev) => [created, ...prev]);
      setSubject("");
      setCategory("Enquiry");
      setPriority("Normal");
      setDescription("");
      showToast(`Ticket ${created.ticket_number} submitted.`);
    } catch (err) {
      showToast(err.message || "Could not submit ticket.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStaffUpdate = async (ticket, nextStatus, customReply) => {
    setUpdatingId(ticket._id);
    try {
      const payload = { status: nextStatus };
      const draft = customReply !== undefined ? customReply.trim() : "";

      if (draft) {
        payload.reply = draft;
      } else if (!ticket.reply || ticket.reply === "Awaiting support desk response.") {
        payload.reply =
          nextStatus === "Resolved"
            ? "Resolved by Zion Forex support desk."
            : nextStatus === "In Progress"
              ? "Under support desk review."
              : "Awaiting support desk response.";
      }

      const updated = await api.updateTicket(ticket._id, payload);
      setTickets((prev) => prev.map((x) => (x._id === updated._id ? updated : x)));
      setReplyDrafts((prev) => ({ ...prev, [ticket._id]: "" }));
      showToast(`${updated.ticket_number} updated (${updated.status}).`);
    } catch (err) {
      showToast(err.message || "Could not update ticket.");
    } finally {
      setUpdatingId(null);
    }
  };

  const pill = (s) =>
    s === "Resolved"
      ? "status-pill status-confirmed"
      : s === "In Progress"
        ? "status-pill status-contacted"
        : "status-pill status-pending";

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        {!isStaff && (
          <section className="card">
            <h1 className="card-title" style={{ fontSize: 20, marginBottom: 12 }}>
              <HelpCircle size={20} color="#2563eb" /> Raise Support Ticket
            </h1>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr 1fr" }}>
                <div>
                  <label className="field-label">Subject</label>
                  <input
                    type="text"
                    className="input-control"
                    placeholder="e.g. KYC verification query"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                  />
                </div>
                <div>
                  <label className="field-label">Category</label>
                  <select className="input-control" value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option>Enquiry</option>
                    <option>KYC</option>
                    <option>Alerts</option>
                    <option>Subscription</option>
                  </select>
                </div>
                <div>
                  <label className="field-label">Priority</label>
                  <select className="input-control" value={priority} onChange={(e) => setPriority(e.target.value)}>
                    <option>Normal</option>
                    <option>High</option>
                    <option>Urgent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="field-label">Details</label>
                <textarea
                  rows={3}
                  className="input-control"
                  placeholder="Describe your question or issue..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <button
                type="submit"
                className="btn-primary"
                style={{ width: "fit-content" }}
                disabled={submitting}
              >
                <Send size={15} /> {submitting ? "Submitting..." : "Submit Ticket"}
              </button>
            </form>
          </section>
        )}

        <section className="card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <h2 className="card-title" style={{ fontSize: 18, margin: 0 }}>
              <Ticket size={18} color="#2563eb" /> {isStaff ? "Support Ticket Queue" : "My Tickets"}
            </h2>
            <button
              type="button"
              className="btn-outline"
              style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 10px", fontSize: 12 }}
              onClick={() => loadTickets()}
              disabled={loading}
            >
              <RefreshCw size={13} /> Refresh
            </button>
          </div>

          {loading ? (
            <p style={{ fontSize: 13, color: "#64748b", padding: "12px 0" }}>Loading tickets...</p>
          ) : tickets.length === 0 ? (
            <p style={{ fontSize: 13, color: "#64748b", padding: "12px 0" }}>
              {isStaff ? "No customer support tickets yet." : "You haven't raised any support tickets yet."}
            </p>
          ) : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket #</th>
                  {isStaff && <th>Customer</th>}
                  <th>Subject &amp; Details</th>
                  <th>Status</th>
                  {isStaff && <th>Update &amp; Reply</th>}
                </tr>
              </thead>
              <tbody>
                {tickets.map((t) => (
                  <tr key={t._id}>
                    <td>
                      <strong>{t.ticket_number}</strong>
                      <div style={{ fontSize: 11, color: "#64748b" }}>
                        {t.category} · {t.priority || "Normal"}
                      </div>
                      <div style={{ fontSize: 11, color: "#94a3b8" }}>{formatDate(t.createdAt)}</div>
                    </td>
                    {isStaff && <td>{t.customer_name}</td>}
                    <td>
                      <strong>{t.subject}</strong>
                      {t.description && (
                        <div style={{ fontSize: 12, color: "#334155", marginTop: 3 }}>{t.description}</div>
                      )}
                      <div style={{ fontSize: 12, color: "#2563eb", marginTop: 4 }}>
                        <strong>Desk reply:</strong> {t.reply}
                      </div>
                    </td>
                    <td>
                      <span className={pill(t.status)}>{t.status}</span>
                    </td>
                    {isStaff && (
                      <td>
                        <div style={{ display: "flex", flexDirection: "column", gap: 6, minWidth: 165 }}>
                          <select
                            className="input-control"
                            style={{ padding: "5px 8px", fontSize: 12 }}
                            value={t.status}
                            disabled={updatingId === t._id}
                            onChange={(e) => handleStaffUpdate(t, e.target.value, replyDrafts[t._id])}
                          >
                            <option>Open</option>
                            <option>In Progress</option>
                            <option>Resolved</option>
                          </select>
                          <div style={{ display: "flex", gap: 4 }}>
                            <input
                              type="text"
                              className="input-control"
                              style={{ padding: "5px 8px", fontSize: 12 }}
                              placeholder="Write reply..."
                              value={replyDrafts[t._id] || ""}
                              onChange={(e) =>
                                setReplyDrafts((prev) => ({ ...prev, [t._id]: e.target.value }))
                              }
                            />
                            <button
                              type="button"
                              className="btn-primary"
                              style={{ padding: "5px 8px", fontSize: 11 }}
                              disabled={updatingId === t._id || !(replyDrafts[t._id] || "").trim()}
                              onClick={() => handleStaffUpdate(t, t.status, replyDrafts[t._id])}
                            >
                              Send
                            </button>
                          </div>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 12 }}>FAQ</h2>
          <div className="list-stack">
            {FAQS.map((f, i) => (
              <div key={f.q} style={{ border: "1px solid #e6ecf5", borderRadius: 10, padding: "11px 13px" }}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                  style={{
                    width: "100%",
                    background: "transparent",
                    display: "flex",
                    justifyContent: "space-between",
                    fontWeight: 600,
                    fontSize: 13,
                    textAlign: "left",
                  }}
                >
                  <span>{f.q}</span>
                  <ChevronDown size={15} />
                </button>
                {openFaq === i && <p style={{ fontSize: 12.5, color: "#475569", marginTop: 8 }}>{f.a}</p>}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}