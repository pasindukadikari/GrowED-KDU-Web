import express from 'express';
import multer from 'multer';
import adminController from '../controllers/adminController.js';
import attendanceController from '../controllers/attendanceController.js';
import { getUnreadNotificationCount, getRecentNotifications, markNotificationAsRead, getAttendanceNotifications } from '../utils/notificationService.js';
import { getDb } from '../models/database.js';

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  dest: '/tmp',
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    const allowedMimes = ['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/octet-stream'];
    const allowedExt = ['.csv', '.xlsx', '.xls'];
    const fileName = file.originalname.toLowerCase();
    const ext = fileName.substring(fileName.lastIndexOf('.'));
    
    // Check extension
    if (!allowedExt.includes(ext)) {
      return cb(new Error(`Invalid file type. Allowed: CSV, XLSX, XLS. Got: ${ext || 'no extension'}`));
    }
    
    cb(null, true);
  }
});

// Error handler for multer
const handleMulterErrors = (err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'File too large. Maximum size: 50MB' });
    }
    return res.status(400).json({ error: err.message });
  } else if (err) {
    return res.status(400).json({ error: err.message });
  }
  next();
};

// Get dashboard statistics
router.get('/stats', adminController.getStats);

// Attendance routes
router.post('/attendance/import', upload.single('file'), attendanceController.importAttendance);
router.post('/attendance/preview', upload.single('file'), attendanceController.previewAttendance);
router.post('/attendance/add', attendanceController.addAttendanceRecord);
router.get('/attendance/stats', attendanceController.getAttendanceStats);

// Notification routes
router.get('/notifications/unread', async (req, res) => {
  try {
    const adminUserId = req.user?.id || 1; // Any admin ID works since all admins see all notifications
    console.log('📊 Fetching unread count for user:', adminUserId);
    const count = await getUnreadNotificationCount(adminUserId, 'ADMIN');
    console.log('🔔 Unread count:', count);
    res.json({ success: true, unreadCount: count });
  } catch (error) {
    console.error('❌ Error getting unread count:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/notifications/recent', async (req, res) => {
  try {
    const adminUserId = req.user?.id || 1; // Any admin ID works since all admins see all notifications
    const limit = parseInt(req.query.limit) || 10;
    console.log('📬 Fetching recent notifications for user:', adminUserId, 'limit:', limit);
    const notifications = await getRecentNotifications(adminUserId, 'ADMIN', limit);
    console.log('📬 Found notifications:', notifications.length);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('❌ [BACKEND] Error getting notifications:', error);
    console.error('❌ [BACKEND] Error stack:', error.stack);
    const errorResponse = { success: false, error: error.message };
    console.log(`📤 [BACKEND] Sending error response:`, errorResponse);
    res.status(500).json(errorResponse);
  }
});

router.put('/notifications/:id/read', async (req, res) => {
  console.log(`🌐 [BACKEND] PUT /notifications/${req.params.id}/read - Request received`);
  console.log(`🔍 [BACKEND] Request headers:`, req.headers);
  console.log(`🔍 [BACKEND] Request params:`, req.params);
  try {
    const { id } = req.params;
    console.log(`📝 [BACKEND] Admin marking notification ${id} as read...`);
    const result = await markNotificationAsRead(id, 'ADMIN');
    console.log(`✅ [BACKEND] Mark as read result:`, result);
    const responseData = { 
      success: true, 
      message: 'Notification marked as read',
      affectedRows: result.affectedRows,
      notificationId: id
    };
    console.log(`📤 [BACKEND] Sending response:`, responseData);
    res.json(responseData);
  } catch (error) {
    console.error('❌ [BACKEND] Error in /notifications/:id/read:', error);
    console.error('❌ [BACKEND] Error stack:', error.stack);
    const errorResponse = { 
      success: false, 
      error: error.message,
      notificationId: req.params.id
    };
    console.log(`📤 [BACKEND] Sending error response:`, errorResponse);
    res.status(500).json(errorResponse);
  }
});

router.put('/notifications/read-all', async (req, res) => {
  console.log(`🌐 [BACKEND] PUT /notifications/read-all - Request received`);
  console.log(`🔍 [BACKEND] Request headers:`, req.headers);
  try {
    const adminUserId = req.user?.id || 1;
    console.log('📝 Marking all admin notifications as read...');
    
    const db = getDb();
    await db.query(
      'UPDATE notifications SET is_read = 1 WHERE user_type = ? AND is_read = 0',
      ['ADMIN']
    );
    
    console.log('✅ All admin notifications marked as read');
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error marking all notifications as read:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

router.get('/notifications/attendance', async (req, res) => {
  try {
    const adminUserId = req.user?.id || 1; // Any admin ID works since all admins see all notifications
    const limit = parseInt(req.query.limit) || 10;
    console.log('📊 Fetching attendance notifications for user:', adminUserId, 'limit:', limit);
    const notifications = await getAttendanceNotifications(adminUserId, 'ADMIN', limit);
    console.log('📊 Found attendance notifications:', notifications.length);
    res.json({ success: true, notifications });
  } catch (error) {
    console.error('❌ Error getting attendance notifications:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;