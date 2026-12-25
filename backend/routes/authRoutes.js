const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AuditLog = require("../models/AuditLog");
const { protect } = require("../middleware/authMiddleware");
const {
  isEmailConfigured,
  isDemoEmail,
  sendOtpEmail,
} = require("../services/emailService");

const router = express.Router();

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const getClientIp = (req) =>
  String(req.headers["x-forwarded-for"] || "").split(",")[0].trim() ||
  req.ip ||
  "127.0.0.1";

function addSixMonths(date = new Date()) {
  const d = new Date(date);
  const day = d.getDate();
  d.setMonth(d.getMonth() + 6);
  if (d.getDate() !== day) d.setDate(0);
  return d;
}

async function generateCustomerId(role = "customer") {
  const prefix =
    role === "admin" ? "ZF-ADM" : role === "employee" ? "ZF-EMP" : "ZF-CUST";
  const existing = await User.find(
    { customer_id: { $regex: `^${prefix}-\\d+$` } },
    { customer_id: 1 }
  ).lean();

  let maxNum = 0;
  for (const u of existing) {
    const num = parseInt(String(u.customer_id).split("-").pop(), 10);
    if (Number.isFinite(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}-${String(maxNum + 1).padStart(4, "0")}`;
}

async function syncUserLifecycle(user) {
  let dirty = false;

  if (!user.customer_id) {
    user.customer_id = await generateCustomerId(user.role);
    dirty = true;
  }

  if (user.verification_status === "approved") {
    if (!user.kyc_verified_at || !user.kyc_next_review_at) {
      const approvedDoc = (user.kyc_documents || []).find(
        (d) => d.verification_status === "approved"
      );
      const baseDate =
        user.kyc_verified_at ||
        approvedDoc?.verified_at ||
        approvedDoc?.uploaded_at ||
        user.updatedAt ||
        new Date();
      user.kyc_verified_at = baseDate;
      user.kyc_next_review_at = addSixMonths(baseDate);
      dirty = true;
    }

    if (user.kyc_next_review_at && new Date(user.kyc_next_review_at) <= new Date()) {
      user.verification_status = "reverification_required";
      dirty = true;
    }
  }

  if (dirty) await user.save();
  return user;
}

// POST /api/auth/register
router.post("/register", async (req, res) => {
  try {
    const { full_name, email, password, phone } = req.body;
    if (!full_name?.trim() || !email?.trim() || !password || password.length < 6) {
      return res
        .status(400)
        .json({ message: "Full name, valid email, and password (min 6 chars) are required." });
    }

    const cleanEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) return res.status(400).json({ message: "Email already registered" });

    const customer_id = await generateCustomerId("customer");
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      customer_id,
      full_name: full_name.trim(),
      email: cleanEmail,
      password: hashedPassword,
      phone: String(phone || "").trim(),
      role: "customer",
      verification_status: "pending",
    });

    await AuditLog.create({
      actor: `${user.full_name} (customer)`,
      event_type: "CUSTOMER_REGISTERED",
      detail: `Assigned ID ${customer_id} (${user.email})`,
      ip: getClientIp(req),
    });

    res.status(201).json({
      message: "Registration successful",
      userId: user._id,
      customer_id: user.customer_id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/login (Step 1: Verify credentials & send/issue 6-digit 2FA OTP)
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });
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

    const shouldSendEmail = isEmailConfigured() && !isDemoEmail(user.email);

    if (shouldSendEmail) {
      try {
        await sendOtpEmail({
          to: user.email,
          fullName: user.full_name,
          otp,
        });

        return res.json({
          message: `A 6-digit verification code has been sent to ${user.email}.`,
          email: user.email,
          requires2FA: true,
          delivery: "email",
        });
      } catch (mailErr) {
        console.error("2FA email send failed:", mailErr.message);
        return res.status(502).json({
          message: "Could not send 2FA email. Check Gmail SMTP settings and try again.",
        });
      }
    }

    return res.json({
      message: "Demo 2FA code generated.",
      email: user.email,
      requires2FA: true,
      delivery: "demo",
      demo_otp: otp,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/verify-otp (Step 2: Verify 6-digit OTP & return JWT)
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email: String(email || "").trim().toLowerCase() }).populate(
      "active_plan_id"
    );
    if (!user || !user.otp_code || user.otp_code !== String(otp || "").trim()) {
      return res.status(400).json({ message: "Invalid OTP" });
    }
    if (user.otp_expires && user.otp_expires < new Date()) {
      return res.status(400).json({ message: "OTP has expired" });
    }

    user.otp_code = null;
    user.otp_expires = null;
    await syncUserLifecycle(user);
    await user.save();

    await AuditLog.create({
      actor: `${user.full_name} (${user.role})`,
      event_type: "2FA_LOGIN_SUCCESS",
      detail: `${user.customer_id} signed in with 6-digit OTP verification`,
      ip: getClientIp(req),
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
  try {
    const user = await User.findById(req.user._id).populate("active_plan_id");
    if (!user) return res.status(404).json({ message: "User not found" });

    await syncUserLifecycle(user);
    const safeUser = user.toObject();
    delete safeUser.password;
    res.json(safeUser);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/profile
router.put("/profile", protect, async (req, res) => {
  try {
    const { full_name, phone } = req.body;
    const cleanName = String(full_name || "").trim();
    if (!cleanName) return res.status(400).json({ message: "Full name cannot be empty" });

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { full_name: cleanName, phone: String(phone || "").trim() },
      { new: true }
    )
      .select("-password")
      .populate("active_plan_id");

    res.json(user);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/auth/password
router.put("/password", protect, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword || newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) return res.status(400).json({ message: "Current password is incorrect" });

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    await AuditLog.create({
      actor: `${user.full_name} (${user.role})`,
      event_type: "PASSWORD_CHANGED",
      detail: `${user.customer_id || user.email} updated account password`,
      ip: getClientIp(req),
    });

    res.json({ message: "Password updated successfully" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/auth/kyc
router.post("/kyc", protect, async (req, res) => {
  try {
    const { document_type, document_number, file_name } = req.body;
    if (!document_type || !String(document_number || "").trim()) {
      return res.status(400).json({ message: "Document type and number are required" });
    }

    const user = await User.findById(req.user._id);
    await syncUserLifecycle(user);

    user.kyc_documents.unshift({
      document_type,
      document_number: String(document_number).trim().toUpperCase(),
      file_name: file_name || "kyc_document.pdf",
      verification_status: "pending",
      uploaded_at: new Date(),
      verified_at: null,
      expires_at: null,
    });
    user.verification_status = "pending";
    await user.save();

    await AuditLog.create({
      actor: `${user.full_name} (${user.role})`,
      event_type: "KYC_DOCUMENT_SUBMITTED",
      detail: `${user.customer_id} uploaded ${document_type} for KYC verification/re-verification`,
      ip: getClientIp(req),
    });

    res.status(201).json({
      kyc_documents: user.kyc_documents,
      verification_status: user.verification_status,
      kyc_verified_at: user.kyc_verified_at,
      kyc_next_review_at: user.kyc_next_review_at,
      customer_id: user.customer_id,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;