import jwt from "jsonwebtoken";
import User from "../model/userModel.js";
import BlacklistedToken from "../model/blacklistedTokenModel.js";

// ── Protect: Login check + Blacklist check ────────────────────────────────────
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer "))
      return res.status(401).json({ message: "Not authorized, no token provided" });

    const token = authHeader.split(" ")[1];

    // Blacklist check — logout hua token?
    const isBlacklisted = await BlacklistedToken.findOne({ token });
    if (isBlacklisted)
      return res.status(401).json({ message: "Session expired. Please log in again." });

    // Token verify karo
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id).select("-password");
    if (!user)
      return res.status(401).json({ message: "Not authorized, user not found" });

    req.user = user;
    req.token = token; // logout ke liye token attach karo
    next();
  } catch (err) {
    return res.status(401).json({ message: "Not authorized, invalid token" });
  }
};

// ── Admin Only: Role check ────────────────────────────────────────────────────
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ message: "Access denied. Admins only." });
  }
};

export { protect, adminOnly };