const express = require("express");
const RateAlert = require("../models/RateAlert");
const Notification = require("../models/Notification");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/alerts
router.get("/", protect, async (req, res) => {
  const filter = req.user.role === "customer" ? { user_id: req.user._id } : {};
  const alerts = await RateAlert.find(filter).sort({ createdAt: -1 });
  res.json(alerts);
});

// POST /api/alerts (Notification-only target rate alert)
router.post("/", protect, async (req, res) => {
  try {
    const alert = await RateAlert.create({
      ...req.body,
      user_id: req.user._id,
      alert_status: "active",
    });
    res.status(201).json(alert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/alerts/:id/status (pause, resume, cancel, or trigger)
router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { alert_status } = req.body;
    const alert = await RateAlert.findByIdAndUpdate(
      req.params.id,
      { alert_status },
      { new: true }
    );
    if (!alert) return res.status(404).json({ message: "Alert not found" });

    if (alert_status === "triggered") {
      await Notification.create({
        user_id: alert.user_id,
        alert_id: alert._id,
        notification_type: "alert",
        notification_message: `Target rate hit for ${alert.from_currency}/INR (₹${alert.target_rate}). Notification only—no automatic trade.`,
      });
    }

    res.json(alert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/alerts/notifications
router.get("/notifications", protect, async (req, res) => {
  const notifications = await Notification.find({ user_id: req.user._id }).sort({ createdAt: -1 });
  res.json(notifications);
});

// PATCH /api/alerts/notifications/read-all
router.patch("/notifications/read-all", protect, async (req, res) => {
  await Notification.updateMany({ user_id: req.user._id }, { is_read: true });
  res.json({ message: "All notifications marked read" });
});

module.exports = router;
