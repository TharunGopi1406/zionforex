const nodemailer = require("nodemailer");

function isEmailConfigured() {
  return Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
}

function isDemoEmail(email = "") {
  return String(email).trim().toLowerCase().endsWith("@zionforex.com");
}

function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (ch) => {
    const map = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return map[ch];
  });
}

function createTransporter() {
  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.SMTP_USER.trim(),
      // Strips spaces if pasted directly from Google App Passwords
      pass: process.env.SMTP_PASS.replace(/\s+/g, ""),
    },
  });
}

async function sendOtpEmail({ to, fullName = "Customer", otp }) {
  const transporter = createTransporter();
  const safeName = escapeHtml(fullName);
  const from =
    process.env.SMTP_FROM || `"Zion Forex Security" <${process.env.SMTP_USER.trim()}>`;

  await transporter.sendMail({
    from,
    to,
    subject: `${otp} is your Zion Forex verification code`,
    text: [
      `Hi ${fullName},`,
      "",
      `Your Zion Forex 2FA verification code is: ${otp}`,
      "",
      "This code expires in 10 minutes. If you did not attempt to sign in, you can safely ignore this email.",
      "",
      "— Zion Forex Security",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="margin: 0 0 8px; color: #0f172a;">Zion Forex Verification</h2>
        <p style="color: #475569; font-size: 14px; margin: 0 0 20px;">
          Hi ${safeName}, use the 6-digit code below to complete your sign-in:
        </p>
        <div style="background: #f1f5f9; border-radius: 10px; padding: 16px; text-align: center; font-size: 30px; font-weight: 700; letter-spacing: 6px; color: #1d4ed8;">
          ${otp}
        </div>
        <p style="color: #64748b; font-size: 12px; margin-top: 20px;">
          This code expires in 10 minutes. Never share it with anyone.
        </p>
      </div>
    `,
  });
}

async function sendPasswordResetOtpEmail({ to, fullName = "Customer", otp }) {
  const transporter = createTransporter();
  const safeName = escapeHtml(fullName);
  const from =
    process.env.SMTP_FROM || `"Zion Forex Security" <${process.env.SMTP_USER.trim()}>`;

  await transporter.sendMail({
    from,
    to,
    subject: `${otp} is your Zion Forex password reset code`,
    text: [
      `Hi ${fullName},`,
      "",
      `We received a request to reset your Zion Forex password. Your verification code is: ${otp}`,
      "",
      "This code expires in 10 minutes. If you did not request a password reset, you can safely ignore this email—your current password remains unchanged.",
      "",
      "— Zion Forex Security",
    ].join("\n"),
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
        <h2 style="margin: 0 0 8px; color: #0f172a;">Reset Your Password</h2>
        <p style="color: #475569; font-size: 14px; margin: 0 0 20px;">
          Hi ${safeName}, enter the 6-digit code below to verify your identity and set a new Zion Forex password:
        </p>
        <div style="background: #fef2f2; border: 1px solid #fecaca; border-radius: 10px; padding: 16px; text-align: center; font-size: 30px; font-weight: 700; letter-spacing: 6px; color: #b91c1c;">
          ${otp}
        </div>
        <p style="color: #64748b; font-size: 12px; margin-top: 20px;">
          This code expires in 10 minutes. If you didn't request this, you can safely ignore this email—your current password stays unchanged.
        </p>
      </div>
    `,
  });
}

module.exports = {
  isEmailConfigured,
  isDemoEmail,
  sendOtpEmail,
  sendPasswordResetOtpEmail,
};