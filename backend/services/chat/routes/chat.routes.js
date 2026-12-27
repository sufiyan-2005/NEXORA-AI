
import express from "express";

import {
  createConversation,
  getConversations,
  getMessages,
  saveMessage,
  updateConversation,
  deleteConversation,
  pinConversation
} from "../controllers/chat.controller.js";

const router = express.Router();

router.get("/create-conversation", createConversation);
router.get("/get-conversations", getConversations);
router.post("/update-conversation", updateConversation);
router.post("/save-message", saveMessage);
router.get("/get-messages/:conversationId", getMessages);

// Delete conversation
router.delete(
  "/delete-conversation/:conversationId",
  deleteConversation
);

// Pin / Unpin conversation
router.patch(
  "/conversations/:conversationId/pin",
  pinConversation
);

export default router;
