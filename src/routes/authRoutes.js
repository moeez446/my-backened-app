import express from "express";
import {
  signup,
  login,
  logout,
  verifyOTP,
  resendOTP,
  forgotPassword,
  verifyResetOTP,
  resetPassword,
} from "../controller/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// ── Signup Flow ───────────────────────────────────────────────
router.post("/signup",     signup);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);

// ── Login / Logout ────────────────────────────────────────────
router.post("/login",  login);
router.post("/logout", protect, logout); // ← token chahiye logout ke liye

// ── Forgot Password Flow ──────────────────────────────────────
router.post("/forgot-password",  forgotPassword);
router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password",   resetPassword);

export default router;