const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;
    const exists = await User.findOne({ email: email.toLowerCase() });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      full_name,
      email: email.toLowerCase(),
      password: hashedPassword,
      phone: phone || "",
      role: "customer",
    });

    res.status(201).json({ message: "Registration successful", userId: user._id });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login (Step 1: Verify credentials & issue 6-digit 2FA OTP)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });
    if (user.account_status === "suspended") {
      return res.status(403).json({ message: "Account is suspended" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.otp_code = otp;
    user.otp_expires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    res.json({
      message: "OTP generated for 2FA verification",
      email: user.email,
      demo_otp: otp, // Remove in production when SMTP/SMS is wired
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/verify-otp (Step 2: Verify 6-digit OTP & return JWT)
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() }).populate("active_plan_id");
    if (!user || !user.otp_code || user.otp_code !== String(otp)) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (user.otp_expires && user.otp_expires < new Date()) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    user.otp_code = null;
    user.otp_expires = null;
    await user.save();

    await AuditLog.create({
      actor: `${user.full_name} (${user.role})`,
      event_type: "2FA_LOGIN_SUCCESS",
      detail: "Signed in with 6-digit OTP verification",
      ip: req.ip || "127.0.0.1",
    });

    const safeUser = user.toObject();
    delete safeUser.password;

    res.json({ token: generateToken(user._id), user: safeUser });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/auth/me
router.get("/me", protect, async (req, res) => {
  const user = await User.findById(req.user._id).select("-password").populate("active_plan_id");
  res.json(user);
});

// PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { full_name, phone },
      { new: true }
    ).select("-password");
    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/password
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/kyc
router.post("/kyc", protect, async (req, res) => {
  try {
    const { document_type, document_number, file_name } = req.body;
    const user = await User.findById(req.user._id);
    user.kyc_documents.unshift({
      document_type,
      document_number: String(document_number).toUpperCase(),
      file_name: file_name || "kyc_document.pdf",
      verification_status: "pending",
    });
    await user.save();
    res.status(201).json(user.kyc_documents);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
