const express = require("express");
const mongoose = require("mongoose");
const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const ExchangeRequest = require("../models/ExchangeRequest");
const ServiceCharge = require("../models/ServiceCharge");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const getClientIp = (req) =>
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
  req.ip ||
  "127.0.0.1";

function addSixMonths(date = new Date()) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + 6);
  if (d.getDate() !== day) d.setDate(0);
  return d;
}

function escapeRegex(str) {
  return String(str || "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function generateCustomerId(role = "customer") {
  const prefix =
    role === "admin" ? "ZF-ADM" : role === "employee" ? "ZF-EMP" : "ZF-CUST";
  const existing = await User.find(
    { customer_id: { $regex: `^${prefix}-\\d+$` } },
    { customer_id: 1 }
  ).lean();

  let maxNum = 0;
  for (const u of existing) {
    const num = parseInt(String(u.customer_id).split("-").pop(), 10);
    if (Number.isFinite(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}-${String(maxNum + 1).padStart(4, "0")}`;
}

async function syncUserLifecycle(user) {
  let dirty = false;

  if (!user.customer_id) {
    user.customer_id = await generateCustomerId(user.role);
    dirty = true;
  }

  if (user.verification_status === "approved") {
    if (!user.kyc_verified_at || !user.kyc_next_review_at) {
      const approvedDoc = (user.kyc_documents || []).find(
        (d) => d.verification_status === "approved"
      );
      const baseDate =
        user.kyc_verified_at ||
        approvedDoc?.verified_at ||
        approvedDoc?.uploaded_at ||
        user.updatedAt ||
        new Date();
      user.kyc_verified_at = baseDate;
      user.kyc_next_review_at = addSixMonths(baseDate);
      dirty = true;
    }

    if (user.kyc_next_review_at && new Date(user.kyc_next_review_at) <= new Date()) {
      user.verification_status = "reverification_required";
      dirty = true;
    }
  }

  if (dirty) await user.save();
  return user;
}

// --- SERVICE CHARGES ---
router.get("/charges", protect, async (req, res) => {
  try {
    let charges = await ServiceCharge.find().sort({ createdAt: 1 });
    if (charges.length === 0) {
      const defaultCharge = await ServiceCharge.create({
        charge_name: "Standard Forex Processing Fee",
        charge_type: "flat",
        charge_value: 50,
        is_active: true,
      });
      charges = [defaultCharge];
    }
    res.json(charges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put("/charges", protect, authorize("admin"), async (req, res) => {
  try {
    const { _id, charge_name, charge_type, charge_value, is_active } = req.body;
    const cleanName = String(charge_name || "Standard Forex Processing Fee").trim();
    const cleanType = String(charge_type || "flat").trim().toLowerCase();
    const cleanValue = Number(charge_value);

    if (!["flat", "percentage"].includes(cleanType)) {
      return res.status(400).json({ message: "Charge type must be 'flat' or 'percentage'." });
    }
    if (!Number.isFinite(cleanValue) || cleanValue < 0) {
      return res.status(400).json({ message: "Charge value must be a non-negative number." });
    }
    if (cleanType === "percentage" && cleanValue > 100) {
      return res.status(400).json({ message: "Percentage charge cannot exceed 100%." });
    }

    let charge = null;
    if (_id && mongoose.Types.ObjectId.isValid(_id)) {
      charge = await ServiceCharge.findById(_id);
    }
    if (!charge) {
      charge = await ServiceCharge.findOne().sort({ createdAt: 1 });
    }

    if (charge) {
      charge.charge_name = cleanName;
      charge.charge_type = cleanType;
      charge.charge_value = cleanValue;
      if (is_active !== undefined) charge.is_active = Boolean(is_active);
      await charge.save();
    } else {
      charge = await ServiceCharge.create({
        charge_name: cleanName,
        charge_type: cleanType,
        charge_value: cleanValue,
        is_active: is_active !== undefined ? Boolean(is_active) : true,
      });
    }

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "SERVICE_CHARGE_UPDATED",
      detail: `${charge.charge_name}: ${
        charge.charge_type === "percentage"
          ? `${charge.charge_value}%`
          : `₹${charge.charge_value}`
      }`,
      ip: getClientIp(req),
    });

    res.json(charge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- SUPPORT TICKETS ---
async function generateTicketNumber() {
  const year = new Date().getFullYear();
  const prefix = `TKT-${year}-`;
  const existing = await SupportTicket.find(
    { ticket_number: { $regex: `^TKT-\\d{4}-\\d+$` } },
    { ticket_number: 1 }
  ).lean();

  let maxNum = 300;
  for (const t of existing) {
    const num = parseInt(String(t.ticket_number).split("-").pop(), 10);
    if (Number.isFinite(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}${maxNum + 1}`;
}

router.get("/tickets", protect, async (req, res) => {
  try {
    const filter = req.user.role === "customer" ? { user_id: req.user._id } : {};
    const tickets = await SupportTicket.find(filter).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/tickets", protect, async (req, res) => {
  try {
    const subject = String(req.body.subject || "").trim();
    const description = String(req.body.description || "").trim();
    const category = String(req.body.category || "Enquiry").trim();
    const priority = ["Normal", "High", "Urgent"].includes(req.body.priority)
      ? req.body.priority
      : "Normal";

    if (!subject || !description) {
      return res.status(400).json({ message: "Subject and details are required." });
    }

    const ticket_number = await generateTicketNumber();
    const ticket = await SupportTicket.create({
      ticket_number,
      user_id: req.user._id,
      customer_name: req.user.full_name,
      subject,
      category,
      description,
      priority,
      status: "Open",
      reply: "Awaiting support desk response.",
    });

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "TICKET_CREATED",
      detail: `${ticket.ticket_number}: ${ticket.subject}`,
      ip: getClientIp(req),
    });

    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/tickets/:id", protect, authorize("employee", "admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid ticket ID." });
    }

    const updates = {};
    if (req.body.status !== undefined) {
      if (!["Open", "In Progress", "Resolved"].includes(req.body.status)) {
        return res.status(400).json({ message: "Invalid ticket status." });
      }
      updates.status = req.body.status;
    }
    if (req.body.priority !== undefined) {
      if (!["Normal", "High", "Urgent"].includes(req.body.priority)) {
        return res.status(400).json({ message: "Invalid ticket priority." });
      }
      updates.priority = req.body.priority;
    }
    if (req.body.reply !== undefined) {
      const cleanReply = String(req.body.reply).trim();
      if (cleanReply) updates.reply = cleanReply;
    }

    const updated = await SupportTicket.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Ticket not found" });

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "TICKET_UPDATED",
      detail: `${updated.ticket_number} marked ${updated.status}`,
      ip: getClientIp(req),
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN USERS & KYC ---
router.get("/users", protect, authorize("admin"), async (req, res) => {
  try {
    const users = await User.find()
      .populate("active_plan_id")
      .sort({ createdAt: -1 });

    // Sequential to avoid duplicate customer_id race conditions on backfill
    const safeUsers = [];
    for (const u of users) {
      await syncUserLifecycle(u);
      const obj = u.toObject();
      delete obj.password;
      delete obj.otp_code;
      delete obj.otp_expires;
      safeUsers.push(obj);
    }

    res.json(safeUsers);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/users/:id", protect, authorize("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid user ID" });
    }

    const user = await User.findById(req.params.id).populate("active_plan_id");
    if (!user) return res.status(404).json({ message: "User not found" });

    await syncUserLifecycle(user);
    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.otp_code;
    delete safeUser.otp_expires;

    const exchangeFilter =
      user.role === "customer"
        ? { user_id: user._id }
        : { $or: [{ assigned_to: user._id }, { updated_by: user._id }] };

    const enquiries = await ExchangeRequest.find(exchangeFilter).sort({ createdAt: -1 });
    const tickets = await SupportTicket.find({
      $or: [{ user_id: user._id }, { assigned_to: user._id }],
    }).sort({ createdAt: -1 });

    const logOr = [];
    if (user.full_name) {
      logOr.push({ actor: { $regex: escapeRegex(user.full_name), $options: "i" } });
    }
    if (user.customer_id) {
      logOr.push({ detail: { $regex: escapeRegex(user.customer_id), $options: "i" } });
    }
    if (user.email) {
      logOr.push({ detail: { $regex: escapeRegex(user.email), $options: "i" } });
    }

    const logs = logOr.length
      ? await AuditLog.find({ $or: logOr }).sort({ createdAt: -1 }).limit(100)
      : [];

    res.json({
      user: safeUser,
      enquiries,
      tickets,
      logs,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/users/:id/kyc", protect, authorize("admin"), async (req, res) => {
  try {
    const { verification_status, doc_id } = req.body;
    const allowed = ["pending", "approved", "rejected", "reverification_required"];
    if (!allowed.includes(verification_status)) {
      return res.status(400).json({ message: "Invalid verification status" });
    }

    const user = await User.findById(req.params.id).populate("active_plan_id");
    if (!user) return res.status(404).json({ message: "User not found" });

    await syncUserLifecycle(user);
    const now = new Date();
    const nextReview = addSixMonths(now);

    user.verification_status = verification_status;

    if (verification_status === "approved") {
      user.kyc_verified_at = now;
      user.kyc_next_review_at = nextReview;
      user.kyc_documents.forEach((doc) => {
        if (doc_id ? String(doc._id) === String(doc_id) : doc.verification_status === "pending") {
          doc.verification_status = "approved";
          doc.verified_at = now;
          doc.expires_at = nextReview;
        }
      });
    } else if (verification_status === "rejected") {
      user.kyc_documents.forEach((doc) => {
        if (doc_id ? String(doc._id) === String(doc_id) : doc.verification_status === "pending") {
          doc.verification_status = "rejected";
        }
      });
    }

    await user.save();

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: `KYC_${verification_status.toUpperCase()}`,
      detail: `${user.customer_id || user.email} KYC marked ${verification_status}`,
      ip: getClientIp(req),
    });

    const safeUser = user.toObject();
    delete safeUser.password;
    delete safeUser.otp_code;
    delete safeUser.otp_expires;

    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/users/:id/status", protect, authorize("admin"), async (req, res) => {
  try {
    const { account_status } = req.body;
    if (!["active", "suspended"].includes(account_status)) {
      return res.status(400).json({ message: "Invalid account status" });
    }
    if (String(req.params.id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot suspend your own admin account." });
    }

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { account_status },
      { new: true }
    )
      .select("-password -otp_code -otp_expires")
      .populate("active_plan_id");

    if (!user) return res.status(404).json({ message: "User not found" });

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "ACCOUNT_STATUS_UPDATED",
      detail: `${user.customer_id || user.email} set to ${account_status}`,
      ip: getClientIp(req),
    });

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN AUDIT LOGS ---
router.get("/logs", protect, authorize("admin"), async (req, res) => {
  try {
    const filter = {};
    if (req.query.event_type && req.query.event_type !== "ALL") {
      filter.event_type = { $regex: escapeRegex(req.query.event_type), $options: "i" };
    }
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;