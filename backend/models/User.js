const mongoose = require("mongoose");

const kycDocSchema = new mongoose.Schema({
  document_type: { type: String, required: true },
  document_number: { type: String, required: true },
  file_name: { type: String, required: true },
  verification_status: {
    type: String,
    enum: ["pending", "approved", "rejected"],
    default: "pending",
  },
  uploaded_at: { type: Date, default: Date.now },
});

const userSchema = new mongoose.Schema(
  {
    full_name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true },
    phone: { type: String, default: "" },
    role: {
      type: String,
      enum: ["customer", "employee", "admin"],
      default: "customer",
    },
    account_status: {
      type: String,
      enum: ["active", "suspended"],
      default: "active",
    },
    verification_status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    active_plan_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "SubscriptionPlan",
      default: null,
    },
    watchlist: [{ type: String }],
    kyc_documents: [kycDocSchema],
    otp_code: { type: String, default: null },
    otp_expires: { type: Date, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
