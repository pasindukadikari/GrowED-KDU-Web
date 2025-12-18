import express from 'express';
import chatController from '../controllers/chatController.js';

const router = express.Router();

// Admin chat routes
router.get('/chats', chatController.getChats);
router.get('/chats/:chatId', chatController.getChat);
router.get('/chats/:chatId/messages', chatController.getMessages);
router.post('/chats/:chatId/messages', chatController.sendMessage);
router.put('/chats/:chatId/status', chatController.updateChatStatus);
router.get('/unread-count', chatController.getUnreadCount);

// Student chat endpoints (for Flutter app)
router.get('/student/chat', chatController.getStudentChat);
router.post('/student/message', chatController.sendStudentMessage);

export default router;
