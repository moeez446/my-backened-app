import User from "../model/userModel.js";
import Order from "../model/orderModel.js";
import Product from "../model/productModel.js";
import Category from "../model/categoryModel.js";

// ── GET ALL USERS ─────────────────────────────────────────────────────────────
// GET /api/admin/users
export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: "user" }).select(
      "firstName lastName email isVerified isBlocked isLocked loginAttempts createdAt"
    );

    res.status(200).json({
      total: users.length,
      users,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET SINGLE USER ───────────────────────────────────────────────────────────
// GET /api/admin/users/:id
export const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select(
      "-password -otp -resetOtp -emailChangeOtp -passwordChangeOtp"
    );

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot access admin details" });

    res.status(200).json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── BLOCK USER ────────────────────────────────────────────────────────────────
// PUT /api/admin/users/:id/block
export const blockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot block an admin" });

    if (user.isBlocked)
      return res.status(400).json({ message: "User is already blocked" });

    user.isBlocked = true;
    await user.save();

    res.status(200).json({ message: `User ${user.email} has been blocked successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── UNBLOCK USER ──────────────────────────────────────────────────────────────
// PUT /api/admin/users/:id/unblock
export const unblockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot unblock an admin" });

    if (!user.isBlocked)
      return res.status(400).json({ message: "User is not blocked" });

    user.isBlocked = false;
    await user.save();

    res.status(200).json({ message: `User ${user.email} has been unblocked successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── DELETE USER ───────────────────────────────────────────────────────────────
// DELETE /api/admin/users/:id
export const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);

    if (!user)
      return res.status(404).json({ message: "User not found" });

    if (user.role === "admin")
      return res.status(403).json({ message: "Cannot delete an admin" });

    await User.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: `User ${user.email} has been deleted successfully` });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};

// ── GET DASHBOARD STATS ───────────────────────────────────────────────────────
// GET /api/admin/stats
export const getStats = async (req, res) => {
  try {
    // ── Users ─────────────────────────────────────────────────
    const totalUsers    = await User.countDocuments({ role: "user" });
    const verifiedUsers = await User.countDocuments({ role: "user", isVerified: true });
    const blockedUsers  = await User.countDocuments({ role: "user", isBlocked: true });
    const lockedUsers   = await User.countDocuments({ role: "user", isLocked: true });

    // ── Orders ────────────────────────────────────────────────
    const totalOrders     = await Order.countDocuments();
    const placedOrders    = await Order.countDocuments({ orderStatus: "placed" });
    const confirmedOrders = await Order.countDocuments({ orderStatus: "confirmed" });
    const shippedOrders   = await Order.countDocuments({ orderStatus: "shipped" });
    const deliveredOrders = await Order.countDocuments({ orderStatus: "delivered" });
    const cancelledOrders = await Order.countDocuments({ orderStatus: "cancelled" });

    // ── Revenue ───────────────────────────────────────────────
    const revenueResult = await Order.aggregate([
      { $match: { paymentStatus: "paid" } },
      { $group: { _id: null, totalRevenue: { $sum: "$totalPrice" } } },
    ]);
    const totalRevenue = revenueResult[0]?.totalRevenue || 0;

    // ── Products ──────────────────────────────────────────────
    const totalProducts    = await Product.countDocuments();
    const activeProducts   = await Product.countDocuments({ isActive: true });
    const inactiveProducts = await Product.countDocuments({ isActive: false });
    const outOfStock       = await Product.countDocuments({ stock: 0 });

    // ── Categories ────────────────────────────────────────────
    const totalCategories    = await Category.countDocuments();
    const activeCategories   = await Category.countDocuments({ isActive: true });
    const inactiveCategories = await Category.countDocuments({ isActive: false });

    res.status(200).json({
      users: {
        total:      totalUsers,
        verified:   verifiedUsers,
        unverified: totalUsers - verifiedUsers,
        blocked:    blockedUsers,
        locked:     lockedUsers,
      },
      orders: {
        total:     totalOrders,
        placed:    placedOrders,
        confirmed: confirmedOrders,
        shipped:   shippedOrders,
        delivered: deliveredOrders,
        cancelled: cancelledOrders,
      },
      revenue: {
        total: totalRevenue,
      },
      products: {
        total:      totalProducts,
        active:     activeProducts,
        inactive:   inactiveProducts,
        outOfStock: outOfStock,
      },
      categories: {
        total:    totalCategories,
        active:   activeCategories,
        inactive: inactiveCategories,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};