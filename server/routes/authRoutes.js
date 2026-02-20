


const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

const passwordRegex =
  /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;

/* ================= SIGNUP ================= */
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");

router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ message: "User not found with this email" });
    }

    // Generate Verification Code (OTP)
    const resetToken = Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP

    // Calculate expiration time (e.g., 10 minutes from now)
    const resetExpires = Date.now() + 10 * 60 * 1000;

    user.resetPasswordToken = resetToken; // Storing plain OTP for simplicity as per user request to "give an input field to enter the otp"
    user.resetPasswordExpires = resetExpires;

    await user.save();

    const message = `
      <h1>Password Reset Request</h1>
      <p>You requested a password reset. Use the following OTP code to reset your password:</p>
      <h2>${resetToken}</h2>
      <p>This code will expire in 10 minutes.</p>
    `;

    try {
      await sendEmail({
        email: user.email,
        subject: "Password Reset Token",
        message,
      });

      res.status(200).json({ success: true, message: "Email sent successfully" });
    } catch (error) {
      user.resetPasswordToken = undefined;
      user.resetPasswordExpires = undefined;
      await user.save();
      console.error("Email send error:", error);
      return res.status(500).json({ message: "Email could not be sent" });
    }
  } catch (error) {
    console.error("Forgot Password Error:", error);
    res.status(500).json({ message: error.message });
  }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { email, otp, password } = req.body;

    const user = await User.findOne({
      email,
      resetPasswordToken: otp,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Invalid or expired OTP" });
    }

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be 8+ chars, include uppercase, number & special character",
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(password, 10);

    user.password = hashedPassword;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;

    await user.save();

    res.status(200).json({ success: true, message: "Password reset successful" });
  } catch (error) {
    console.error("Reset Password Error:", error);
    res.status(500).json({ message: error.message });
  }
});

/* ================= SIGNUP ================= */
router.post("/signup", async (req, res) => {
  try {
    const { studentId, username, email, password, role } = req.body;
    console.log("[SIGNUP ATTEMPT] Payload:", { studentId, username, email, role, passwordLength: password?.length });

    if (!email.endsWith("@gmail.com")) {
      console.log("[SIGNUP FAIL] Email validation failed:", email);
      return res.status(400).json({
        message: "Email must end with @gmail.com",
      });
    }

    if (!passwordRegex.test(password)) {
      console.log("[SIGNUP FAIL] Password regex failed");
      return res.status(400).json({
        message:
          "Password must be 8+ chars, include uppercase, number & special character",
      });
    }

    const exists = await User.findOne({ studentId });
    if (exists) {
      console.log("[SIGNUP FAIL] User already exists:", studentId);
      return res
        .status(400)
        .json({ message: "Student ID already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await User.create({
      studentId,
      username,
      email,
      password: hashedPassword,
      role: role || "student",
    });

    console.log("[SIGNUP SUCCESS] Created user:", studentId);
    res.status(201).json({ message: "Signup successful" });
  } catch (error) {
    console.error("[SIGNUP ERROR] Exception:", error);
    res.status(500).json({ message: error.message });
  }
});

/* ================= LOGIN ================= */
router.post("/login", async (req, res) => {
  try {
    const { studentId, password } = req.body;
    console.log(`[LOGIN ATTEMPT] StudentID: '${studentId}'`);

    const user = await User.findOne({ studentId });
    if (!user) {
      console.log(`[LOGIN TRACE] User not found for StudentID: '${studentId}'`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      console.log(`[LOGIN TRACE] Password mismatch for StudentID: '${studentId}'`);
      return res.status(400).json({ message: "Invalid credentials" });
    }

    // ✅ TOKEN USES studentId (NOT _id)
    const token = jwt.sign(
      {
        studentId: user.studentId,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    console.log("[LOGIN SUCCESS] Token generated for:", studentId);
    res.json({
      token,
      user: {
        studentId: user.studentId,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("[LOGIN ERROR] Exception:", error);
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
