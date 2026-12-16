const express = require("express");
const CurrencyRate = require("../models/CurrencyRate");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");
const {
  getLiveRates,
  getHistoricalRates,
  evaluateRateAlerts,
} = require("../services/forexService");

const router = express.Router();

// GET /api/currencies/live (Live INR rates via Frankfurter v2 with 15-min cache)
router.get("/live", async (req, res) => {
  try {
    const force = req.query.refresh === "true";
    const data = await getLiveRates(force);
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/currencies/history?range=24h|7D|30D|6M|1Y (Recharts-ready series)
router.get("/history", async (req, res) => {
  try {
    const data = await getHistoricalRates(req.query.range || "30D");
    res.json(data);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/currencies (Protected MongoDB collection route)
router.get("/", protect, async (req, res) => {
  const rates = await CurrencyRate.find().sort({ currency_code: 1 });
  res.json(rates);
});

// PUT /api/currencies/watchlist/toggle
router.put("/watchlist/toggle", protect, async (req, res) => {
  try {
    const { currency_code } = req.body;
    const user = await User.findById(req.user._id);
    const exists = user.watchlist.includes(currency_code);
    user.watchlist = exists
      ? user.watchlist.filter((c) => c !== currency_code)
      : [...user.watchlist, currency_code];
    await user.save();
    res.json({ watchlist: user.watchlist });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/currencies/:id (Admin updates rate or service charge + triggers alert check)
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const updated = await CurrencyRate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Currency not found" });

    await evaluateRateAlerts([updated]);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
