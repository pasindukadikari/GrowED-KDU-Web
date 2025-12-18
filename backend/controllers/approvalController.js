import { getDb } from '../models/database.js';

export default class ApprovalController {
  // Get all pending approvals
  static async getPendingApprovals(req, res) {
    console.log(' [APPROVAL] Fetching pending approvals...');
    try {
      const db = getDb();
      const query = `
        SELECT 
          ar.id as request_id,
          ar.request_type,
          ar.status,
          ar.request_data as user_data,
          ar.created_at as requested_at,
          ar.requested_by,
          requested_by.username as requested_by_username,
          requested_by.email as requested_by_email
        FROM approval_requests ar
        LEFT JOIN admin_users requested_by ON ar.requested_by = requested_by.id
        WHERE ar.status = 'PENDING'
        ORDER BY ar.created_at DESC
      `;
      console.log(' [APPROVAL] Executing query:', query);
      const [approvals] = await db.execute(query);
      console.log(' [APPROVAL] Pending approvals fetched:', approvals.length);
      
      res.json({
        success: true,
        data: approvals,
        count: approvals.length
      });
    } catch (error) {
      console.error(' [APPROVAL] Error fetching pending approvals:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch pending approvals'
      });
    }
  }

  // Get approval statistics
  static async getApprovalStats(req, res) {
    console.log('📊 [APPROVAL] Fetching approval statistics...');
    try {
      const db = getDb();
      const query = `
        SELECT 
          'LECTURER' as user_type,
          COUNT(*) as total_users,
          SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved_count,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_count,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected_count
        FROM approval_requests 
        WHERE request_type = 'LECTURER'
        UNION ALL
        SELECT 
          'COUNSELOR' as user_type,
          COUNT(*) as total_users,
          SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved_count,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_count,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected_count
        FROM approval_requests 
        WHERE request_type = 'COUNSELOR'
        UNION ALL
        SELECT 
          'ADMIN' as user_type,
          COUNT(*) as total_users,
          SUM(CASE WHEN status = 'APPROVED' THEN 1 ELSE 0 END) as approved_count,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_count,
          SUM(CASE WHEN status = 'REJECTED' THEN 1 ELSE 0 END) as rejected_count
        FROM approval_requests 
        WHERE request_type = 'ADMIN'
      `;
      console.log('📊 [APPROVAL] Executing stats query:', query);
      const [stats] = await db.execute(query);
      console.log('✅ [APPROVAL] Stats fetched:', stats.length, 'rows');
      
      res.json({
        success: true,
        data: stats
      });
    } catch (error) {
      console.error('❌ [APPROVAL] Error fetching approval stats:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch approval statistics'
      });
    }
  }

  // Get all approval requests with filters
  static async getAllApprovals(req, res) {
    console.log('📋 [APPROVAL] Fetching all approvals with filters:', req.query);
    try {
      const db = getDb();
      const { status, type, page = 1, limit = 10 } = req.query;
      
      const conditions = [];
      const params = [];
      
      // Only add conditions if the parameter is not undefined, null, or empty string
      if (status !== undefined && status !== null && status !== '') {
        conditions.push('ar.status = ?');
        params.push(status);
      }
      
      if (type !== undefined && type !== null && type !== '') {
        conditions.push('ar.request_type = ?');
        params.push(type);
      }
      
      const limitInt = parseInt(limit);
      const offset = (parseInt(page) - 1) * limitInt;
      
      const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : 'WHERE 1=1';
      
      console.log('📊 [APPROVAL] Query params:', { status, type, page: parseInt(page), limit: limitInt, offset });
      console.log('📊 [APPROVAL] WHERE clause:', whereClause);
      console.log('📊 [APPROVAL] Conditions:', conditions);
      console.log('📊 [APPROVAL] Params before pagination:', params);
      
      // Use string interpolation for LIMIT and OFFSET to avoid MySQL parameter binding issues
      const query = `
        SELECT 
          ar.id as request_id,
          ar.request_type,
          ar.status,
          ar.request_data as user_data,
          ar.created_at as requested_at,
          ar.requested_by,
          requested_by.username as requested_by_username,
          requested_by.email as requested_by_email
        FROM approval_requests ar
        LEFT JOIN admin_users requested_by ON ar.requested_by = requested_by.id
        ${whereClause}
        ORDER BY ar.created_at DESC
        LIMIT ${limitInt} OFFSET ${offset}
      `.trim().replace(/\n\s*\n/g, '\n');
      
      console.log('📊 [APPROVAL] Final SQL query:', query);
      console.log('📊 [APPROVAL] Executing query with params:', params);
      const [approvals] = await db.execute(query, params);
      
      // Get total count
      const countQuery = `
        SELECT COUNT(*) as total
        FROM approval_requests ar
        ${whereClause}
      `.trim().replace(/\n\s*\n/g, '\n');
      console.log('📊 [APPROVAL] Executing count query with params:', params);
      const [countResult] = await db.execute(countQuery, params);
      
      console.log('✅ [APPROVAL] Approvals fetched:', approvals.length, 'Total:', countResult[0].total);
      console.log('🔍 [APPROVAL] Sample approval data:', JSON.stringify(approvals[0], null, 2));
      console.log('🔍 [APPROVAL] All approval fields:', Object.keys(approvals[0] || {}));
      
      res.json({
        success: true,
        data: approvals,
        pagination: {
          page: parseInt(page),
          limit: limitInt,
          total: countResult[0].total,
          totalPages: Math.ceil(countResult[0].total / limitInt)
        }
      });
    } catch (error) {
      console.error('❌ [APPROVAL] Error fetching approvals:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch approvals'
      });
    }
  }

  // Create approval request for new user
  static async createApprovalRequest(req, res) {
    try {
      const db = getDb();
      const { request_type, user_id, request_data } = req.body;
      const requested_by = req.user.id; // Admin who is creating the request
      
      // Validate request type
      const validTypes = ['LECTURER', 'COUNSELOR', 'ADMIN'];
      if (!validTypes.includes(request_type)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid request type'
        });
      }
      
      // Check if user exists
      let userTable, userField;
      switch (request_type) {
        case 'LECTURER':
          userTable = 'lecturers';
          userField = 'name';
          break;
        case 'COUNSELOR':
          userTable = 'counselors';
          userField = 'CONCAT(first_name, " ", last_name)';
          break;
        case 'ADMIN':
          userTable = 'admin_users';
          userField = 'full_name';
          break;
      }
      
      const [userCheck] = await db.execute(
        `SELECT id FROM ${userTable} WHERE id = ?`,
        [user_id]
      );
      
      if (userCheck.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      
      // Create approval request
      const [result] = await db.execute(
        `INSERT INTO approval_requests (request_type, user_id, requested_by, request_data) 
         VALUES (?, ?, ?, ?)`,
        [request_type, user_id, requested_by, JSON.stringify(request_data)]
      );
      
      // Log activity
      await db.execute(
        `INSERT INTO approval_activity_log (approval_request_id, action, performed_by, notes) 
         VALUES (?, 'CREATED', ?, ?)`,
        [result.insertId, requested_by, `Created ${request_type} approval request`]
      );
      
      res.json({
        success: true,
        message: 'Approval request created successfully',
        request_id: result.insertId
      });
    } catch (error) {
      console.error('Error creating approval request:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to create approval request'
      });
    }
  }

  // Approve or reject request
  static async processApproval(req, res) {
    try {
      const db = getDb();
      const { id } = req.params;
      const { action, rejection_reason } = req.body; // action: 'approve' or 'reject'
      const approved_by = req.user.id;
      
      if (!['approve', 'reject'].includes(action)) {
        return res.status(400).json({
          success: false,
          error: 'Invalid action'
        });
      }
      
      // Get request details
      const [requests] = await db.execute(
        'SELECT * FROM approval_requests WHERE id = ?',
        [id]
      );
      
      if (requests.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'Approval request not found'
        });
      }
      
      const request = requests[0];
      const newStatus = action === 'approve' ? 'APPROVED' : 'REJECTED';
      
      // Update request status
      await db.execute(
        `UPDATE approval_requests 
         SET status = ?, approved_by = ?, approved_at = NOW(), rejection_reason = ?
         WHERE request_id = ?`,
        [newStatus, approved_by, rejection_reason || null, id]
      );
      
      // Update user table if approved
      if (action === 'approve') {
        let updateQuery;
        switch (request.request_type) {
          case 'LECTURER':
            updateQuery = `
              UPDATE lecturers 
              SET is_approved = 1, approved_by = ?, approved_at = NOW(), approval_request_id = ?
              WHERE id = ?
            `;
            break;
          case 'COUNSELOR':
            updateQuery = `
              UPDATE counselors 
              SET is_approved = 1, approved_by = ?, approved_at = NOW(), approval_request_id = ?
              WHERE id = ?
            `;
            break;
          case 'ADMIN':
            updateQuery = `
              UPDATE admin_users 
              SET is_active = 1
              WHERE id = ?
            `;
            break;
        }
        
        if (request.request_type === 'ADMIN') {
          await db.execute(updateQuery, [request.user_id]);
        } else {
          await db.execute(updateQuery, [approved_by, id, request.user_id]);
        }
      }
      
      // Log activity
      await db.execute(
        `INSERT INTO approval_activity_log (approval_request_id, action, performed_by, previous_status, new_status, notes) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [id, action.toUpperCase(), approved_by, request.status, newStatus, rejection_reason || null]
      );
      
      res.json({
        success: true,
        message: `Request ${action}d successfully`,
        status: newStatus
      });
    } catch (error) {
      console.error('Error processing approval:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process approval'
      });
    }
  }

  // Get approval history
  static async getApprovalHistory(req, res) {
    try {
      const db = getDb();
      const { id } = req.params;
      
      const [history] = await db.execute(`
        SELECT 
          aal.*,
          performer.username as performer_username,
          performer.email as performer_email
        FROM approval_activity_log aal
        LEFT JOIN admin_users performer ON aal.performed_by = performer.id
        WHERE aal.approval_request_id = ?
        ORDER BY aal.created_at ASC
      `, [id]);
      
      res.json({
        success: true,
        data: history
      });
    } catch (error) {
      console.error('Error fetching approval history:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch approval history'
      });
    }
  }

  // Get user approval status
  static async getUserApprovalStatus(req, res) {
    try {
      const db = getDb();
      const { type, userId } = req.params;
      
      let query, params;
      switch (type) {
        case 'lecturer':
          query = `
            SELECT l.*, ar.status as approval_status, ar.created_at as request_date
            FROM lecturers l
            LEFT JOIN approval_requests ar ON l.approval_request_id = ar.id
            WHERE l.id = ?
          `;
          break;
        case 'counselor':
          query = `
            SELECT c.*, ar.status as approval_status, ar.created_at as request_date
            FROM counselors c
            LEFT JOIN approval_requests ar ON c.approval_request_id = ar.id
            WHERE c.id = ?
          `;
          break;
        case 'admin':
          query = `
            SELECT au.*, ar.status as approval_status, ar.created_at as request_date
            FROM admin_users au
            LEFT JOIN approval_requests ar ON ar.user_id = au.id AND ar.request_type = 'ADMIN'
            WHERE au.id = ?
          `;
          break;
        default:
          return res.status(400).json({
            success: false,
            error: 'Invalid user type'
          });
      }
      
      const [users] = await db.execute(query, [userId]);
      
      if (users.length === 0) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }
      
      res.json({
        success: true,
        data: users[0]
      });
    } catch (error) {
      console.error('Error fetching user approval status:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to fetch user approval status'
      });
    }
  }
}
