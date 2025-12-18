import express from 'express';
import { getUnreadNotificationCount, getRecentNotifications, markNotificationAsRead, USER_TYPES } from '../utils/notificationService.js';
import { getDb } from '../models/database.js';

const router = express.Router();

// Get unread notification count for lecturers
router.get('/notifications/unread', async (req, res) => {
  try {
    const lecturerId = req.query.lecturerId || req.user?.id;
    if (!lecturerId) {
      return res.status(400).json({ success: false, error: 'Lecturer ID required' });
    }
    
    console.log('📊 Fetching unread count for lecturer:', lecturerId);
    const count = await getUnreadNotificationCount(lecturerId, USER_TYPES.LECTURER);
    console.log('🔔 Unread count:', count);
    res.json({ success: true, unreadCount: count });
  } catch (error) {
    console.error('❌ Error getting unread count:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Get recent notifications for lecturers
router.get('/notifications/recent', async (req, res) => {
  try {
    const lecturerId = req.query.lecturerId || req.user?.id;
    if (!lecturerId) {
      return res.status(400).json({ success: false, error: 'Lecturer ID required' });
    }
    
    const limit = parseInt(req.query.limit) || 10;
    console.log('📬 Fetching recent notifications for lecturer:', lecturerId, 'limit:', limit);
    const notifications = await getRecentNotifications(lecturerId, USER_TYPES.LECTURER, limit);
    console.log('📬 Found notifications:', notifications.length);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('❌ Error getting notifications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Mark notification as read for lecturers
router.put('/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    await markNotificationAsRead(id, USER_TYPES.LECTURER);
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Mark all notifications as read for lecturers
router.put('/notifications/read-all', async (req, res) => {
  try {
    const lecturerId = req.query.lecturerId || req.user?.id;
    if (!lecturerId) {
      return res.status(400).json({ success: false, error: 'Lecturer ID required' });
    }
    
    console.log('📝 Marking all lecturer notifications as read...');
    
    const db = getDb();
    await db.query(
      'UPDATE notifications SET status = ?, is_read = 1 WHERE user_type = ? AND status IN (?, ?)',
      ['READ', USER_TYPES.LECTURER, 'PENDING', 'DELIVERED']
    );
    
    console.log('✅ All lecturer notifications marked as read');
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
