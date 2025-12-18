import { getDb } from './database.js';

class Chat {
  // Helper function to get consistent UTC timestamp with microseconds (to match Spring Boot)
  static getUTCTimestamp() {
    const now = new Date();
    // Get UTC time and format with microseconds to match Spring Boot's datetime(6) format
    const utcTime = new Date(now.getTime() + now.getTimezoneOffset() * 60000);
    const year = utcTime.getUTCFullYear();
    const month = String(utcTime.getUTCMonth() + 1).padStart(2, '0');
    const day = String(utcTime.getUTCDate()).padStart(2, '0');
    const hours = String(utcTime.getUTCHours()).padStart(2, '0');
    const minutes = String(utcTime.getUTCMinutes()).padStart(2, '0');
    const seconds = String(utcTime.getUTCSeconds()).padStart(2, '0');
    const microseconds = String(utcTime.getUTCMilliseconds() * 1000).padStart(6, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.${microseconds}`;
  }

  // Helper function to convert UTC timestamp to Sri Lankan time
  static convertUtcToLk(utcDateTime) {
    if (!utcDateTime) return null;
    
    // Parse the UTC datetime (could be string or Date)
    const utcDate = typeof utcDateTime === 'string' ? new Date(utcDateTime + 'Z') : utcDateTime;
    
    // Convert to Sri Lankan time (UTC+5:30)
    const lkTime = new Date(utcDate.getTime() + (5.5 * 60 * 60 * 1000));
    
    return lkTime;
  }

  // Helper function to format datetime for display
  static formatDateTime(date) {
    if (!date) return null;
    
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  }
  static async getAllChats() {
    try {
      const db = getDb();
      const [chats] = await db.query(`
        SELECT 
          cs.id,
          cs.user_id,
          cs.session_title,
          cs.status,
          cs.created_at,
          cs.updated_at,
          cs.last_message_at,
          cs.display_name,
          cs.user_email,
          u.student_id,
          CONCAT(u.first_name, ' ', u.last_name) as student_name,
          u.email,
          u.faculty,
          (SELECT cm.message_content 
           FROM chat_messages cm 
           WHERE cm.session_id = cs.id 
           ORDER BY cm.created_at DESC 
           LIMIT 1) as last_message,
          (SELECT COUNT(*) 
           FROM chat_messages cm 
           WHERE cm.session_id = cs.id 
           AND cm.sender_type = 'USER' 
           AND cm.is_read = 0) as unread_count,
          (SELECT COUNT(*) FROM chat_messages cm WHERE cm.session_id = cs.id) as total_messages
        FROM chat_sessions cs
        LEFT JOIN users u ON cs.user_id = u.id
        WHERE cs.status != 'CLOSED'
        ORDER BY cs.last_message_at DESC
      `);
      
      // Convert UTC timestamps to Sri Lankan time
      return chats.map(chat => {
        const createdAtLk = Chat.convertUtcToLk(chat.created_at);
        const updatedAtLk = Chat.convertUtcToLk(chat.updated_at);
        const lastMessageAtLk = Chat.convertUtcToLk(chat.last_message_at);
        
        return {
          ...chat,
          created_at: Chat.formatDateTime(createdAtLk),
          updated_at: Chat.formatDateTime(updatedAtLk),
          last_message_at: Chat.formatDateTime(lastMessageAtLk),
          created_at_lk: Chat.formatDateTime(createdAtLk),
          updated_at_lk: Chat.formatDateTime(updatedAtLk),
          last_message_at_lk: Chat.formatDateTime(lastMessageAtLk)
        };
      });
    } catch (err) {
      console.error('Error fetching chats:', err);
      throw new Error('Failed to fetch chats');
    }
  }

  static async getChatById(chatId) {
    try {
      const db = getDb();
      const [chats] = await db.query(`
        SELECT 
          cs.id,
          cs.user_id,
          cs.session_title,
          cs.status,
          cs.created_at,
          cs.updated_at,
          cs.last_message_at,
          cs.display_name,
          cs.user_email,
          u.student_id,
          CONCAT(u.first_name, ' ', u.last_name) as student_name,
          u.email,
          u.faculty
        FROM chat_sessions cs
        LEFT JOIN users u ON cs.user_id = u.id
        WHERE cs.id = ?
      `, [chatId]);
      
      return chats[0] || null;
    } catch (err) {
      console.error('Error fetching chat:', err);
      throw new Error('Failed to fetch chat');
    }
  }

  static async getChatMessages(chatId) {
    try {
      const db = getDb();
      const [messages] = await db.query(`
        SELECT 
          id,
          sender_type,
          sender_id,
          message_type,
          message_content,
          file_url,
          is_read,
          created_at,
          sent_at,
          COALESCE(sent_at, created_at) as message_time
        FROM chat_messages 
        WHERE session_id = ?
        ORDER BY COALESCE(sent_at, created_at) ASC
      `, [chatId]);
      
      // Convert UTC timestamps to Sri Lankan time
      return messages.map(message => {
        const messageTimeLk = Chat.convertUtcToLk(message.message_time);
        const createdAtLk = Chat.convertUtcToLk(message.created_at);
        const sentAtLk = Chat.convertUtcToLk(message.sent_at);
        
        return {
          ...message,
          message_time: Chat.formatDateTime(messageTimeLk),
          created_at: Chat.formatDateTime(createdAtLk),
          sent_at: Chat.formatDateTime(sentAtLk),
          message_time_lk: Chat.formatDateTime(messageTimeLk),
          created_at_lk: Chat.formatDateTime(createdAtLk),
          sent_at_lk: Chat.formatDateTime(sentAtLk)
        };
      });
    } catch (err) {
      console.error('Error fetching messages:', err);
      throw new Error('Failed to fetch messages');
    }
  }

  static async createChat(userId, displayName = null) {
    try {
      const db = getDb();
      const sessionId = 'chat_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
      
      const [result] = await db.query(`
        INSERT INTO chat_sessions (user_id, session_title, status, session_id, display_name, user_email) 
        VALUES (?, 'New Chat', 'ACTIVE', ?, ?, (SELECT email FROM users WHERE id = ?))
      `, [userId, sessionId, displayName, userId]);
      
      return result.insertId;
    } catch (err) {
      console.error('Error creating chat:', err);
      throw new Error('Failed to create chat');
    }
  }

  static async findChatByUser(userId) {
    try {
      const db = getDb();
      const [chats] = await db.query(`
        SELECT * FROM chat_sessions 
        WHERE user_id = ? AND status = 'ACTIVE'
        ORDER BY last_message_at DESC, created_at DESC
        LIMIT 1
      `, [userId]);
      
      return chats[0] || null;
    } catch (err) {
      console.error('Error finding chat:', err);
      throw new Error('Failed to find chat');
    }
  }

  static async sendMessage(sessionId, senderType, senderId, messageContent, messageType = 'TEXT') {
    try {
      const db = getDb();
      // Use UTC timestamp to match Java backend and ensure consistency
      const sentAt = Chat.getUTCTimestamp();
      
      const [result] = await db.query(`
        INSERT INTO chat_messages (session_id, sender_type, sender_id, message_type, message_content, sent_at) 
        VALUES (?, ?, ?, ?, ?, ?)
      `, [sessionId, senderType, senderId, messageType, messageContent, sentAt]);
      
      // Update session timestamp
      await db.query(`
        UPDATE chat_sessions 
        SET last_message_at = CURRENT_TIMESTAMP,
            updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [sessionId]);
      
      return result.insertId;
    } catch (err) {
      console.error('Error sending message:', err);
      throw new Error('Failed to send message');
    }
  }

  static async markMessagesAsRead(sessionId, senderType) {
    try {
      const db = getDb();
      await db.query(`
        UPDATE chat_messages 
        SET is_read = 1 
        WHERE session_id = ? AND sender_type = ? AND is_read = 0
      `, [sessionId, senderType]);
      
      return true;
    } catch (err) {
      console.error('Error marking messages as read:', err);
      throw new Error('Failed to mark messages as read');
    }
  }

  static async updateChatStatus(sessionId, status) {
    try {
      const db = getDb();
      await db.query(`
        UPDATE chat_sessions 
        SET status = ? 
        WHERE id = ?
      `, [status, sessionId]);
      
      return true;
    } catch (err) {
      console.error('Error updating chat status:', err);
      throw new Error('Failed to update chat status');
    }
  }

  static async getUnreadCount() {
    try {
      const db = getDb();
      const [result] = await db.query(`
        SELECT COUNT(*) as unread_count
        FROM chat_messages cm
        JOIN chat_sessions cs ON cm.session_id = cs.id
        WHERE cm.sender_type = 'USER' 
        AND cm.is_read = 0
        AND cs.status = 'ACTIVE'
      `);
      
      return result[0].unread_count;
    } catch (err) {
      console.error('Error getting unread count:', err);
      throw new Error('Failed to get unread count');
    }
  }
}

export default Chat;
