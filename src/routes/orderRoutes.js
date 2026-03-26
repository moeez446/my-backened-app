import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  placeOrderCOD,
  placeOrderOnline,
  getMyOrders,
  getOrderById,
  deleteMyOrders,
  getAllOrdersAdmin,
  updateOrderStatus,
  deleteOrdersAdmin,
} from "../controller/orderController.js";

const router = express.Router();

// ── User routes ───────────────────────────────────────────────
router.post("/cod", protect, placeOrderCOD);
router.post("/online", protect, placeOrderOnline);
router.get("/my-orders", protect, getMyOrders);
router.get("/my-orders/:id", protect, getOrderById);
router.delete("/my-orders/delete-many", protect, deleteMyOrders);

// ── Admin routes ──────────────────────────────────────────────
router.get("/admin/all", protect, adminOnly, getAllOrdersAdmin);
router.put("/admin/:id", protect, adminOnly, updateOrderStatus);
router.delete("/admin/delete-many", protect, adminOnly, deleteOrdersAdmin);

export default router;