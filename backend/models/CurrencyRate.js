const mongoose = require("mongoose");

const currencyRateSchema = new mongoose.Schema(
  {
    currency_code: { type: String, required: true, unique: true, uppercase: true },
    currency_name: { type: String, required: true },
    flag: { type: String, default: "🏳️" },
    current_rate: { type: Number, required: true },
    change_24h: { type: Number, default: 0 },
    high_24h: { type: Number, default: 0 },
    low_24h: { type: Number, default: 0 },
    service_charge_percent: { type: Number, default: 1.5 },
    history: [
      {
        label: String,
        rate: Number,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model("CurrencyRate", currencyRateSchema);
