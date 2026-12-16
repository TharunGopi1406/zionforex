const mongoose = require("mongoose");

const subscriptionPlanSchema = new mongoose.Schema(
  {
    plan_name: { type: String, required: true, unique: true },
    plan_price: { type: Number, required: true, default: 0 },
    discount_percentage: { type: Number, required: true, default: 0 },
    alert_limit: { type: mongoose.Schema.Types.Mixed, default: 2 },
    support_priority: { type: String, default: "Standard Support" },
    duration_days: { type: Number, default: 30 },
    benefits: [{ type: String }],
    popular: { type: Boolean, default: false },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SubscriptionPlan", subscriptionPlanSchema);
