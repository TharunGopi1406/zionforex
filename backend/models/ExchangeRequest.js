const mongoose = require("mongoose");

const exchangeRequestSchema = new mongoose.Schema(
  {
    reference_number: { type: String, required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customer_name: { type: String, required: true },
    from_currency: { type: String, required: true, uppercase: true },
    to_currency: { type: String, default: "INR", uppercase: true },
    from_amount: { type: Number, required: true },
    applied_rate: { type: Number, required: true },
    base_fee: { type: Number, default: 0 },
    discount_amount: { type: Number, default: 0 },
    net_fee: { type: Number, default: 0 },
    estimated_inr: { type: Number, required: true },
    request_status: {
      type: String,
      enum: ["pending", "contacted", "confirmed", "rejected"],
      default: "pending",
    },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ExchangeRequest", exchangeRequestSchema);
