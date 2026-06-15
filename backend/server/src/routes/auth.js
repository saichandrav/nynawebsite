import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import User from "../models/User.js";
import SignupOtp from "../models/SignupOtp.js";
import { requireAuth } from "../middleware/auth.js";
import { sendEmail } from "../utils/sendEmail.js";

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";
const OTP_TTL_MINUTES = 10;

const sendResetOtpEmail = async ({ to, otp, name }) => {
  const subject = "Your password reset code";
  const text = [
    `Hi ${name || "there"},`,
    "",
    `Your password reset code is: ${otp}`,
    `This code expires in ${OTP_TTL_MINUTES} minutes.`,
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");

  await sendEmail({ to, subject, text });
};

const sendSignupOtpEmail = async ({ to, otp, name }) => {
  const subject = "Verify your email address";
  const text = [
    `Hi ${name || "there"},`,
    "",
    `Your verification code is: ${otp}`,
    `This code expires in ${OTP_TTL_MINUTES} minutes.`,
    "",
    "If you did not request this, you can ignore this email.",
  ].join("\n");

  await sendEmail({ to, subject, text });
};

const createToken = user =>
  jwt.sign({ sub: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });

router.post("/signup/request-otp", async (req, res) => {
  const { name, email } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  const otp = String(Math.floor(100000 + Math.random() * 900000));
  const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
  const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);

  // Store or update OTP for the email
  await SignupOtp.findOneAndUpdate(
    { email: email.toLowerCase() },
    { otpHash, expiresAt },
    { upsert: true, new: true }
  );

  try {
    await sendSignupOtpEmail({ to: email, otp, name });
  } catch (error) {
    console.error("Failed to send signup OTP", error);

    // In local/dev environments, return OTP directly
    if (process.env.NODE_ENV !== "production") {
      return res.json({
        message: "Email delivery unavailable. Use the OTP shown in development mode.",
        devOtp: otp,
      });
    }

    return res.status(500).json({ message: "Failed to send verification code" });
  }

  return res.json({ message: "Verification code sent to your email" });
});

router.post("/signup", async (req, res) => {
  const { name, email, password, otp } = req.body || {};
  if (!name || !email || !password || !otp) {
    return res.status(400).json({ message: "Name, email, password, and otp are required" });
  }

  if (typeof name !== "string" || typeof email !== "string" || typeof password !== "string" || typeof otp !== "string") {
    return res.status(400).json({ message: "Invalid input types" });
  }

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) {
    return res.status(409).json({ message: "Email already registered" });
  }

  // Verify OTP
  const otpRecord = await SignupOtp.findOne({ email: email.toLowerCase() });
  if (!otpRecord) {
    return res.status(400).json({ message: "Invalid or expired verification code" });
  }

  if (otpRecord.expiresAt.getTime() < Date.now()) {
    await otpRecord.deleteOne();
    return res.status(400).json({ message: "Verification code expired" });
  }

  const otpHash = crypto.createHash("sha256").update(String(otp)).digest("hex");
  const matches = crypto.timingSafeEqual(Buffer.from(otpHash), Buffer.from(otpRecord.otpHash));
  if (!matches) {
    return res.status(400).json({ message: "Invalid verification code" });
  }

  // Correct OTP: Create User
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email: email.toLowerCase(), passwordHash, role: "customer" });

  // Delete verification code
  await otpRecord.deleteOne();

  const token = createToken(user.toJSON());
  return res.status(201).json({ token, user: user.toJSON() });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Email and password are required" });
  }

  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ message: "Invalid input types" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const isValid = await bcrypt.compare(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ message: "Invalid credentials" });
  }

  const token = createToken(user.toJSON());
  return res.json({ token, user: user.toJSON() });
});

router.post("/forgot-password", async (req, res) => {
  const { email } = req.body || {};
  if (!email) {
    return res.status(400).json({ message: "Email is required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (user) {
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    const otpHash = crypto.createHash("sha256").update(otp).digest("hex");
    user.resetOtpHash = otpHash;
    user.resetOtpExpiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
    await user.save();

    try {
      await sendResetOtpEmail({ to: user.email, otp, name: user.name });
    } catch (error) {
      console.error("Failed to send reset OTP", error);

      // In local/dev environments, allow password reset flow to continue with OTP fallback.
      if (process.env.NODE_ENV !== "production") {
        return res.json({
          message: "Email delivery unavailable. Use the OTP shown in development mode.",
          devOtp: otp,
        });
      }

      return res.status(500).json({ message: "Failed to send reset code" });
    }
  }

  return res.json({ message: "If the email exists, a reset code has been sent" });
});

router.post("/reset-password", async (req, res) => {
  const { email, otp, password } = req.body || {};
  if (!email || !otp || !password) {
    return res.status(400).json({ message: "Email, otp, and password are required" });
  }

  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt) {
    return res.status(400).json({ message: "Invalid reset code" });
  }

  if (user.resetOtpExpiresAt.getTime() < Date.now()) {
    return res.status(400).json({ message: "Reset code expired" });
  }

  const otpHash = crypto.createHash("sha256").update(String(otp)).digest("hex");
  const matches = crypto.timingSafeEqual(Buffer.from(otpHash), Buffer.from(user.resetOtpHash));
  if (!matches) {
    return res.status(400).json({ message: "Invalid reset code" });
  }

  user.passwordHash = await bcrypt.hash(password, 10);
  user.resetOtpHash = null;
  user.resetOtpExpiresAt = null;
  await user.save();

  return res.json({ message: "Password reset successful" });
});

router.post("/google-login", async (req, res) => {
  const { idToken } = req.body || {};
  if (!idToken) {
    return res.status(400).json({ message: "Google ID Token is required" });
  }

  try {
    const response = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${idToken}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Google token validation error from Google API", errorData);
      return res.status(400).json({ message: "Invalid Google ID Token" });
    }

    const payload = await response.json();
    const { email, name, aud } = payload;

    if (!email) {
      return res.status(400).json({ message: "Email not provided in Google account" });
    }

    // Verify audience matches our GOOGLE_CLIENT_ID
    const expectedClientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (expectedClientId && aud !== expectedClientId) {
      console.error(`Google token audience mismatch: expected=${expectedClientId}, received=${aud}`);
      return res.status(400).json({ message: "Token audience mismatch" });
    }

    let user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Create user if they don't exist
      const randomPassword = crypto.randomBytes(16).toString("hex");
      const passwordHash = await bcrypt.hash(randomPassword, 10);
      user = await User.create({
        name: name || "Google User",
        email: email.toLowerCase(),
        passwordHash,
        role: "customer",
      });
    }

    const token = createToken(user.toJSON());
    return res.json({ token, user: user.toJSON() });
  } catch (error) {
    console.error("Google login error", error);
    return res.status(500).json({ message: "Internal server error during Google authentication" });
  }
});

router.get("/me", requireAuth, async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  return res.json({ user: user.toJSON() });
});

export default router;
