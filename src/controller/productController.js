import Product from "../model/productModel.js";
import { cloudinary } from "../middleware/uploadMiddleware.js";

// ── CREATE PRODUCT ────────────────────────────────────────────
// POST /api/products/admin
export const createProduct = async (req, res) => {
  try {
    const { name, description, price, discountPrice, category, stock, imageUrls } = req.body;

    if (!name || !description || !price || !category)
      return res.status(400).json({ message: "Name, description, price and category are required" });

    let images = [];

    if (req.files && req.files.length > 0) {
      // form-data se upload
      images = req.files.map((file) => ({
        url:       file.path,
        public_id: file.filename,
      }));
    } else if (imageUrls && imageUrls.length > 0) {
      // JSON se URL array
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

    res.status(201).json({ message: "Product created successfully", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET ALL PRODUCTS (Admin) ──────────────────────────────────
// GET /api/products/admin/all
export const getAllProductsAdmin = async (req, res) => {
  try {
    const products = await Product.find()
      .sort({ createdAt: -1 })
      .select("-__v");

    res.status(200).json({ total: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET SINGLE PRODUCT ────────────────────────────────────────
// GET /api/products/:id
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    res.status(200).json(product);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UPDATE PRODUCT ────────────────────────────────────────────
// PUT /api/products/admin/:id
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product)
      return res.status(404).json({ message: "Product not found" });

    const { name, description, price, discountPrice, category, stock, isActive, imageUrls } = req.body;

    if (name)              product.name          = name;
    if (description)       product.description   = description;
    if (price)             product.price         = price;
    if (category)          product.category      = category;
    if (stock !== undefined)    product.stock     = stock;
    if (isActive !== undefined) product.isActive  = isActive;
    product.discountPrice = discountPrice || null;

    // Naye images — form-data
    if (req.files && req.files.length > 0) {
      for (const img of product.images) {
        await cloudinary.uploader.destroy(img.public_id);
      }
      product.images = req.files.map((file) => ({
        url:       file.path,
        public_id: file.filename,
      }));
    }
    // Naye images — JSON URL array
    else if (imageUrls && imageUrls.length > 0) {
      product.images = imageUrls.map((url) => ({
        url,
        public_id: url.split("/").pop(),
      }));
    }

    await product.save();
    res.status(200).json({ message: "Product updated successfully", product });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE SINGLE IMAGE ───────────────────────────────────────
// DELETE /api/products/admin/:id/images/:public_id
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
// DELETE /api/products/admin/:id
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
// GET /api/products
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
      .sort({ createdAt: -1 })
      .select("-createdBy -__v");

    res.status(200).json({ total: products.length, products });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};