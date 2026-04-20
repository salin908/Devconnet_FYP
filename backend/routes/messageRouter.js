import express from 'express';
import { sendMessage, getConversationHistory, getRecentConversations, markAsRead } from '../controllers/messageController.js';
import { verifyToken } from '../middleware/authMiddleware.js';

const router = express.Router();

// All message routes require authentication
router.use(verifyToken);

// Send a new message
router.post('/send', sendMessage);

// Get list of recent contacts / active conversations
router.get('/recent', getRecentConversations);

// Get exact message history with a specific user
router.get('/history/:userId', getConversationHistory);

// Mark all messages from a specific user as read
router.put('/read/:senderId', markAsRead);

export default router;
