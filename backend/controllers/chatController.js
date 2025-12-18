import Chat from '../models/Chat.js';
import User from '../models/User.js';

class ChatController {
  // Get all chats for admin
  static async getChats(req, res) {
    try {
      const chats = await Chat.getAllChats();
      res.json({ success: true, data: chats });
    } catch (error) {
      console.error('Error in getChats:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Get specific chat details
  static async getChat(req, res) {
    try {
      const { chatId } = req.params;
      const chat = await Chat.getChatById(chatId);
      
      if (!chat) {
        return res.status(404).json({ success: false, message: 'Chat not found' });
      }
      
      res.json({ success: true, data: chat });
    } catch (error) {
      console.error('Error in getChat:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Get messages for a specific chat
  static async getMessages(req, res) {
    try {
      const { chatId } = req.params;
      const messages = await Chat.getChatMessages(chatId);
      
      // Mark user messages as read when admin views them
      await Chat.markMessagesAsRead(chatId, 'USER');
      
      res.json({ success: true, data: messages });
    } catch (error) {
      console.error('Error in getMessages:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Send a message as admin
  static async sendMessage(req, res) {
    try {
      const { chatId } = req.params;
      const { message } = req.body;
      const userId = req.user?.id || 1; // Default to admin user 1 for testing
      
      if (!message || !message.trim()) {
        return res.status(400).json({ success: false, message: 'Message is required' });
      }

      const messageId = await Chat.sendMessage(
        chatId, 
        'ADMIN', 
        userId, 
        message.trim(),
        'TEXT'
      );
      
      // Get the created message
      const messages = await Chat.getChatMessages(chatId);
      const newMessage = messages.find(msg => msg.id === messageId);
      
      res.json({ 
        success: true, 
        data: newMessage,
        message: 'Message sent successfully'
      });
    } catch (error) {
      console.error('Error in sendMessage:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Get or create chat for student
  static async getStudentChat(req, res) {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User not authenticated' });
      }

      // Find existing active chat
      let chat = await Chat.findChatByUser(userId);
      
      // If no chat exists, create one
      if (!chat) {
        const user = await User.findById(userId);
        const displayName = user ? `${user.first_name} ${user.last_name}` : 'Student';
        const chatId = await Chat.createChat(userId, displayName);
        chat = await Chat.getChatById(chatId);
      }
      
      res.json({ success: true, data: chat });
    } catch (error) {
      console.error('Error in getStudentChat:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Send message as student
  static async sendStudentMessage(req, res) {
    try {
      const userId = req.user?.id;
      const { message } = req.body;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User not authenticated' });
      }

      if (!message || !message.trim()) {
        return res.status(400).json({ success: false, message: 'Message is required' });
      }

      // Find or create chat
      let chat = await Chat.findChatByUser(userId);
      if (!chat) {
        const user = await User.findById(userId);
        const displayName = user ? `${user.first_name} ${user.last_name}` : 'Student';
        const sessionId = await Chat.createChat(userId, displayName);
        chat = { id: sessionId };
      }

      const messageId = await Chat.sendMessage(
        chat.id, 
        'USER', 
        userId, 
        message.trim(),
        'TEXT'
      );
      
      // Get the created message
      const messages = await Chat.getChatMessages(chat.id);
      const newMessage = messages.find(msg => msg.id === messageId);
      
      res.json({ 
        success: true, 
        data: newMessage,
        message: 'Message sent successfully'
      });
    } catch (error) {
      console.error('Error in sendStudentMessage:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Update chat status (archive/close)
  static async updateChatStatus(req, res) {
    try {
      const { chatId } = req.params;
      const { status } = req.body;
      
      if (!['ACTIVE', 'ARCHIVED', 'CLOSED'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Invalid status' });
      }

      await Chat.updateChatStatus(chatId, status);
      
      res.json({ 
        success: true, 
        message: `Chat ${status} successfully` 
      });
    } catch (error) {
      console.error('Error in updateChatStatus:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Get messages for student
  static async getStudentMessages(req, res) {
    try {
      const userId = req.user?.id;
      
      if (!userId) {
        return res.status(401).json({ success: false, message: 'User not authenticated' });
      }

      // Find or create chat for this user
      let chat = await Chat.findChatByUser(userId);
      if (!chat) {
        // If no chat exists, return empty messages
        return res.json({ success: true, data: [] });
      }

      // Get messages for the chat
      const messages = await Chat.getChatMessages(chat.id);
      
      res.json({ success: true, data: messages });
    } catch (error) {
      console.error('Error getting student messages:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }

  // Get unread message count for admin
  static async getUnreadCount(req, res) {
    try {
      const unreadCount = await Chat.getUnreadCount();
      
      res.json({ 
        success: true, 
        data: { unreadCount } 
      });
    } catch (error) {
      console.error('Error in getUnreadCount:', error);
      res.status(500).json({ success: false, message: error.message });
    }
  }
}

export default ChatController;
