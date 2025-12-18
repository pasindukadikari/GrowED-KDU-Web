import { getDb } from '../models/database.js';

// User type constants
export const USER_TYPES = {
  STUDENT: 'STUDENT',
  ADMIN: 'ADMIN', 
  COUNSELOR: 'COUNSELOR',
  LECTURER: 'LECTURER'
};

// Notification status constants
export const NOTIFICATION_STATUS = {
  PENDING: 'PENDING',
  DELIVERED: 'DELIVERED',
  READ: 'READ',
  FAILED: 'FAILED'
};

// Attendance notification types
export const ATTENDANCE_NOTIFICATION_TYPES = {
  IMPORT_COMPLETED: 'IMPORT_COMPLETED',
  LOW_ATTENDANCE: 'LOW_ATTENDANCE',
  DUPLICATE_RECORDS: 'DUPLICATE_RECORDS',
  ATTENDANCE_ADDED: 'ATTENDANCE_ADDED',
  ATTENDANCE_UPDATED: 'ATTENDANCE_UPDATED',
  VALIDATION_ERROR: 'VALIDATION_ERROR'
};

/**
 * Send notification to specific user type based on system requirements
 */
export const notifyAttendanceImport = async (importSummary, userType = USER_TYPES.ADMIN) => {
  try {
    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type
    switch (userType) {
      case USER_TYPES.ADMIN:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.LECTURER:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM lecturers WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.STUDENT:
      default:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM users WHERE is_active = 1 LIMIT 1"
        );
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for notification`);
      return;
    }

    console.log(`📌 Creating ${userType} notifications for ${targetUsers.length} users`);

    // Create notification for each target user
    const { imported, failed, duplicatesUpdated } = importSummary;
    const title = '✅ Attendance Import Completed';
    
    const message = `
Attendance import completed successfully!

📊 Summary:
• ✅ Imported: ${imported} records
• ❌ Failed: ${failed} records
• 🔄 Updated: ${duplicatesUpdated} duplicate records
• 📁 Total Processed: ${imported + failed + duplicatesUpdated} records

The attendance data has been synchronized with the system.
    `.trim();

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [userType === USER_TYPES.STUDENT ? user.target_user_id : null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ ${userType} notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating attendance import notification:', error.message);
    console.error('Full error:', error);
    // Don't throw - notifications shouldn't block the import process
  }
};

/**
 * Send notification for low attendance students detected
 */
export const notifyLowAttendanceStudents = async (lowAttendanceStudents, userType = USER_TYPES.COUNSELOR) => {
  try {
    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type (default to counselors for low attendance)
    switch (userType) {
      case USER_TYPES.ADMIN:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.LECTURER:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM lecturers WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.STUDENT:
      default:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM users WHERE is_active = 1 LIMIT 1"
        );
        break;
    }

    if (targetUsers.length === 0 || lowAttendanceStudents.length === 0) {
      console.log(`❌ No ${userType} users or low attendance students found`);
      return;
    }

    console.log(`📌 Creating low attendance ${userType} notifications for ${targetUsers.length} users`);
    
    const title = '⚠️ Low Attendance Alert';
    
    const studentList = lowAttendanceStudents
      .slice(0, 5)
      .map(s => `• ${s.student_id} (${s.first_name} ${s.last_name}): ${s.attendance_rate}%`)
      .join('\n');

    const remainingCount = lowAttendanceStudents.length > 5 
      ? `\n\n+ ${lowAttendanceStudents.length - 5} more students with low attendance`
      : '';

    const message = `
Students with attendance below 80%:

${studentList}${remainingCount}

Please review and take appropriate counseling action.
    `.trim();

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [userType === USER_TYPES.STUDENT ? user.target_user_id : null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ Low attendance ${userType} notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating low attendance notification:', error.message);
    console.error('Full error:', error);
  }
};

/**
 * Send notification for duplicate records found during import
 */
export const notifyDuplicateRecords = async (duplicateCount, userType = USER_TYPES.ADMIN) => {
  try {
    if (duplicateCount === 0) return;

    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type
    switch (userType) {
      case USER_TYPES.ADMIN:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.LECTURER:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM lecturers WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.STUDENT:
      default:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM users WHERE is_active = 1 LIMIT 1"
        );
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for notification`);
      return;
    }

    console.log(`📌 Creating duplicate records ${userType} notifications for ${targetUsers.length} users`);
    
    const title = '🔄 Duplicate Attendance Records Updated';
    const message = `${duplicateCount} duplicate attendance records were found and updated with the latest status.`;

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [userType === USER_TYPES.STUDENT ? user.target_user_id : null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ Duplicate ${userType} notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating duplicate records notification:', error.message);
    console.error('Full error:', error);
  }
};

/**
 * Get unread notification count for specific user type
 */
export const getUnreadNotificationCount = async (userId, userType = USER_TYPES.STUDENT) => {
  try {
    const db = getDb();
    let query = '';
    let params = [];

    switch (userType) {
      case USER_TYPES.ADMIN:
        // For admin users, count all admin notifications (not just for specific user)
        query = 'SELECT COUNT(*) as unread_count FROM notifications WHERE user_type = ? AND status IN (?, ?)';
        params = [userType, NOTIFICATION_STATUS.PENDING, NOTIFICATION_STATUS.DELIVERED];
        break;
      case USER_TYPES.COUNSELOR:
        // For counsellor users, count only notifications targeted to this specific counsellor
        query = 'SELECT COUNT(*) as unread_count FROM notifications WHERE user_type = ? AND target_user_id = ? AND status IN (?, ?)';
        params = [userType, userId, NOTIFICATION_STATUS.PENDING, NOTIFICATION_STATUS.DELIVERED];
        break;
      case USER_TYPES.LECTURER:
        // For lecturer users, count all lecturer notifications (not just for specific user)
        query = 'SELECT COUNT(*) as unread_count FROM notifications WHERE user_type = ? AND status IN (?, ?)';
        params = [userType, NOTIFICATION_STATUS.PENDING, NOTIFICATION_STATUS.DELIVERED];
        break;
      case USER_TYPES.STUDENT:
      default:
        query = 'SELECT COUNT(*) as unread_count FROM notifications WHERE user_type = ? AND user_id = ? AND status IN (?, ?)';
        params = [userType, userId, NOTIFICATION_STATUS.PENDING, NOTIFICATION_STATUS.DELIVERED];
        break;
    }

    const [result] = await db.query(query, params);
    return result[0]?.unread_count || 0;
  } catch (error) {
    console.error('❌ Error getting unread notifications:', error);
    return 0;
  }
};

/**
 * Get recent notifications for specific user type
 */
export const getRecentNotifications = async (userId, userType = USER_TYPES.STUDENT, limit = 10) => {
  try {
    const db = getDb();
    let query = '';
    let params = [];

    switch (userType) {
      case USER_TYPES.ADMIN:
        // For admin users, get all admin notifications (not just for specific user)
        query = `SELECT id, title, message, notification_type, status, is_read, created_at
                 FROM notifications 
                 WHERE user_type = ?
                 ORDER BY created_at DESC
                 LIMIT ?`;
        params = [userType, limit];
        break;
      case USER_TYPES.COUNSELOR:
        // For counsellor users, get only notifications targeted to this specific counsellor
        query = `SELECT id, title, message, notification_type, status, created_at
                 FROM notifications 
                 WHERE user_type = ? AND target_user_id = ?
                 ORDER BY created_at DESC
                 LIMIT ?`;
        params = [userType, userId, limit];
        break;
      case USER_TYPES.LECTURER:
        // For lecturer users, get all lecturer notifications (not just for specific user)
        query = `SELECT id, title, message, notification_type, status, created_at
                 FROM notifications 
                 WHERE user_type = ?
                 ORDER BY created_at DESC
                 LIMIT ?`;
        params = [userType, limit];
        break;
      case USER_TYPES.STUDENT:
      default:
        query = `SELECT id, title, message, notification_type, status, created_at
                 FROM notifications 
                 WHERE user_type = ? AND user_id = ?
                 ORDER BY created_at DESC
                 LIMIT ?`;
        params = [userType, userId, limit];
        break;
    }

    const [notifications] = await db.query(query, params);
    return notifications;
  } catch (error) {
    console.error('❌ Error fetching notifications:', error);
    return [];
  }
};

/**
 * Mark notification as read by updating status
 */
export const markNotificationAsRead = async (notificationId, userType = USER_TYPES.STUDENT) => {
  try {
    const db = getDb();
    console.log(`📝 [BACKEND] Marking notification ${notificationId} as read...`);
    console.log(`📋 [BACKEND] User type: ${userType}`);
    
    // First check if notification exists and get current status
    const [existingNotif] = await db.query(
      'SELECT id, status, is_read, user_type FROM notifications WHERE id = ?',
      [notificationId]
    );
    
    if (!existingNotif) {
      console.error(`❌ [BACKEND] Notification ${notificationId} not found`);
      throw new Error(`Notification ${notificationId} not found`);
    }
    
    console.log(`📊 [BACKEND] Current notification state:`, existingNotif);
    
    const [result] = await db.query(
      'UPDATE notifications SET status = ?, is_read = 1 WHERE id = ?',
      [NOTIFICATION_STATUS.READ, notificationId]
    );
    
    console.log(`✅ [BACKEND] Database update result:`, result);
    console.log(`✅ [BACKEND] Affected rows: ${result.affectedRows}`);
    
    if (result.affectedRows === 0) {
      console.warn(`⚠️ [BACKEND] No rows affected - notification might already be read`);
    } else {
      console.log(`✅ [BACKEND] Notification ${notificationId} marked as read successfully`);
    }
    
    // Verify the update
    const [updatedNotif] = await db.query(
      'SELECT id, status, is_read, user_type FROM notifications WHERE id = ?',
      [notificationId]
    );
    console.log(`🔍 [BACKEND] Updated notification state:`, updatedNotif);
    
    return result;
  } catch (error) {
    console.error('❌ [BACKEND] Error marking notification as read:', error);
    throw error;
  }
};

/**
 * Create notification for specific user (for appointments, counseling, etc.)
 */
export const createNotification = async (userId, userType, title, message, notificationType, relatedEntityId = null) => {
  try {
    const db = getDb();
    const result = await db.query(
      `INSERT INTO notifications 
       (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
      [userType === USER_TYPES.STUDENT ? userId : null, userType, userId, title, message, notificationType, relatedEntityId, NOTIFICATION_STATUS.DELIVERED]
    );
    return result[0].insertId;
  } catch (error) {
    console.error('❌ Error creating notification:', error);
    throw error;
  }
};

/**
 * Send notification to multiple users of same type
 */
export const notifyMultipleUsers = async (userType, title, message, notificationType = 'SYSTEM', relatedEntityId = null) => {
  try {
    const db = getDb();
    let targetUsers = [];

    switch (userType) {
      case USER_TYPES.ADMIN:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.LECTURER:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM lecturers WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.STUDENT:
      default:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM users WHERE is_active = 1"
        );
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for notification`);
      return [];
    }

    const notificationIds = [];
    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [userType === USER_TYPES.STUDENT ? user.target_user_id : null, userType, user.target_user_id, title, message, notificationType, relatedEntityId, NOTIFICATION_STATUS.DELIVERED]
      );
      notificationIds.push(result[0].insertId);
    }

    console.log(`✅ Created ${notificationIds.length} ${userType} notifications`);
    return notificationIds;
  } catch (error) {
    console.error('❌ Error creating multiple user notifications:', error);
    return [];
  }
};

export default {
  notifyAttendanceImport,
  notifyLowAttendanceStudents,
  notifyDuplicateRecords,
  getUnreadNotificationCount,
  getRecentNotifications,
  markNotificationAsRead,
  createNotification,
  notifyMultipleUsers,
  USER_TYPES,
  NOTIFICATION_STATUS,
  ATTENDANCE_NOTIFICATION_TYPES
};

/**
 * Send notification when attendance is manually added by admin
 */
export const notifyAttendanceAdded = async (attendanceData, adminId, userType = USER_TYPES.ADMIN) => {
  try {
    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type
    switch (userType) {
      case USER_TYPES.ADMIN:
        // For admin notifications, get all active admins (including the one who performed the action)
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      case USER_TYPES.LECTURER:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM lecturers WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      default:
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for attendance added notification`);
      return;
    }

    console.log(`📌 Creating attendance added notifications for ${targetUsers.length} users`);

    const title = '📝 New Attendance Records Added';
    
    const message = `
New attendance records have been added to the system:

📊 Summary:
• 📅 Date: ${attendanceData.date || 'Multiple dates'}
• 👥 Students: ${attendanceData.studentCount || 1} record(s)
• 📚 Subject: ${attendanceData.subject || 'Multiple subjects'}
• 👤 Added by: Admin ID ${adminId}

The attendance data is now available for reporting and analysis.
    `.trim();

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ Attendance added notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating attendance added notification:', error.message);
    console.error('Full error:', error);
  }
};

/**
 * Send notification when attendance is updated/modified
 */
export const notifyAttendanceUpdated = async (updateData, adminId, userType = USER_TYPES.ADMIN) => {
  try {
    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type
    switch (userType) {
      case USER_TYPES.ADMIN:
        // For admin notifications, get all active admins (including the one who performed the action)
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      case USER_TYPES.COUNSELOR:
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM counselors WHERE is_approved = 1 AND is_active = 1"
        );
        break;
      default:
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for attendance updated notification`);
      return;
    }

    console.log(`📌 Creating attendance updated notifications for ${targetUsers.length} users`);

    const title = '🔄 Attendance Records Updated';
    
    const message = `
Existing attendance records have been updated:

📊 Update Summary:
• 📅 Date: ${updateData.date || 'Multiple dates'}
• 👥 Students: ${updateData.studentCount || 1} record(s)
• 📚 Subject: ${updateData.subject || 'Multiple subjects'}
• ✏️ Updated by: Admin ID ${adminId}

The attendance changes are now reflected in the system.
    `.trim();

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ Attendance updated notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating attendance updated notification:', error.message);
    console.error('Full error:', error);
  }
};

/**
 * Send notification for attendance validation errors during import
 */
export const notifyAttendanceValidationErrors = async (errorData, adminId, userType = USER_TYPES.ADMIN) => {
  try {
    const db = getDb();
    let targetUsers = [];

    // Get target users based on user type
    switch (userType) {
      case USER_TYPES.ADMIN:
        // For admin notifications, get all active admins (including the one who performed the action)
        [targetUsers] = await db.query(
          "SELECT id as target_user_id FROM admin_users WHERE is_active = 1"
        );
        break;
      default:
        break;
    }

    if (targetUsers.length === 0) {
      console.log(`❌ No ${userType} users found for validation error notification`);
      return;
    }

    console.log(`📌 Creating validation error notifications for ${targetUsers.length} users`);

    const title = '⚠️ Attendance Validation Issues';
    
    const errorSummary = errorData.errors.slice(0, 3).map(err => 
      `• Row ${err.rowNumber}: ${err.errors}`
    ).join('\n');

    const remainingCount = errorData.errors.length > 3 
      ? `\n\n+ ${errorData.errors.length - 3} more validation errors` 
      : '';

    const message = `
Attendance import validation detected issues:

${errorSummary}${remainingCount}

📊 Summary:
• ✅ Valid records: ${errorData.validCount}
• ❌ Invalid records: ${errorData.errorCount}
• 📁 Total processed: ${errorData.totalCount}

Please review the data and correct any errors before re-importing.
    `.trim();

    for (const user of targetUsers) {
      const result = await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [null, userType, user.target_user_id, title, message, 'SYSTEM', null, NOTIFICATION_STATUS.DELIVERED]
      );
      console.log(`✅ Validation error notification created with ID:`, result[0].insertId);
    }
  } catch (error) {
    console.error('❌ Error creating validation error notification:', error.message);
    console.error('Full error:', error);
  }
};

/**
 * Create notifications for new counseling resources
 */
export const notifyResourceAdded = async (resourceData, createdBy) => {
  try {
    const db = getDb();
    
    // If it's a public resource, notify all students
    if (resourceData.is_public) {
      console.log('📢 Creating public resource notifications for all students');
      
      // Get all active students
      const [students] = await db.query(
        'SELECT id, first_name, last_name FROM users WHERE is_active = 1 ORDER BY id'
      );
      
      if (students.length > 0) {
        const title = '📚 New Self-Help Resource Available';
        const message = `A new resource "${resourceData.title}" has been added to the Self-Help Resources section. Check it out now!`;
        
        // Create notifications for all students
        for (const student of students) {
          await db.query(
            `INSERT INTO notifications 
             (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
             VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
            [student.id, 'STUDENT', student.id, title, message, 'COUNSELING', resourceData.id, NOTIFICATION_STATUS.DELIVERED]
          );
        }
        
        console.log(`✅ Created public resource notifications for ${students.length} students`);
      }
    } 
    // If it's a private resource, notify only the assigned student
    else if (resourceData.assigned_student_id) {
      console.log('🔒 Creating private resource notification for assigned student');
      
      // Get the assigned student's details
      const [students] = await db.query(
        'SELECT id, first_name, last_name FROM users WHERE id = ? AND is_active = 1',
        [resourceData.assigned_student_id]
      );
      
      if (students.length > 0) {
        const student = students[0];
        const title = '🎯 Personal Resource Added for You';
        const message = `A personalized resource "${resourceData.title}" has been added specifically for you. Please check your Self-Help Resources section.`;
        
        await db.query(
          `INSERT INTO notifications 
           (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
          [student.id, 'STUDENT', student.id, title, message, 'COUNSELING', resourceData.id, NOTIFICATION_STATUS.DELIVERED]
        );
        
        console.log(`✅ Created private resource notification for student ${student.first_name} ${student.last_name} (ID: ${student.id})`);
      } else {
        console.log(`❌ Assigned student not found or inactive: ${resourceData.assigned_student_id}`);
      }
    }
    
    // Also notify the counsellor who created it (for confirmation)
    if (createdBy) {
      const title = '✅ Resource Added Successfully';
      const message = resourceData.is_public 
        ? `Your public resource "${resourceData.title}" has been successfully added and is now available to all students.`
        : `Your private resource "${resourceData.title}" has been successfully added and is available to the assigned student.`;
      
      await db.query(
        `INSERT INTO notifications 
         (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
        [createdBy, 'COUNSELOR', createdBy, title, message, 'COUNSELING', resourceData.id, NOTIFICATION_STATUS.DELIVERED]
      );
      
      console.log(`✅ Created confirmation notification for counsellor (ID: ${createdBy})`);
    }
    
  } catch (error) {
    console.error('❌ Error creating resource notifications:', error.message);
    console.error('Full error:', error);
  }
};
export const getAttendanceNotifications = async (userId, userType = USER_TYPES.ADMIN, limit = 10) => {
  try {
    const db = getDb();
    const query = `
      SELECT id, title, message, notification_type, status, created_at
      FROM notifications 
      WHERE user_type = ? AND target_user_id = ? AND (notification_type = 'ATTENDANCE' OR title LIKE '%Attendance%' OR title LIKE '%attendance%')
      ORDER BY created_at DESC
      LIMIT ?
    `;
    
    const [notifications] = await db.query(query, [userType, userId, limit]);
    return notifications;
  } catch (error) {
    console.error('❌ Error fetching attendance notifications:', error);
    return [];
  }
};

/**
 * Create notification for new pending appointment
 */
export const notifyPendingAppointment = async (counsellorId, appointmentData) => {
  try {
    const db = getDb();
    
    const title = '🗓️ New Appointment Request';
    const message = `
New appointment request from ${appointmentData.student_name || 'Student'}:

📅 Date: ${new Date(appointmentData.appointment_date).toLocaleDateString()}
⏰ Time: ${appointmentData.appointment_time}
👤 Student: ${appointmentData.student_name} ${appointmentData.student_last_name || ''}
📧 Email: ${appointmentData.student_email}
📚 Faculty: ${appointmentData.faculty || 'Not specified'}
📝 Reason: ${appointmentData.reason || 'No reason provided'}

Please review and approve or decline this appointment request.
    `.trim();

    const result = await db.query(
      `INSERT INTO notifications 
       (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
      [null, USER_TYPES.COUNSELOR, counsellorId, title, message, 'APPOINTMENT', appointmentData.id, NOTIFICATION_STATUS.DELIVERED]
    );
    
    console.log(`✅ Pending appointment notification created with ID:`, result[0].insertId);
    return result[0].insertId;
  } catch (error) {
    console.error('❌ Error creating pending appointment notification:', error);
    throw error;
  }
};

/**
 * Remove appointment notifications when appointment is approved/rejected
 */
export const removeAppointmentNotifications = async (appointmentId, counsellorId) => {
  try {
    const db = getDb();
    
    const [result] = await db.query(
      'DELETE FROM notifications WHERE notification_type = ? AND related_entity_id = ? AND target_user_id = ?',
      ['APPOINTMENT', appointmentId, counsellorId]
    );
    
    console.log(`✅ Removed ${result.affectedRows} appointment notifications for appointment ${appointmentId}`);
    return result.affectedRows;
  } catch (error) {
    console.error('❌ Error removing appointment notifications:', error);
    throw error;
  }
};

/**
 * Get appointment-specific notifications for counsellor
 */
export const getAppointmentNotifications = async (counsellorId, limit = 10) => {
  try {
    const db = getDb();
    const query = `
      SELECT id, title, message, notification_type, status, created_at, related_entity_id
      FROM notifications 
      WHERE user_type = ? AND target_user_id = ? AND notification_type = 'APPOINTMENT'
      ORDER BY created_at DESC
      LIMIT ?
    `;
    
    const [notifications] = await db.query(query, [USER_TYPES.COUNSELOR, counsellorId, limit]);
    return notifications;
  } catch (error) {
    console.error('❌ Error fetching appointment notifications:', error);
    return [];
  }
};
