import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import {
  getAllUsers,
  getUserById,
  blockUser,
  unblockUser,
  deleteUser,
  getStats,
} from "../controller/adminController.js";

const router = express.Router();

// Sab admin routes pe protect + adminOnly middleware
router.use(protect, adminOnly);

router.get("/stats",              getStats);       // Dashboard stats
router.get("/users",              getAllUsers);     // Sab users dekho
router.get("/users/:id",          getUserById);    // Single user dekho
router.put("/users/:id/block",    blockUser);      // User block karo
router.put("/users/:id/unblock",  unblockUser);    // User unblock karo
router.delete("/users/:id",       deleteUser);     // User delete karo

export default router;