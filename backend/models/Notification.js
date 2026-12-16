const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    alert_id: { type: mongoose.Schema.Types.ObjectId, ref: "RateAlert", default: null },
    notification_message: { type: String, required: true },
    notification_type: {
      type: String,
      enum: ["alert", "enquiry", "kyc", "system"],
      default: "system",
    },
    is_read: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Notification", notificationSchema);
