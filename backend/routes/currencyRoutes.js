const express = require("express");
const CurrencyRate = require("../models/CurrencyRate");
const User = require("../models/User");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

// GET /api/currencies
router.get("/", protect, async (req, res) => {
  const rates = await CurrencyRate.find().sort({ currency_code: 1 });
  res.json(rates);
});

// PUT /api/currencies/:id (Admin updates rate or service charge)
router.put("/:id", protect, authorize("admin"), async (req, res) => {
  try {
    const updated = await CurrencyRate.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: "Currency not found" });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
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

module.exports = router;
