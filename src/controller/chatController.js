import { Message, Conversation } from "../model/chatModel.js";

export const getOrCreateConversation = async (req, res) => {
  try {
    let conversation = await Conversation.findOne({ customer: req.user._id });
    if (!conversation) {
      conversation = await Conversation.create({ customer: req.user._id });
    }
    res.status(200).json({ success: true, conversation });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getMessages = async (req, res) => {
  try {
    const { conversationId } = req.params;

    if (req.user.role === "user") {
      const conv = await Conversation.findById(conversationId);
      if (!conv || conv.customer.toString() !== req.user._id.toString()) {
        return res.status(403).json({ success: false, message: "Access denied" });
      }
      await Conversation.findByIdAndUpdate(conversationId, { unreadByCustomer: 0 });
    } else {
      await Conversation.findByIdAndUpdate(conversationId, { unreadByAdmin: 0 });
    }

    const messages = await Message.find({ conversationId })
      .sort({ createdAt: 1 })
      .populate("sender", "firstName lastName role");

    res.status(200).json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

export const getAllConversations = async (req, res) => {
  try {
    const conversations = await Conversation.find()
      .populate("customer", "firstName lastName email")
      .sort({ lastMessageAt: -1 });
    res.status(200).json({ success: true, conversations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};