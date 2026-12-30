const mongoose = require("mongoose");

const supportTicketSchema = new mongoose.Schema(
  {
    ticket_number: { type: String, required: true, unique: true },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    customer_name: { type: String, required: true },
    subject: { type: String, required: true },
    category: { type: String, default: "Enquiry" },
    description: { type: String, default: "" },
    priority: {
      type: String,
      enum: ["Normal", "High", "Urgent"],
      default: "Normal",
    },
    status: {
      type: String,
      enum: ["Open", "In Progress", "Resolved"],
      default: "Open",
    },
    reply: { type: String, default: "Awaiting support desk response." },
  },
  { timestamps: true }
);

module.exports = mongoose.model("SupportTicket", supportTicketSchema);