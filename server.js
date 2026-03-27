import express from "express";
import dotenv from "dotenv";
import { createServer } from "http";
import { Server } from "socket.io";
import connectDB from "./src/db/connection.js";
import authRoutes from "./src/routes/authRoutes.js";
import profileRoutes from "./src/routes/profileRoutes.js";
import adminRoutes from "./src/routes/adminRoutes.js";
import orderRoutes from "./src/routes/orderRoutes.js";
import cartRoutes from "./src/routes/cartRoutes.js";
import shippingFormRoutes from "./src/routes/shippingFormRoutes.js";
import chatRoutes from "./src/routes/chatRoutes.js";
import { initSocket } from "./src/socket/chatSocket.js";
import seedAdmin from "./src/utils/seedAdmin.js";

dotenv.config();
const app = express();
const httpServer = createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

initSocket(io);

const PORT = process.env.PORT || 3000;

app.use(express.json());

connectDB().then(() => {
  seedAdmin();
});

app.use("/api/auth", authRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/shipping-forms", shippingFormRoutes);
app.use("/api/chat", chatRoutes);

app.get("/", (req, res) => res.send("Server + MongoDB ready 🚀"));

httpServer.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));