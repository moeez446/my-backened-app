import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getAllShippingFormsAdmin,
  deleteShippingFormAdmin,
  deleteShippingFormsAdmin,
} from "../controller/shippingFormController.js";

const router = express.Router();

// ── Admin only routes ─────────────────────────────────────────
// (Shipping forms are auto-saved on order placement — users have no access)

router.get("/admin/all",             protect, adminOnly, getAllShippingFormsAdmin);   // Get all forms
router.delete("/admin/delete-many",  protect, adminOnly, deleteShippingFormsAdmin);  // Bulk delete  ← must be before /admin/:id
router.delete("/admin/:id",          protect, adminOnly, deleteShippingFormAdmin);   // Single delete

export default router;