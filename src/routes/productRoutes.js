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

// ── Public routes (users ke liye) ────────────────────────────
router.get("/", getAllProductsPublic);
router.get("/:id", getProductById);

// ── Admin routes ──────────────────────────────────────────────
router.post("/admin", protect, adminOnly, upload.array("images", 5), createProduct);
router.get("/admin/all", protect, adminOnly, getAllProductsAdmin);
router.put("/admin/:id", protect, adminOnly, upload.array("images", 5), updateProduct);
router.delete("/admin/:id", protect, adminOnly, deleteProduct);
router.delete("/admin/:id/images/:public_id", protect, adminOnly, deleteProductImage);

export default router;