import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "../database/db.js";
import { authenticateToken } from "../middleware/authMiddleware.js";
import {
  clearAuthCookieOptions,
  getAuthCookieOptions,
} from "../utils/authCookies.js";
import { createOtp, verifyOtp, sendOtpEmail } from "../utils/otpService.js";

const router = express.Router();

// Register route
router.post("/register", (req, res) => {
  const { first_name, last_name, email, contact, password, consent_accepted } = req.body;

  if (!first_name || !last_name || !email || !contact || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }

  if (consent_accepted !== true) {
    return res.status(400).json({
      message: "You must agree to the Terms of Service and Data Privacy Policy (RA 10173).",
    });
  }

  const hashedPassword = bcrypt.hashSync(password, 10);

  const sql = "INSERT INTO user_account (first_name, last_name, email, contact, password) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [first_name, last_name, email, contact, hashedPassword], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Email already exists" });
      }
      return res.status(500).json({ message: "Database error" });
    }

    res.status(201).json({ message: "User registered successfully" });
  });
});

// Login route
router.post("/login", (req, res) => {
  const { email, password } = req.body;

  const sql = `
  SELECT 
    user_id, 
    first_name,
    last_name,
    email,
    contact,
    date_created,
    password,
    type,
    status
  FROM user_account 
  WHERE email = ?`;

  db.query(sql, [email], (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });

    if (result.length === 0) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const user = result[0];
    const isMatch = bcrypt.compareSync(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const accountStatus = (user.status || "").toLowerCase();

    if (accountStatus !== "verified") {
      return res.status(403).json({
        message: "Your account has not been verified yet. Please wait for approval.",
      });
    }

    const token = jwt.sign(
      {
        id: user.user_id,
        user_id: user.user_id,
        email: user.email,
        type: user.type,
        status: user.status,
        role: "public",
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d", algorithm: "HS256" }
    );

    res.clearCookie("private_token", clearAuthCookieOptions()); // Log out any official session
    res.cookie("public_token", token, getAuthCookieOptions(10));

    res.json({
      success: true,
      user_id: user.user_id,
      first_name: user.first_name,
      last_name: user.last_name,
      email: user.email,
      contact: user.contact,
      type: user.type,
      status: user.status,
      date_created: user.date_created,
    });
  });
});

// Logout route
router.post("/logout", (req, res) => {
  res.clearCookie("public_token", clearAuthCookieOptions());
  res.json({ success: true, message: "Logged out successfully" });
});

// Get current authenticated public user
router.get("/me", authenticateToken, (req, res) => {
  db.query(
    "SELECT user_id, first_name, last_name, email, contact, date_created, type, status FROM user_account WHERE user_id = ?",
    [req.user.id],
    (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });
      if (!result.length) return res.status(404).json({ message: "User not found" });
      res.json(result[0]);
    }
  );
});

// Change password for an authenticated public user
router.put("/changePassword", authenticateToken, async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: "Current and new passwords are required" });
  }

  if (newPassword.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  if (currentPassword === newPassword) {
    return res.status(400).json({ message: "New password must be different from the current password" });
  }

  db.query(
    "SELECT password FROM user_account WHERE user_id = ?",
    [req.user.id],
    async (err, result) => {
      if (err) return res.status(500).json({ message: "Database error" });

      if (result.length === 0) {
        return res.status(404).json({ message: "User not found" });
      }

      const isMatch = bcrypt.compareSync(currentPassword, result[0].password);
      if (!isMatch) {
        return res.status(401).json({ message: "Current password is incorrect" });
      }

      try {
        const hashedPassword = await bcrypt.hash(newPassword, 10);
        db.query(
          "UPDATE user_account SET password = ? WHERE user_id = ?",
          [hashedPassword, req.user.id],
          (updateError) => {
            if (updateError) return res.status(500).json({ message: "Database error" });
            return res.json({ message: "Password updated successfully" });
          }
        );
      } catch {
        return res.status(500).json({ message: "Unable to update password" });
      }
    }
  );
});

// 1. REGISTRATION STEP 1: Validate & send OTP (does not insert into DB yet)
router.post("/register/send-otp", async (req, res) => {
  const { first_name, last_name, email, contact, password, consent_accepted } = req.body;

  if (!first_name || !last_name || !email || !contact || !password) {
    return res.status(400).json({ message: "All fields are required" });
  }
  if (consent_accepted !== true) {
    return res.status(400).json({
      message: "You must agree to the Terms of Service and Data Privacy Policy (RA 10173).",
    });
  }

  db.query("SELECT user_id FROM user_account WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.length > 0) {
      return res.status(409).json({ message: "Email already exists" });
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const otp = createOtp("register", email, {
        first_name,
        last_name,
        email,
        contact,
        hashedPassword,
      });
      await sendOtpEmail(email, otp, "Account Registration");
      return res.json({ message: "Verification code sent to your email." });
    } catch (mailErr) {
      console.error("OTP email error:", mailErr);
      return res.status(500).json({ message: "Failed to send verification email." });
    }
  });
});

// 2. REGISTRATION STEP 2: Verify OTP & insert into user_account
router.post("/register/verify-otp", (req, res) => {
  const { email, otp } = req.body;
  if (!email || !otp) {
    return res.status(400).json({ message: "Email and OTP are required" });
  }

  const check = verifyOtp("register", email, otp);
  if (!check.valid) {
    return res.status(400).json({ message: check.message });
  }

  const { first_name, last_name, contact, hashedPassword } = check.payload;
  const sql =
    "INSERT INTO user_account (first_name, last_name, email, contact, password) VALUES (?, ?, ?, ?, ?)";

  db.query(sql, [first_name, last_name, email, contact, hashedPassword], (err) => {
    if (err) {
      if (err.code === "ER_DUP_ENTRY") {
        return res.status(409).json({ message: "Email already exists" });
      }
      return res.status(500).json({ message: "Database error" });
    }
    return res.status(201).json({ message: "Email verified and account registered!" });
  });
});

// 3. FORGOT PASSWORD STEP 1: Send reset OTP
router.post("/forgot-password/send-otp", (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ message: "Email is required" });

  db.query("SELECT user_id FROM user_account WHERE email = ?", [email], async (err, result) => {
    if (err) return res.status(500).json({ message: "Database error" });
    if (result.length === 0) {
      return res.status(404).json({ message: "No account found with that email." });
    }

    try {
      const otp = createOtp("forgot", email);
      await sendOtpEmail(email, otp, "Password Reset");
      return res.json({ message: "Password reset code sent to your email." });
    } catch (mailErr) {
      console.error("Forgot password OTP error:", mailErr);
      return res.status(500).json({ message: "Failed to send reset email." });
    }
  });
});

// 4. FORGOT PASSWORD STEP 2: Verify OTP & update password
router.post("/forgot-password/reset", async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.status(400).json({ message: "Email, OTP, and new password are required" });
  }
  if (newPassword.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }

  const check = verifyOtp("forgot", email, otp);
  if (!check.valid) {
    return res.status(400).json({ message: check.message });
  }

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    db.query(
      "UPDATE user_account SET password = ? WHERE email = ?",
      [hashedPassword, email],
      (err) => {
        if (err) return res.status(500).json({ message: "Database error" });
        return res.json({ message: "Password reset successful. You can now log in." });
      }
    );
  } catch {
    return res.status(500).json({ message: "Unable to reset password." });
  }
});

export default router;
