import express from "express";
import dotenv from "dotenv";
import connectDB from "./src/db/connection.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import orderRoutes from "./src/routes/orderRoutes.js";
import cartRoutes from "./src/routes/cartRoutes.js";                    // ✅ Added
import shippingFormRoutes from "./src/routes/shippingFormRoutes.js";
import seedAdmin from "./src/utils/seedAdmin.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());

// Connect DB then seed admin
connectDB().then(() => {
  seedAdmin();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);                                        // ✅ Added
app.use("/api/shipping-forms", shippingFormRoutes);

// Test route
app.get("/", (req, res) => res.send("Server + MongoDB ready 🚀"));

app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));