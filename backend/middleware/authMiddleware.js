import { getDb } from '../models/database.js';

const authMiddleware = async (req, res, next) => {
  try {
    // Get token from header
    const authHeader = req.headers.authorization;
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Simple token validation (token format: token_userId_timestamp)
    if (!token.startsWith('token_')) {
      return res.status(401).json({ error: 'Invalid token format' });
    }

    const tokenParts = token.split('_');
    if (tokenParts.length < 3) {
      return res.status(401).json({ error: 'Invalid token format' });
    }

    const userId = tokenParts[1];
    
    // Verify user exists in database
    const db = getDb();
    
    // First check admin_users table (for counselors/admins)
    const [adminUsers] = await db.execute('SELECT id, email, role FROM admin_users WHERE id = ? AND is_active = 1', [userId]);
    
    if (adminUsers.length > 0) {
      const user = adminUsers[0];
      if (user.role !== 'SUPER_ADMIN' && user.role !== 'COUNSELOR_ADMIN' && user.role !== 'ACADEMIC_ADMIN' && user.role !== 'SUPPORT_ADMIN' && user.role !== 'COUNSELLOR') {
        return res.status(403).json({ error: 'Access denied. Admin or Counsellor role required.' });
      }
      
      req.user = user;
      next();
      return;
    }
    
    // Check counselors table (for counselors)
    const [counselors] = await db.execute('SELECT id, email FROM counselors WHERE id = ? AND is_available = 1', [userId]);
    
    if (counselors.length > 0) {
      const user = counselors[0];
      // Counselors are allowed to upload resources
      req.user = { ...user, role: 'COUNSELLOR' };
      next();
      return;
    }
    
    // Check lecturers table (for lecturers)
    const [lecturers] = await db.execute('SELECT id, email FROM lecturers WHERE id = ? AND is_active = 1', [userId]);
    
    if (lecturers.length > 0) {
      const user = lecturers[0];
      // Lecturers are allowed to manage study materials
      req.user = { ...user, role: 'LECTURER' };
      next();
      return;
    }
    
    // Check users table (students) - students shouldn't access resource upload
    const [users] = await db.execute('SELECT id, email FROM users WHERE id = ?', [userId]);
    if (users.length > 0) {
      return res.status(403).json({ error: 'Access denied. Admin or Counsellor role required.' });
    }
    
    return res.status(401).json({ error: 'User not found' });
  } catch (error) {
    console.error('Auth middleware error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

export { authMiddleware };
