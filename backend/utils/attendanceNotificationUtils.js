import { 
  notifyAttendanceAdded, 
  notifyAttendanceUpdated, 
  notifyAttendanceValidationErrors,
  USER_TYPES 
} from './notificationService.js';

/**
 * Utility class for managing attendance notifications
 * Provides a robust way to handle different attendance operations
 */
export class AttendanceNotificationManager {
  constructor(adminId) {
    this.adminId = adminId;
    this.operations = [];
  }

  /**
   * Add an attendance operation to be tracked
   * @param {Object} operation - The operation details
   * @param {string} operation.type - 'ADD' | 'UPDATE' | 'DELETE' | 'IMPORT'
   * @param {Object} operation.data - The attendance data
   */
  addOperation(operation) {
    this.operations.push({
      timestamp: new Date(),
      ...operation
    });
  }

  /**
   * Send notifications for all tracked operations
   */
  async sendNotifications() {
    const notifications = [];

    for (const operation of this.operations) {
      try {
        switch (operation.type) {
          case 'ADD':
            await this.handleAddOperation(operation);
            break;
          case 'UPDATE':
            await this.handleUpdateOperation(operation);
            break;
          case 'IMPORT':
            await this.handleImportOperation(operation);
            break;
          case 'VALIDATION_ERROR':
            await this.handleValidationErrorOperation(operation);
            break;
          default:
            console.warn(`Unknown operation type: ${operation.type}`);
        }
      } catch (error) {
        console.error(`Error processing operation ${operation.type}:`, error);
      }
    }

    // Clear operations after processing
    this.operations = [];
    return notifications;
  }

  /**
   * Handle single attendance addition
   */
  async handleAddOperation(operation) {
    const { data } = operation;
    const attendanceData = {
      date: data.date,
      studentCount: data.studentCount || 1,
      subject: data.subject || data.subjectId
    };

    await notifyAttendanceAdded(attendanceData, this.adminId, USER_TYPES.ADMIN);
  }

  /**
   * Handle attendance update
   */
  async handleUpdateOperation(operation) {
    const { data } = operation;
    const attendanceData = {
      date: data.date,
      studentCount: data.studentCount || 1,
      subject: data.subject || data.subjectId
    };

    await notifyAttendanceUpdated(attendanceData, this.adminId, USER_TYPES.ADMIN);
  }

  /**
   * Handle bulk import operation
   */
  async handleImportOperation(operation) {
    const { data } = operation;
    
    // For imports, we determine if it's mostly additions or updates
    const isMostlyUpdates = data.duplicatesUpdated > data.imported;
    
    const attendanceData = {
      date: 'Multiple dates',
      studentCount: data.imported + data.duplicatesUpdated,
      subject: 'Multiple subjects'
    };

    if (isMostlyUpdates) {
      await notifyAttendanceUpdated(attendanceData, this.adminId, USER_TYPES.ADMIN);
    } else {
      await notifyAttendanceAdded(attendanceData, this.adminId, USER_TYPES.ADMIN);
    }
  }

  /**
   * Handle validation errors
   */
  async handleValidationErrorOperation(operation) {
    const { data } = operation;
    
    await notifyAttendanceValidationErrors(data, this.adminId, USER_TYPES.ADMIN);
  }

  /**
   * Get operation summary
   */
  getSummary() {
    const summary = {
      total: this.operations.length,
      byType: {},
      timestamp: new Date()
    };

    this.operations.forEach(op => {
      summary.byType[op.type] = (summary.byType[op.type] || 0) + 1;
    });

    return summary;
  }
}

/**
 * Factory function to create attendance notification manager
 * @param {number} adminId - The admin performing the operations
 * @returns {AttendanceNotificationManager}
 */
export const createAttendanceNotificationManager = (adminId) => {
  return new AttendanceNotificationManager(adminId);
};

/**
 * Quick notification sender for simple operations
 */
export const sendQuickAttendanceNotification = async (type, data, adminId) => {
  const manager = createAttendanceNotificationManager(adminId);
  manager.addOperation({ type, data });
  await manager.sendNotifications();
};

/**
 * Batch notification processor for multiple attendance operations
 */
export const processBatchAttendanceNotifications = async (operations, adminId) => {
  const manager = createAttendanceNotificationManager(adminId);
  
  operations.forEach(operation => {
    manager.addOperation(operation);
  });
  
  await manager.sendNotifications();
  return manager.getSummary();
};

export default {
  AttendanceNotificationManager,
  createAttendanceNotificationManager,
  sendQuickAttendanceNotification,
  processBatchAttendanceNotifications
};
