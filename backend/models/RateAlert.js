const mongoose = require("mongoose");

const rateAlertSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    from_currency: { type: String, required: true, uppercase: true },
    to_currency: { type: String, default: "INR", uppercase: true },
    amount: { type: Number, default: 1000 },
    target_rate: { type: Number, required: true },
    alert_condition: {
      type: String,
      enum: ["above", "below"],
      default: "above",
    },
    expiry_date: { type: String, required: true },
    alert_status: {
      type: String,
      enum: ["active", "paused", "triggered", "cancelled"],
      default: "active",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("RateAlert", rateAlertSchema);
