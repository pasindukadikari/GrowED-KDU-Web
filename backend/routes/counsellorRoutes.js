import express from 'express';
import counsellorController from '../controllers/counsellorController.js';
import { getUnreadNotificationCount, getRecentNotifications, markNotificationAsRead, getAppointmentNotifications } from '../utils/notificationService.js';
import { getDb } from '../models/database.js';

const router = express.Router();

// Get all counsellors
router.get('/', counsellorController.getAll);

// Get counsellor appointments
router.get('/:counsellorId/appointments', counsellorController.getAppointments);

// Get counsellor dashboard statistics
router.get('/stats/:counsellorId', counsellorController.getStats);

// Notification routes for counsellors
router.get('/notifications/unread', async (req, res) => {
  try {
    const counsellorId = req.query.counsellorId || req.user?.id;
    if (!counsellorId) {
      return res.status(400).json({ success: false, error: 'Counsellor ID required' });
    }
    
    console.log('📊 Fetching unread count for counsellor:', counsellorId);
    const count = await getUnreadNotificationCount(counsellorId, 'COUNSELOR');
    console.log('🔔 Unread count:', count);
    res.json({ success: true, unreadCount: count });
  } catch (error) {
    console.error('❌ Error getting unread count:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/notifications/recent', async (req, res) => {
  try {
    const counsellorId = req.query.counsellorId || req.user?.id;
    if (!counsellorId) {
      return res.status(400).json({ success: false, error: 'Counsellor ID required' });
    }
    
    const limit = parseInt(req.query.limit) || 10;
    console.log('📬 Fetching recent notifications for counsellor:', counsellorId, 'limit:', limit);
    const notifications = await getRecentNotifications(counsellorId, 'COUNSELOR', limit);
    console.log('📬 Found notifications:', notifications.length);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('❌ Error getting notifications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/notifications/appointments', async (req, res) => {
  try {
    const counsellorId = req.query.counsellorId || req.user?.id;
    if (!counsellorId) {
      return res.status(400).json({ success: false, error: 'Counsellor ID required' });
    }
    
    const limit = parseInt(req.query.limit) || 10;
    console.log('🗓️ Fetching appointment notifications for counsellor:', counsellorId, 'limit:', limit);
    const notifications = await getAppointmentNotifications(counsellorId, limit);
    console.log('🗓️ Found appointment notifications:', notifications.length);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('❌ Error getting appointment notifications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/notifications/:id/read', async (req, res) => {
  try {
    const { id } = req.params;
    await markNotificationAsRead(id, 'COUNSELOR');
    res.json({ success: true, message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.put('/notifications/read-all', async (req, res) => {
  try {
    const counsellorId = req.query.counsellorId || req.user?.id;
    if (!counsellorId) {
      return res.status(400).json({ success: false, error: 'Counsellor ID required' });
    }
    
    console.log('📝 Marking all counsellor notifications as read...');
    
    const db = getDb();
    await db.query(
      'UPDATE notifications SET status = ?, is_read = 1 WHERE user_type = ? AND target_user_id = ? AND status IN (?, ?)',
      ['READ', 'COUNSELOR', counsellorId, 'PENDING', 'DELIVERED']
    );
    
    console.log('✅ All counsellor notifications marked as read');
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;