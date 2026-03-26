import Category from "../model/categoryModel.js";
import Product  from "../model/productModel.js";
import { cloudinary } from "../middleware/uploadMiddleware.js";

// ── CREATE CATEGORY ───────────────────────────────────────────
// POST /api/categories/admin
export const createCategory = async (req, res) => {
  try {
    const { name, imageUrl } = req.body;

    if (!name)
      return res.status(400).json({ message: "Category name is required" });

    const exists = await Category.findOne({ name: { $regex: new RegExp(`^${name}$`, "i") } });
    if (exists)
      return res.status(400).json({ message: "Category already exists" });

    let image = {};

    if (req.file) {
      image = { url: req.file.path, public_id: req.file.filename };
    } else if (imageUrl) {
      image = { url: imageUrl, public_id: imageUrl.split("/").pop() };
    } else {
      return res.status(400).json({ message: "Category image is required" });
    }

    const category = await Category.create({
      name,
      image,
      createdBy: req.user._id,
    });

    res.status(201).json({ message: "Category created successfully", category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL CATEGORIES (Public) ───────────────────────────────
// GET /api/categories
export const getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true })
      .sort({ createdAt: -1 })
      .select("-createdBy -__v");

    res.status(200).json({ total: categories.length, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL CATEGORIES (Admin) ────────────────────────────────
// GET /api/categories/admin/all
export const getAllCategoriesAdmin = async (req, res) => {
  try {
    const categories = await Category.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({ total: categories.length, categories });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET SINGLE CATEGORY WITH PRODUCTS ────────────────────────
// GET /api/categories/:id/products
export const getCategoryWithProducts = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id).select("-__v");
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    const products = await Product.find({
      category: req.params.id,
      isActive:  true,
    })
      .sort({ createdAt: -1 })
      .select("-createdBy -__v");

    res.status(200).json({ category, total: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UPDATE CATEGORY ───────────────────────────────────────────
// PUT /api/categories/admin/:id
export const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    const { name, isActive, imageUrl } = req.body;

    if (name) {
      const exists = await Category.findOne({
        name: { $regex: new RegExp(`^${name}$`, "i") },
        _id:  { $ne: req.params.id },
      });
      if (exists)
        return res.status(400).json({ message: "Category name already exists" });
      category.name = name;
    }

    if (isActive !== undefined) category.isActive = isActive;

    // Nai image — form-data
    if (req.file) {
      await cloudinary.uploader.destroy(category.image.public_id);
      category.image = { url: req.file.path, public_id: req.file.filename };
    }
    // Nai image — URL
    else if (imageUrl) {
      category.image = { url: imageUrl, public_id: imageUrl.split("/").pop() };
    }

    await category.save();
    res.status(200).json({ message: "Category updated successfully", category });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE CATEGORY ───────────────────────────────────────────
// DELETE /api/categories/admin/:id
export const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category)
      return res.status(404).json({ message: "Category not found" });

    // Check: is category mein products hain?
    const productCount = await Product.countDocuments({ category: req.params.id });
    if (productCount > 0)
      return res.status(400).json({
        message: `Cannot delete — ${productCount} product(s) belong to this category. Remove them first.`,
      });

    await cloudinary.uploader.destroy(category.image.public_id);
    await Category.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Category deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};