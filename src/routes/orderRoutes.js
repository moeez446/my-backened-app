import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  placeOrderCOD,
  placeOrderOnline,
  getMyOrders,
  getOrderById,
  deleteMyOrders,
  getAllOrdersAdmin,
  getCancelRequestsAdmin,
  updateOrderStatus,
  handleCancelRequest,
  deleteOrdersAdmin,
  requestCancelOrder,
} from "../controller/orderController.js";

const router = express.Router();

// ── User routes ───────────────────────────────────────────────
router.post(  "/cod",                    protect, placeOrderCOD);
router.post(  "/online",                 protect, placeOrderOnline);
router.get(   "/my-orders",              protect, getMyOrders);
router.get(   "/my-orders/:id",          protect, getOrderById);
router.post(  "/my-orders/:id/cancel",   protect, requestCancelOrder);
router.delete("/my-orders/delete-many",  protect, deleteMyOrders);

// ── Admin routes ──────────────────────────────────────────────
router.get(   "/admin/all",              protect, adminOnly, getAllOrdersAdmin);
router.get(   "/admin/cancel-requests",  protect, adminOnly, getCancelRequestsAdmin);
router.put(   "/admin/:id/status",       protect, adminOnly, updateOrderStatus);
router.put(   "/admin/:id/cancel",       protect, adminOnly, handleCancelRequest);
router.delete("/admin/delete-many",      protect, adminOnly, deleteOrdersAdmin);

export default router;