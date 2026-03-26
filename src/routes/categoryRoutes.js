import express from "express";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { upload } from "../middleware/uploadMiddleware.js";
import {
  createCategory,
  getAllCategories,
  getAllCategoriesAdmin,
  getCategoryWithProducts,
  updateCategory,
  deleteCategory,
} from "../controller/categoryController.js";

const router = express.Router();

// ── Multer error handler helper ───────────────────────────────
const uploadSingle = (req, res, next) => {
  upload.single("image")(req, res, (err) => {
    if (err) return res.status(400).json({ message: `Upload error: ${err.message}` });
    next();
  });
};

// ── Public ────────────────────────────────────────────────────
router.get("/",               getAllCategories);
router.get("/:id/products",   getCategoryWithProducts);

// ── Admin ─────────────────────────────────────────────────────
router.post(  "/admin",       protect, adminOnly, uploadSingle, createCategory);
router.get(   "/admin/all",   protect, adminOnly, getAllCategoriesAdmin);
router.put(   "/admin/:id",   protect, adminOnly, uploadSingle, updateCategory);
router.delete("/admin/:id",   protect, adminOnly, deleteCategory);

export default router;