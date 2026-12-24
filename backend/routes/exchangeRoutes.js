const express = require("express");
const mongoose = require("mongoose");
const ExchangeRequest = require("../models/ExchangeRequest");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const getClientIp = (req) =>
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
  req.ip ||
  "127.0.0.1";

function normalizeStatus(raw) {
  const s = String(raw || "").trim().toLowerCase();
  if (s === "pending review") return "pending";
  if (s === "cancelled") return "rejected";
  return s;
}

// POST /api/exchanges (Customer logs an enquiry-only request)
router.post("/", protect, async (req, res) => {
  try {
    const {
      from_currency,
      to_currency,
      from_amount,
      applied_rate,
      exchange_rate,
      base_fee,
      discount_amount,
      net_fee,
      service_charge,
      estimated_inr,
      estimated_amount,
      callback_requested,
      contact_phone,
      notes,
      purpose_notes,
    } = req.body;

    const cleanFrom = String(from_currency || "").trim().toUpperCase();
    const cleanTo = String(to_currency || "INR").trim().toUpperCase();
    const finalFromAmount = Number(from_amount);
    const finalRate = Number(applied_rate ?? exchange_rate);
    const finalNetFee = Number(net_fee ?? service_charge ?? 0);
    const finalDiscount = Number(discount_amount ?? 0);
    const finalBaseFee = Number(base_fee ?? finalNetFee + finalDiscount);

    const finalEstimatedInr =
      estimated_inr !== undefined && estimated_inr !== null && estimated_inr !== ""
        ? Number(estimated_inr)
        : cleanFrom === "INR"
        ? finalFromAmount
        : Number(estimated_amount);

    if (
      !cleanFrom ||
      !Number.isFinite(finalFromAmount) ||
      finalFromAmount <= 0 ||
      !Number.isFinite(finalRate) ||
      finalRate <= 0 ||
      !Number.isFinite(finalEstimatedInr) ||
      finalEstimatedInr < 0
    ) {
      return res.status(400).json({
        message: "Valid currency, amount, exchange rate, and estimated total are required.",
      });
    }

    const count = await ExchangeRequest.countDocuments();
    const ref = `ZF-2026-${String(1001 + count)}`;

    const enquiry = await ExchangeRequest.create({
      reference_number: ref,
      user_id: req.user._id,
      customer_name: req.user.full_name,
      from_currency: cleanFrom,
      to_currency: cleanTo,
      from_amount: finalFromAmount,
      applied_rate: finalRate,
      base_fee: Number.isFinite(finalBaseFee) ? Number(finalBaseFee.toFixed(2)) : 0,
      discount_amount: Number.isFinite(finalDiscount) ? Number(finalDiscount.toFixed(2)) : 0,
      net_fee: Number.isFinite(finalNetFee) ? Number(finalNetFee.toFixed(2)) : 0,
      estimated_inr: Number(finalEstimatedInr.toFixed(2)),
      callback_requested: Boolean(callback_requested),
      contact_phone: callback_requested ? String(contact_phone || "").trim() : "",
      notes: String(notes ?? purpose_notes ?? "").trim(),
      request_status: "pending",
    });

    await AuditLog.create({
      actor: `${req.user.full_name} (customer)`,
      event_type: "EXCHANGE_ENQUIRY_LOGGED",
      detail: `${ref}: ${enquiry.from_amount} ${enquiry.from_currency} -> ${enquiry.to_currency}${enquiry.callback_requested ? " (Callback)" : ""}`,
      ip: getClientIp(req),
    });

    res.status(201).json(enquiry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/exchanges (Customer sees own; Employee/Admin see all)
router.get("/", protect, async (req, res) => {
  try {
    const filter = req.user.role === "customer" ? { user_id: req.user._id } : {};
    const list = await ExchangeRequest.find(filter).sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/exchanges/:id/assign (Admin assigns/unassigns an enquiry to an employee)
router.patch("/:id/assign", protect, authorize("admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid enquiry ID" });
    }

    const { assigned_to } = req.body;
    const existing = await ExchangeRequest.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Enquiry not found" });

    if (!assigned_to) {
      existing.assigned_to = null;
      existing.assigned_to_name = "";
      existing.assigned_at = null;
      await existing.save();

      await AuditLog.create({
        actor: `${req.user.full_name} (admin)`,
        event_type: "ENQUIRY_UNASSIGNED",
        detail: `${existing.reference_number} unassigned`,
        ip: getClientIp(req),
      });

      return res.json(existing);
    }

    if (!mongoose.Types.ObjectId.isValid(assigned_to)) {
      return res.status(400).json({ message: "Invalid employee ID" });
    }

    const employee = await User.findOne({ _id: assigned_to, role: "employee" });
    if (!employee) return res.status(404).json({ message: "Employee not found" });

    existing.assigned_to = employee._id;
    existing.assigned_to_name = employee.full_name;
    existing.assigned_at = new Date();
    await existing.save();

    await AuditLog.create({
      actor: `${req.user.full_name} (admin)`,
      event_type: "ENQUIRY_ASSIGNED",
      detail: `${existing.reference_number} assigned to ${employee.full_name} (${employee.customer_id || employee.email})`,
      ip: getClientIp(req),
    });

    res.json(existing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/exchanges/:id/status (Employee/Admin updates enquiry status)
router.patch("/:id/status", protect, authorize("employee", "admin"), async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid enquiry ID" });
    }

    const cleanStatus = normalizeStatus(req.body.request_status);
    const allowed = ["pending", "contacted", "confirmed", "rejected"];
    if (!allowed.includes(cleanStatus)) {
      return res.status(400).json({ message: "Invalid enquiry status" });
    }

    const existing = await ExchangeRequest.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Enquiry not found" });

    existing.request_status = cleanStatus;
    if (req.body.notes !== undefined) {
      existing.notes = String(req.body.notes || "").trim();
    }
    existing.updated_by = req.user._id;
    existing.updated_by_name = req.user.full_name;
    existing.last_action_at = new Date();

    if (!existing.assigned_to && req.user.role === "employee") {
      existing.assigned_to = req.user._id;
      existing.assigned_to_name = req.user.full_name;
      existing.assigned_at = new Date();
    }

    await existing.save();

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "ENQUIRY_STATUS_UPDATED",
      detail: `${existing.reference_number} marked ${cleanStatus}`,
      ip: getClientIp(req),
    });

    res.json(existing);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;