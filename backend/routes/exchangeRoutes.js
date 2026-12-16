const express = require("express");
const ExchangeRequest = require("../models/ExchangeRequest");
const AuditLog = require("../models/AuditLog");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// POST /api/exchanges (Customer logs an enquiry-only request)
router.post("/", protect, async (req, res) => {
  try {
    const count = await ExchangeRequest.countDocuments();
    const ref = `ZF-2026-${String(1001 + count)}`;

    const enquiry = await ExchangeRequest.create({
      ...req.body,
      reference_number: ref,
      user_id: req.user._id,
      customer_name: req.user.full_name,
      request_status: "pending",
    });

    await AuditLog.create({
      actor: `${req.user.full_name} (customer)`,
      event_type: "EXCHANGE_ENQUIRY_LOGGED",
      detail: `${ref}: ${enquiry.from_amount} ${enquiry.from_currency} -> ${enquiry.to_currency}`,
      ip: req.ip || "127.0.0.1",
    });

    res.status(201).json(enquiry);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/exchanges (Customer sees own; Employee/Admin see all)
router.get("/", protect, async (req, res) => {
  const filter = req.user.role === "customer" ? { user_id: req.user._id } : {};
  const list = await ExchangeRequest.find(filter).sort({ createdAt: -1 });
  res.json(list);
});

// PATCH /api/exchanges/:id/status (Employee/Admin updates enquiry status)
router.patch("/:id/status", protect, authorize("employee", "admin"), async (req, res) => {
  try {
    const { request_status, notes } = req.body;
    const updated = await ExchangeRequest.findByIdAndUpdate(
      req.params.id,
      { request_status, ...(notes !== undefined ? { notes } : {}) },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: "Enquiry not found" });

    await AuditLog.create({
      actor: `${req.user.full_name} (${req.user.role})`,
      event_type: "ENQUIRY_STATUS_UPDATED",
      detail: `${updated.reference_number} marked ${request_status}`,
      ip: req.ip || "127.0.0.1",
    });

    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
