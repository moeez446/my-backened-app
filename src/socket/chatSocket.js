import { Message, Conversation } from "../model/chatModel.js";
import jwt from "jsonwebtoken";
import BlacklistedToken from "../model/blacklistedTokenModel.js";

const onlineUsers = new Map();

export const initSocket = (io) => {

  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return next(new Error("No token provided"));

      const isBlacklisted = await BlacklistedToken.findOne({ token });
      if (isBlacklisted) return next(new Error("Session expired"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // ✅ Lazy import — upar se nahi, yahan se lo
      const { default: User } = await import("../model/userModel.js");

      const user = await User.findById(decoded.id).select("-password");
      if (!user) return next(new Error("User not found"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Invalid token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
    const userRole = socket.user.role;

    console.log(`✅ Connected: ${socket.user.firstName} (${userRole})`);
    onlineUsers.set(userId, socket.id);

    socket.on("send_message", async (data) => {
  const conversationId = data?.conversationId;
  const message = data?.message;
      console.log("📩 send_message received:", conversationId, message);
      socket.join(conversationId);
      console.log(`📌 ${socket.user.firstName} joined room: ${conversationId}`);
    });

    socket.on("send_message", async ({ conversationId, message }) => {
      try {
        if (!conversationId || !message?.trim()) return;

        if (userRole === "user") {
          const conv = await Conversation.findById(conversationId);
          if (!conv || conv.customer.toString() !== userId) {
            socket.emit("error", { message: "Access denied" });
            return;
          }
        }

        const newMessage = await Message.create({
          conversationId,
          sender: socket.user._id,
          senderRole: userRole,
          message: message.trim(),
        });

        const updateData = {
          lastMessage: message.trim(),
          lastMessageAt: new Date(),
        };

        if (userRole === "user") {
          updateData.$inc = { unreadByAdmin: 1 };
        } else {
          updateData.$inc = { unreadByCustomer: 1 };
        }

        await Conversation.findByIdAndUpdate(conversationId, updateData);

        const populated = await newMessage.populate("sender", "firstName lastName role");
        io.to(conversationId).emit("receive_message", populated);

      } catch (err) {
        console.error("send_message error:", err.message);
        socket.emit("error", { message: "Message send failed" });
      }
    });

    socket.on("typing", ({ conversationId }) => {
      socket.to(conversationId).emit("user_typing", {
        userId,
        name: socket.user.firstName,
        role: userRole,
      });
    });

    socket.on("stop_typing", ({ conversationId }) => {
      socket.to(conversationId).emit("user_stop_typing", { userId });
    });

    socket.on("disconnect", () => {
      onlineUsers.delete(userId);
      console.log(`❌ Disconnected: ${socket.user.firstName}`);
    });
  });
};