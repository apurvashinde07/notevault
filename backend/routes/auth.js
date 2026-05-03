const express = require("express");
const jwt     = require("jsonwebtoken");
const crypto  = require("crypto");
const User    = require("../models/User");

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || "notevault_secret_2025";

// Store reset tokens temporarily in memory
// (In production use a DB field, but for college project this works fine)
const resetTokens = {};

// POST /api/register
router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password)
      return res.status(400).json({ message: "All fields are required." });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ message: "Email already registered." });

    const user  = await User.create({ name, email, password });
    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({ message: "Registered successfully!", token, user });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
});

// POST /api/login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ message: "Email and password required." });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password." });

    const match = await user.comparePassword(password);
    if (!match)
      return res.status(401).json({ message: "Invalid email or password." });

    const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: "7d" });
    res.json({ message: "Login successful!", token, user });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
});

// ============================================================
// POST /api/forgot-password
// Student enters email → gets a reset code (shown on screen)
// ============================================================
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ message: "Email is required." });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "No account found with this email." });

    // Generate a 6-digit OTP code
    const otp     = Math.floor(100000 + Math.random() * 900000).toString();
    const expires = Date.now() + 15 * 60 * 1000; // 15 minutes

    // Store OTP with email
    resetTokens[email] = { otp, expires };

    // For college project — return OTP in response
    // (In real app, send via email using nodemailer)
    res.json({
      message: "Reset code generated successfully!",
      otp,        // ← Student sees this code on screen
      note: "Use this 6-digit code to reset your password. Valid for 15 minutes.",
    });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
});

// ============================================================
// POST /api/reset-password
// Student enters OTP + new password → password gets updated
// ============================================================
router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword)
      return res.status(400).json({ message: "Email, OTP and new password are required." });

    if (newPassword.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters." });

    const stored = resetTokens[email];

    if (!stored)
      return res.status(400).json({ message: "No reset request found. Please request a new code." });

    if (Date.now() > stored.expires)
      return res.status(400).json({ message: "Code has expired. Please request a new one." });

    if (stored.otp !== otp.toString())
      return res.status(400).json({ message: "Incorrect code. Please check and try again." });

    // Update password
    const user = await User.findOne({ email });
    if (!user)
      return res.status(404).json({ message: "User not found." });

    user.password = newPassword;
    await user.save(); // pre-save hook will hash the password

    // Remove used token
    delete resetTokens[email];

    res.json({ message: "Password reset successful! You can now login with your new password." });
  } catch (err) {
    res.status(500).json({ message: "Server error.", error: err.message });
  }
});

module.exports = router;