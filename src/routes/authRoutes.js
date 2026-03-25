import express from "express";
import {
    signup,
    login,
    verifyOTP,
    resendOTP,
    forgotPassword,
    verifyResetOTP,
    resetPassword,
} from "../controller/authController.js";

const router = express.Router();

// ── Signup Flow ───────────────────────────────────────────────
router.post("/signup", signup);
router.post("/verify-otp", verifyOTP);
router.post("/resend-otp", resendOTP);

// ── Login ─────────────────────────────────────────────────────
router.post("/login", login);

// ── Forgot Password Flow ──────────────────────────────────────
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-otp", verifyResetOTP);
router.post("/reset-password", resetPassword);

export default router;