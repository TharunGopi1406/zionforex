const mongoose = require("mongoose");

const auditLogSchema = new mongoose.Schema(
  {
    actor: { type: String, required: true },
    event_type: { type: String, required: true },
    detail: { type: String, required: true },
    ip: { type: String, default: "127.0.0.1" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("AuditLog", auditLogSchema);
