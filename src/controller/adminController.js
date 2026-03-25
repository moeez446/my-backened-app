import User from "../model/user.js";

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
    const user = await User.findById(req.params.id).select("-password -otp -resetOtp -emailChangeOtp -passwordChangeOtp");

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
    const totalUsers    = await User.countDocuments({ role: "user" });
    const verifiedUsers = await User.countDocuments({ role: "user", isVerified: true });
    const blockedUsers  = await User.countDocuments({ role: "user", isBlocked: true });
    const lockedUsers   = await User.countDocuments({ role: "user", isLocked: true });

    res.status(200).json({
      totalUsers,
      verifiedUsers,
      unverifiedUsers: totalUsers - verifiedUsers,
      blockedUsers,
      lockedUsers,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Internal server error" });
  }
};