import { useState } from "react";
import { HelpCircle, Ticket, Send, ChevronDown } from "lucide-react";
import { useApp } from "../shared/context/AppContext";

const FAQS = [
  { q: "Does Zion Forex run live trades or hold wallet funds?", a: "No. It is an enquiry-first platform with offline representative confirmation." },
  { q: "Do rate alerts auto-execute?", a: "No. Alerts send notifications only so you or our desk can follow up." },
  { q: "How do plan discounts apply?", a: "Silver (5%), Gold (10%), and Platinum (15%) reduce estimated service fees." },
];

export default function SupportPage() {
  const { currentUser, showToast } = useApp();
  const isStaff = currentUser && (currentUser.role === "employee" || currentUser.role === "admin");
  const [tickets, setTickets] = useState([
    { _id: "t1", ticket_number: "TKT-2026-301", customer_name: "Priya Sharma", subject: "Gold plan discount query", category: "Subscription", status: "Resolved", reply: "10% discount applies automatically.", created_at: "Nov 14, 2026" },
    { _id: "t2", ticket_number: "TKT-2026-302", customer_name: "Priya Sharma", subject: "KYC documents for travel enquiry", category: "KYC", status: "In Progress", reply: "Upload Passport & PAN in Profile.", created_at: "Nov 16, 2026" },
  ]);
  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("Enquiry");
  const [description, setDescription] = useState("");
  const [openFaq, setOpenFaq] = useState(0);

  const pill = (s) => (s === "Resolved" ? "status-pill status-confirmed" : s === "In Progress" ? "status-pill status-contacted" : "status-pill status-pending");

  return (
    <div className="dashboard-grid">
      <div className="dash-left">
        {!isStaff && (
          <section className="card">
            <h1 className="card-title" style={{ fontSize: 20, marginBottom: 12 }}><HelpCircle size={20} color="#2563eb" /> Raise Support Ticket</h1>
            <form onSubmit={(e) => { e.preventDefault(); if (!subject.trim() || !description.trim()) return showToast("Fill subject and details."); setTickets((p) => [{ _id: "t_" + Date.now(), ticket_number: "TKT-2026-" + (301 + p.length), customer_name: currentUser.full_name, subject: subject.trim(), category, status: "Open", reply: description.trim(), created_at: "Today" }, ...p]); setSubject(""); setDescription(""); showToast("Ticket submitted."); }} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              <div className="kpi-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                <div><label className="field-label">Subject</label><input type="text" className="input-control" value={subject} onChange={(e) => setSubject(e.target.value)} /></div>
                <div><label className="field-label">Category</label><select className="input-control" value={category} onChange={(e) => setCategory(e.target.value)}><option>Enquiry</option><option>KYC</option><option>Alerts</option><option>Subscription</option></select></div>
              </div>
              <div><label className="field-label">Details</label><textarea rows={3} className="input-control" value={description} onChange={(e) => setDescription(e.target.value)} /></div>
              <button type="submit" className="btn-primary" style={{ width: "fit-content" }}><Send size={15} /> Submit Ticket</button>
            </form>
          </section>
        )}

        <section className="card">
          <h2 className="card-title" style={{ fontSize: 18, marginBottom: 12 }}><Ticket size={18} color="#2563eb" /> {isStaff ? "Support Ticket Queue" : "My Tickets"}</h2>
          <table className="data-table">
            <thead><tr><th>Ticket #</th>{isStaff && <th>Customer</th>}<th>Subject & Note</th><th>Status</th>{isStaff && <th>Update</th>}</tr></thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t._id}>
                  <td><strong>{t.ticket_number}</strong></td>
                  {isStaff && <td>{t.customer_name}</td>}
                  <td><strong>{t.subject}</strong><div style={{ fontSize: 12, color: "#64748b" }}>{t.reply}</div></td>
                  <td><span className={pill(t.status)}>{t.status}</span></td>
                  {isStaff && (
                    <td>
                      <select className="input-control" style={{ padding: "5px 8px", fontSize: 12, width: "auto" }} value={t.status} onChange={(e) => { const st = e.target.value; setTickets((p) => p.map((x) => (x._id === t._id ? { ...x, status: st, reply: st === "Resolved" ? "Resolved by desk." : "Under desk review." } : x))); showToast("Status: " + st); }}>
                        <option>Open</option><option>In Progress</option><option>Resolved</option>
                      </select>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>

      <div className="dash-right">
        <section className="card">
          <h2 className="card-title" style={{ marginBottom: 12 }}>FAQ</h2>
          <div className="list-stack">
            {FAQS.map((f, i) => (
              <div key={f.q} style={{ border: "1px solid #e6ecf5", borderRadius: 10, padding: "11px 13px" }}>
                <button type="button" onClick={() => setOpenFaq(openFaq === i ? -1 : i)} style={{ width: "100%", background: "transparent", display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: 13, textAlign: "left" }}>
                  <span>{f.q}</span><ChevronDown size={15} />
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
