const express = require("express");
const SupportTicket = require("../models/SupportTicket");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// --- SUPPORT TICKETS ---
router.get("/tickets", protect, async (req, res) => {
  const filter = req.user.role === "customer" ? { user_id: req.user._id } : {};
  const tickets = await SupportTicket.find(filter).sort({ createdAt: -1 });
  res.json(tickets);
});

router.post("/tickets", protect, async (req, res) => {
  try {
    const count = await SupportTicket.countDocuments();
    const ticket = await SupportTicket.create({
      ...req.body,
      ticket_number: `TKT-2026-${301 + count}`,
      user_id: req.user._id,
      customer_name: req.user.full_name,
    });
    res.status(201).json(ticket);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/tickets/:id", protect, authorize("employee", "admin"), async (req, res) => {
  try {
    const updated = await SupportTicket.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Ticket not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN USERS & KYC ---
router.get("/users", protect, authorize("admin"), async (req, res) => {
  const users = await User.find().select("-password").sort({ createdAt: -1 });
  res.json(users);
});

router.patch("/users/:id/kyc", protect, authorize("admin"), async (req, res) => {
  try {
    const { verification_status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { verification_status },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/users/:id/status", protect, authorize("admin"), async (req, res) => {
  try {
    const { account_status } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { account_status },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN AUDIT LOGS ---
router.get("/logs", protect, authorize("admin"), async (req, res) => {
  const logs = await AuditLog.find().sort({ createdAt: -1 }).limit(100);
  res.json(logs);
});

module.exports = router;
