import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import {
  createProduct,
  getAllProductsAdmin,
  getProductById,
  updateProduct,
  deleteProduct,
  deleteProductImage,
  getAllProductsPublic,
} from "../controller/productController.js";

const router = express.Router();

// ── Multer error handler ──────────────────────────────────────
const uploadMultiple = (req, res, next) => {
  upload.array("images", 5)(req, res, (err) => {
    if (err) return res.status(400).json({ message: `Upload error: ${err.message}` });
    next();
  });
};

// ── Admin routes ──────────────────────────────────────────────
router.get(   "/admin/all",                   protect, adminOnly, getAllProductsAdmin);
router.post(  "/admin",                       protect, adminOnly, uploadMultiple, createProduct);
router.put(   "/admin/:id",                   protect, adminOnly, uploadMultiple, updateProduct);
router.delete("/admin/:id",                   protect, adminOnly, deleteProduct);
router.delete("/admin/:id/images/:public_id", protect, adminOnly, deleteProductImage);

// ── Public routes ─────────────────────────────────────────────
router.get("/",    getAllProductsPublic);
router.get("/:id", getProductById);

export default router;