import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import {
  getProfile,
  updateProfile,
  requestPasswordChange,
  verifyPasswordChange,
  requestEmailChange,
  verifyEmailChange,
} from "../controller/profileController.js";

const router = express.Router();

// ── Profile ───────────────────────────────────────────────────
router.get("/",               protect, getProfile);
router.put("/update-profile", protect, updateProfile);

// ── Password Change Flow ──────────────────────────────────────
router.post("/request-password-change", protect, requestPasswordChange);
router.post("/verify-password-change",  protect, verifyPasswordChange);

// ── Email Change Flow ─────────────────────────────────────────
router.post("/request-email-change", protect, requestEmailChange);
router.post("/verify-email-change",  protect, verifyEmailChange);

export default router;