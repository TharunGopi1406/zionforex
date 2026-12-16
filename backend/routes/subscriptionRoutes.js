const express = require("express");
const SubscriptionPlan = require("../models/SubscriptionPlan");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/subscriptions
router.get("/", protect, async (req, res) => {
  const plans = await SubscriptionPlan.find().sort({ plan_price: 1 });
  res.json(plans);
});

// POST /api/subscriptions/activate/:planId (Simulated plan switch)
router.post("/activate/:planId", protect, async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findById(req.params.planId);
    if (!plan) return res.status(404).json({ message: "Plan not found" });

    await User.findByIdAndUpdate(req.user._id, { active_plan_id: plan._id });
    res.json({ message: `Activated ${plan.plan_name} plan`, active_plan: plan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/subscriptions (Admin creates a new plan)
router.post("/", protect, authorize("admin"), async (req, res) => {
  try {
    const plan = await SubscriptionPlan.create(req.body);
    res.status(201).json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/subscriptions/:id (Admin edits plan)
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const plan = await SubscriptionPlan.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!plan) return res.status(404).json({ message: "Plan not found" });
    res.json(plan);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
