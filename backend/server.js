require("dotenv").config();
const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");

const app = express();
app.use(cors());
app.use(express.json());

const OTP_EXPIRY_MS = 10 * 60 * 1000; // 10 minutes
const emailOtps = new Map();
const PORT = process.env.PORT || 5000;

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function isValidEmail(email) {
  return typeof email === "string" && /.+@.+\..+/.test(email);
}

const normalizedMailPassword = process.env.MAIL_PASSWORD
  ? process.env.MAIL_PASSWORD.replace(/\s+/g, "")
  : "";

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: normalizedMailPassword
  }
});

app.post("/send-email-otp", async (req, res) => {
  const { email } = req.body;

  if (!isValidEmail(email)) {
    return res.status(400).json({ success: false, message: "Valid email required" });
  }

  if (!process.env.MAIL_USER || !normalizedMailPassword) {
    return res.status(500).json({ success: false, message: "Mail credentials not configured" });
  }

  const otp = generateOTP();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;
  emailOtps.set(email, { otp, expiresAt });

  try {
    await transporter.sendMail({
      from: process.env.MAIL_USER,
      to: email,
      subject: "Your OTP",
      text: `Your OTP is ${otp}`
    });
    res.json({ success: true, message: "OTP sent" });
  } catch (err) {
    console.error("Failed to send email", err);
    res.status(500).json({ success: false, message: "Failed to send email" });
  }
});

app.post("/verify-email-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!isValidEmail(email) || !otp) {
    return res.status(400).json({ success: false, message: "Email and OTP required" });
  }

  const record = emailOtps.get(email);
  const isExpired = record && record.expiresAt < Date.now();

  if (!record || isExpired) {
    emailOtps.delete(email);
    return res.status(400).json({ success: false, message: "OTP expired or not found" });
  }

  if (record.otp === otp) {
    emailOtps.delete(email);
    return res.json({ success: true, message: "Email verified" });
  }

  return res.status(400).json({ success: false, message: "Invalid OTP" });
});

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && "body" in err) {
    return res.status(400).json({ success: false, message: "Invalid JSON payload" });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: "Internal server error" });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});