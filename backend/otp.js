// otp.js
import express from "express";
import nodemailer from "nodemailer";
import axios from "axios";
import crypto from "crypto";
import { setTimeout } from "timers/promises";
import { config } from "./sms_email.js"; // adjust path

const router = express.Router();

// ===== OTP Store with Expiration =====
const otpStore = new Map();
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, data] of otpStore.entries()) {
    if (data.expiresAt < now) otpStore.delete(key);
  }
}, 3600000);

// ===== Nodemailer Transporter =====
const transporter = nodemailer.createTransport({
  host: config.smtp.host,
  port: parseInt(config.smtp.port),
  secure: config.smtp.secure,
  auth: {
    user: config.smtp.auth.user,
    pass: config.smtp.auth.pass,
  },
});

const MAX_OTP_ATTEMPTS = 5;
const VERIFIED_WINDOW_MS = 15 * 60 * 1000; // time allowed to finish registering after verifying

// ===== Helper Functions =====
function generateOTP(length = 4) {
  let otp = "";
  for (let i = 0; i < length; i++) {
    otp += crypto.randomInt(10);
  }
  return otp;
}

// Used by the register endpoints: returns true (and consumes the entry) only if
// this email/phone passed /verify-otp recently.
export function consumeVerifiedOtp(email, phone) {
  const key = email || formatPhone(phone);
  if (!key) return false;
  const stored = otpStore.get(key);
  if (!stored || !stored.verified || Date.now() > stored.expiresAt) return false;
  otpStore.delete(key);
  return true;
}

function formatPhone(phone) {
  if (!phone) return null;
  if (phone.startsWith("09")) return "+63" + phone.slice(1);
  if (phone.startsWith("+63")) return phone;
  return phone;
}

const withRetry = async (fn, operation, maxRetries = 3, delay = 1000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await fn();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      console.warn(`Retrying ${operation} (attempt ${i + 1}):`, err.message);
      await setTimeout(delay * (i + 1));
    }
  }
};
// ===== Send OTP =====
router.post("/send-otp", async (req, res) => {
  try {
    const { email, phone} = req.body;
    if (!email && !phone)
      return res
        .status(400)
        .json({ success: false, message: "Email or phone required" });

    const otp = generateOTP();
    const expiresAt = Date.now() + 300000; // 5 min
    const formattedPhone = formatPhone(phone);

    // Priority: Email > Phone
    if (email) {
      otpStore.set(email, { otp, expiresAt, attempts: 0, verified: false });

      await withRetry(
        () =>
          transporter.sendMail({
            from: `"GLID + GROVE" <${config.smtp.auth.user}>`,
            to: email,
            subject: "Your OTP Code",
            html: `<h3>Your OTP Code:</h3><p style="font-size:20px;"><b>${otp}</b></p>`,
          }),
        "Email OTP send"
      );

      return res.json({ success: true, message: "OTP sent via email" });
    } else if (formattedPhone) {
      // SMS send via iProgSMS
      const response = await withRetry(async () => {
        const r = await axios.post(
          "https://www.iprogsms.com/api/v1/otp/send_otp",
          {
            api_token: config.iprogSms.apiToken,
            phone_number: formattedPhone,
            message: `Your OTP code is ${otp}. It is valid for 5 minutes. Do not share this code with anyone.`,
          },
          { headers: { "Content-Type": "application/json" } }
        );
        if (r.data.status !== "success") throw new Error(r.data.message);
        return r.data;
      }, "iProgSMS OTP send");

      otpStore.set(formattedPhone, { otp, expiresAt, attempts: 0, verified: false });
      return res.json({ success: true, message: "OTP sent via SMS" });
    }
  } catch (error) {
    console.error("OTP send error:", error);
    res
      .status(500)
      .json({ success: false, message: "Failed to send OTP", details: error.message });
  }
});

// ===== Verify OTP =====
router.post("/verify-otp", async (req, res) => {
  try {
    const { email, phone, otp } = req.body;

    if (!otp || (!email && !phone))
      return res.status(400).json({
        success: false,
        message: "OTP and either phone or email are required",
      });

    const key = email || formatPhone(phone);
    const stored = otpStore.get(key);

    if (!stored)
      return res.status(400).json({ success: false, message: "No OTP request found" });
    if (Date.now() > stored.expiresAt) {
      otpStore.delete(key);
      return res.status(400).json({ success: false, message: "OTP expired" });
    }
    if (stored.verified)
      return res.json({ success: true, message: "OTP verified successfully" });

    if (stored.otp !== String(otp)) {
      stored.attempts += 1;
      if (stored.attempts >= MAX_OTP_ATTEMPTS) {
        otpStore.delete(key);
        return res.status(429).json({ success: false, message: "Too many wrong attempts. Please request a new OTP." });
      }
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }

    // Keep the entry, marked verified, so the register endpoint can confirm it.
    stored.verified = true;
    stored.expiresAt = Date.now() + VERIFIED_WINDOW_MS;
    return res.json({ success: true, message: "OTP verified successfully" });
  } catch (error){
    console.error("OTP verification error:", error);
    res
      .status(500)
      .json({ success: false, message: "OTP verification failed", details: error.message });
  }
});

process.on("SIGTERM", () => clearInterval(cleanupInterval));

export default router; // ✅ ES module export
