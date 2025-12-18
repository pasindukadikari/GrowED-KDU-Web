import { createNotification, USER_TYPES, NOTIFICATION_STATUS } from './notificationService.js';

/**
 * Simple student notification utilities for easy backend integration
 * Other backend services can use these functions to send student notifications
 */

/**
 * Send attendance notification to specific student
 * @param {number} studentId - The student's user ID
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} type - Notification type (optional, defaults to 'SYSTEM')
 */
export const notifyStudent = async (studentId, title, message, type = 'SYSTEM') => {
  try {
    const result = await createNotification(
      studentId,           // user_id
      USER_TYPES.STUDENT,  // user_type
      null,               // target_user_id (not used for students)
      title,
      message,
      type,               // notification_type
      null,               // related_entity_id
      NOTIFICATION_STATUS.DELIVERED
    );
    
    console.log(`✅ Student notification sent to ID ${studentId}, notification ID: ${result.insertId}`);
    return result;
  } catch (error) {
    console.error(`❌ Error sending student notification to ${studentId}:`, error.message);
    throw error;
  }
};

/**
 * Send attendance notification to student
 * @param {number} studentId - The student's user ID
 * @param {Object} attendanceData - Attendance details
 */
export const notifyStudentAttendance = async (studentId, attendanceData) => {
  const { date, subject, status, sessionType } = attendanceData;
  
  const title = '📅 Attendance Updated';
  const message = `Your attendance has been updated:

📊 Details:
• 📅 Date: ${date}
• 📚 Subject: ${subject}
• ✅ Status: ${status}
• 🏷️ Session: ${sessionType || 'LECTURE'}

You can view your full attendance report in your student dashboard.`;

  return await notifyStudent(studentId, title, message, 'SYSTEM');
};

/**
 * Send low attendance alert to student
 * @param {number} studentId - The student's user ID
 * @param {Object} attendanceStats - Attendance statistics
 */
export const notifyStudentLowAttendance = async (studentId, attendanceStats) => {
  const { percentage, totalClasses, presentClasses } = attendanceStats;
  
  const title = '⚠️ Low Attendance Alert';
  const message = `Your attendance rate is below the required threshold:

📊 Attendance Summary:
• 📈 Current Rate: ${percentage}%
• ✅ Present: ${presentClasses} classes
• 📝 Total: ${totalClasses} classes
• ❌ Absent: ${totalClasses - presentClasses} classes

Please contact your counselor or faculty advisor to discuss your attendance.`;

  return await notifyStudent(studentId, title, message, 'SYSTEM');
};

/**
 * Send bulk notifications to multiple students
 * @param {Array} studentNotifications - Array of {studentId, title, message}
 */
export const notifyMultipleStudents = async (studentNotifications) => {
  const results = [];
  
  for (const notification of studentNotifications) {
    try {
      const result = await notifyStudent(
        notification.studentId,
        notification.title,
        notification.message,
        notification.type || 'SYSTEM'
      );
      results.push({ success: true, studentId: notification.studentId, notificationId: result.insertId });
    } catch (error) {
      results.push({ success: false, studentId: notification.studentId, error: error.message });
    }
  }
  
  return results;
};

/**
 * Quick attendance notification for student (easy integration)
 * @param {number} studentId
 * @param {string} action - 'ADDED', 'UPDATED', 'MARKED_ABSENT', etc.
 * @param {Object} details - Attendance details
 */
export const quickStudentAttendanceNotification = async (studentId, action, details) => {
  const messages = {
    'ADDED': {
      title: '✅ Attendance Marked',
      message: `Your attendance for ${details.subject} on ${details.date} has been marked as ${details.status}.`
    },
    'UPDATED': {
      title: '🔄 Attendance Updated', 
      message: `Your attendance for ${details.subject} on ${details.date} has been updated to ${details.status}.`
    },
    'MARKED_ABSENT': {
      title: '❌ Absence Recorded',
      message: `You were marked absent for ${details.subject} on ${details.date}. Please contact your lecturer if this is incorrect.`
    },
    'LOW_ATTENDANCE': {
      title: '⚠️ Low Attendance Warning',
      message: `Your attendance for ${details.subject} is ${details.percentage}%. Please improve your attendance.`
    }
  };

  const notification = messages[action] || messages['UPDATED'];
  return await notifyStudent(studentId, notification.title, notification.message, 'SYSTEM');
};

export default {
  notifyStudent,
  notifyStudentAttendance,
  notifyStudentLowAttendance,
  notifyMultipleStudents,
  quickStudentAttendanceNotification
};
