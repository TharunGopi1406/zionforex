const mongoose = require("mongoose");

const serviceChargeSchema = new mongoose.Schema(
  {
    charge_name: {
      type: String,
      required: true,
      trim: true,
      default: "Standard Forex Processing Fee",
    },
    charge_type: {
      type: String,
      enum: ["flat", "percentage"],
      required: true,
      default: "flat",
    },
    charge_value: {
      type: Number,
      required: true,
      min: 0,
      default: 50,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("ServiceCharge", serviceChargeSchema);