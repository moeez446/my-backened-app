import Product  from "../model/productModel.js";
import Category from "../model/categoryModel.js";
import { cloudinary } from "../middleware/uploadMiddleware.js";

// ── CREATE PRODUCT ────────────────────────────────────────────
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, stock, imageUrls } = req.body;

    if (!name || !description || !price || !category)
      return res.status(400).json({ message: "Name, description, price and category are required" });

    const categoryExists = await Category.findById(category);
    if (!categoryExists)
      return res.status(400).json({ message: "Invalid category — category does not exist" });

    let images = [];
    if (req.files && req.files.length > 0) {
      images = req.files.map((file) => ({
        url:       file.path,
        public_id: file.filename,
      }));
    } else if (imageUrls && imageUrls.length > 0) {
      images = imageUrls.map((url) => ({
        url,
        public_id: url.split("/").pop(),
      }));
    } else {
      return res.status(400).json({ message: "At least one image is required" });
    }

    const product = await Product.create({
      name,
      description,
      price,
      discountPrice: discountPrice || null,
      images,
      category,
      stock:     stock || 0,
      createdBy: req.user._id,
    });

    const populated = await product.populate("category", "name image");
    res.status(201).json({ message: "Product created successfully", product: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL PRODUCTS (Admin) ──────────────────────────────────
export const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .populate("category", "name image")
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({ total: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET SINGLE PRODUCT ────────────────────────────────────────
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id)
      .populate("category", "name image");
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UPDATE PRODUCT ────────────────────────────────────────────
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    const { name, description, price, discountPrice, category, stock, isActive, imageUrls } = req.body;

    if (name)                   product.name          = name;
    if (description)            product.description   = description;
    if (price)                  product.price         = price;
    if (category) {
      const categoryExists = await Category.findById(category);
      if (!categoryExists)
        return res.status(400).json({ message: "Invalid category — category does not exist" });
      product.category = category;
    }
    if (stock !== undefined)    product.stock         = stock;
    if (isActive !== undefined) product.isActive      = isActive;
    product.discountPrice = discountPrice || null;

    if (req.files && req.files.length > 0) {
      for (const img of product.images) {
        await cloudinary.uploader.destroy(img.public_id);
      }
      product.images = req.files.map((file) => ({
        url:       file.path,
        public_id: file.filename,
      }));
    } else if (imageUrls && imageUrls.length > 0) {
      product.images = imageUrls.map((url) => ({
        url,
        public_id: url.split("/").pop(),
      }));
    }

    await product.save();
    const populated = await product.populate("category", "name image");
    res.status(200).json({ message: "Product updated successfully", product: populated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE SINGLE IMAGE ───────────────────────────────────────
export const deleteProductImage = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    const publicId = decodeURIComponent(req.params.public_id);
    const imgExists = product.images.find((img) => img.public_id === publicId);
    if (!imgExists)
      return res.status(404).json({ message: "Image not found" });

    if (product.images.length === 1)
      return res.status(400).json({ message: "Product must have at least one image" });

    await cloudinary.uploader.destroy(publicId);
    product.images = product.images.filter((img) => img.public_id !== publicId);
    await product.save();

    res.status(200).json({ message: "Image deleted successfully", images: product.images });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE PRODUCT ────────────────────────────────────────────
export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    for (const img of product.images) {
      await cloudinary.uploader.destroy(img.public_id);
    }

    await Product.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Product deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL PRODUCTS (Public) ─────────────────────────────────
export const getAllProductsPublic = async (req, res) => {
  try {
    const { category, minPrice, maxPrice, search } = req.query;

    const filter = { isActive: true };

    if (category) filter.category = category;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$or = [
        { name:        { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const products = await Product.find(filter)
      .populate("category", "name image")
      .sort({ createdAt: -1 })
      .select("-createdBy -__v");

    res.status(200).json({ total: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};