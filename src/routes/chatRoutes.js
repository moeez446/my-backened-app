import express from "express";
import {
  getOrCreateConversation,
  getMessages,
  getAllConversations,
} from "../controller/chatController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/conversation", protect, getOrCreateConversation);
router.get("/messages/:conversationId", protect, getMessages);
router.get("/conversations", protect, adminOnly, getAllConversations);

export default router;