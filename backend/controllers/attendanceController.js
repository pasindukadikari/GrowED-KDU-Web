import fs from 'fs';
import path from 'path';
import os from 'os';
import { parseAttendanceFile, extractColumns } from '../utils/csvParser.js';
import { validateAttendanceBatch } from '../utils/attendanceValidator.js';
import { getDb } from '../models/database.js';
import { notifyAttendanceImport, notifyLowAttendanceStudents, notifyDuplicateRecords, notifyAttendanceAdded, notifyAttendanceUpdated, notifyAttendanceValidationErrors, USER_TYPES } from '../utils/notificationService.js';

/**
 * Create student notification for attendance
 */
const createStudentNotification = async (studentId, date, status, subjectId, attendanceId) => {
  try {
    console.log(`🎓 Creating student notification for student ${studentId}...`);
    const db = getDb();
    
    // Get subject name (optional, you can skip this if not needed)
    let subjectName = 'Subject';
    try {
      const [subjectResult] = await db.query(
        'SELECT name FROM subjects WHERE id = ?',
        [subjectId]
      );
      if (subjectResult.length > 0) {
        subjectName = subjectResult[0].name;
      }
    } catch (err) {
      // If subjects table doesn't exist, use default
      console.log('Subjects table not found, using default subject name');
    }
    
    // Create notification title and message
    const title = '📅 Attendance Updated';
    const message = `Your attendance for ${subjectName} on ${date} is marked as ${status}`;
    
    console.log(`📝 Student notification: ${title} - ${message}`);
    
    // Insert student notification
    await db.query(
      `INSERT INTO notifications 
       (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
       VALUES (?, 'STUDENT', NULL, ?, ?, 'SYSTEM', ?, 0, 'DELIVERED', NOW())`,
      [studentId, title, message, attendanceId]
    );
    
    console.log(`✅ Student notification created for student ${studentId}, attendance ID: ${attendanceId}`);
  } catch (error) {
    console.error('❌ Error creating student notification:', error.message);
  }
};

const attendanceController = {
  /**
   * Import attendance from file
   * POST /api/admin/attendance/import
   */
  importAttendance: async (req, res) => {
    let filePath = null;

    try {
      // Check if file was uploaded
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded'
        });
      }

      filePath = req.file.path;

      // Parse the file using original filename to detect type
      let records = parseAttendanceFile(filePath, req.file.originalname);

      if (records.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'File contains no data rows'
        });
      }

      // Extract columns with flexible matching
      const { data, mapping } = extractColumns(records);

      // Validate all records
      const validationResults = await validateAttendanceBatch(data, mapping);

      // If all invalid, return error
      if (validationResults.valid.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'All records failed validation',
          details: {
            total: data.length,
            valid: 0,
            invalid: validationResults.invalid.length,
            errors: validationResults.invalid.slice(0, 5) // Show first 5 errors
          }
        });
      }

      // Prepare data for insertion
      const db = getDb();
      let importedCount = 0;
      const importErrors = [];

      // Process each valid record
      for (const record of validationResults.valid) {
        try {
          if (record.isDuplicate) {
            // Update existing record
            await db.query(
              `UPDATE student_attendance 
               SET status = ?, updated_at = NOW() 
               WHERE user_id = ? AND attendance_date = ? AND subject_id = ?`,
              [record.status, record.userId, record.date, record.subjectId]
            );
          } else {
            // Insert new record
            const [result] = await db.query(
              `INSERT INTO student_attendance 
               (user_id, attendance_date, status, subject_id, session_type, created_at, updated_at) 
               VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
              [record.userId, record.date, record.status, record.subjectId, 'LECTURE']
            );
            
            console.log(`🎓 Creating student notification for attendance record ${result.insertId}...`);
            // Create student notification for new attendance
            await createStudentNotification(record.userId, record.date, record.status, record.subjectId, result.insertId);
          }

          importedCount++;
        } catch (error) {
          importErrors.push({
            row: record.rowNumber,
            studentId: record.studentId,
            error: error.message
          });
        }
      }

      // Return summary
      const response_data = {
        success: true,
        summary: {
          totalRows: data.length,
          imported: importedCount,
          failed: validationResults.invalid.length,
          duplicatesUpdated: validationResults.duplicates.length,
          warnings: importErrors.length
        },
        details: {
          invalidRecords: validationResults.invalid.slice(0, 10),
          importErrors: importErrors.slice(0, 10),
          message: `Successfully imported ${importedCount} attendance records. ${validationResults.invalid.length} records failed validation.`
        }
      };

      // Send notifications asynchronously (don't wait for them)
      const importSummary = {
        imported: importedCount,
        failed: validationResults.invalid.length,
        duplicatesUpdated: validationResults.duplicates.length
      };
      
      // Get admin ID from request (assuming auth middleware sets req.user)
      const adminId = req.user?.id || 1;
      
      // Send enhanced attendance import notifications
      notifyAttendanceImport(importSummary).catch(err => console.error('Notification error:', err));
      
      // Send attendance added/updated notifications based on operation type
      if (importedCount > 0) {
        const attendanceData = {
          date: 'Multiple dates',
          studentCount: importedCount,
          subject: 'Multiple subjects'
        };
        
        // Determine if this was primarily an add or update operation
        if (validationResults.duplicates.length > importedCount) {
          // More updates than new additions
          notifyAttendanceUpdated(attendanceData, adminId).catch(err => console.error('Attendance update notification error:', err));
        } else {
          // More additions than updates
          notifyAttendanceAdded(attendanceData, adminId).catch(err => console.error('Attendance added notification error:', err));
        }
      }

      // Check for low attendance students and notify
      if (importedCount > 0) {
        try {
          const [lowAttendanceData] = await db.query(
            `SELECT u.student_id, u.first_name, u.last_name,
                    COUNT(*) as total,
                    SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) as present,
                    ROUND(SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as attendance_rate
             FROM student_attendance sa
             JOIN users u ON sa.user_id = u.id
             GROUP BY u.id, u.student_id, u.first_name, u.last_name
             HAVING attendance_rate < 80
             ORDER BY attendance_rate ASC`
          );
          
          if (lowAttendanceData.length > 0) {
            notifyLowAttendanceStudents(lowAttendanceData).catch(err => console.error('Low attendance notification error:', err));
          }
        } catch (err) {
          console.error('Error fetching low attendance students:', err);
        }
      }

      // Notify about duplicate records
      if (validationResults.duplicates.length > 0) {
        notifyDuplicateRecords(validationResults.duplicates.length).catch(err => console.error('Duplicate notification error:', err));
      }

      // Send validation error notifications if there are significant errors
      if (validationResults.invalid.length > 0) {
        const errorData = {
          errors: validationResults.invalid,
          validCount: validationResults.valid.length,
          errorCount: validationResults.invalid.length,
          totalCount: data.length
        };
        notifyAttendanceValidationErrors(errorData, adminId).catch(err => console.error('Validation error notification error:', err));
      }

      // Send response
      return res.json(response_data);
    } catch (error) {
      console.error('Attendance import error:', error);

      return res.status(500).json({
        success: false,
        error: 'Failed to process attendance file',
        details: error.message
      });
    } finally {
      // Clean up uploaded file
      if (filePath) {
        try {
          fs.unlinkSync(filePath);
        } catch (cleanupError) {
          console.error('Failed to clean up file:', cleanupError);
        }
      }
    }
  },

  /**
   * Get attendance preview (first 5 rows)
   * POST /api/admin/attendance/preview
   */
  previewAttendance: async (req, res) => {
    let filePath = null;

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          error: 'No file uploaded. Please select a CSV or XLSX file.'
        });
      }

      // Log file details for debugging
      console.log('Preview file received:', {
        originalname: req.file.originalname,
        mimetype: req.file.mimetype,
        size: req.file.size,
        path: req.file.path
      });

      filePath = req.file.path;

      // Parse the file using original filename to detect type
      let records = parseAttendanceFile(filePath, req.file.originalname);

      if (records.length === 0) {
        return res.status(400).json({
          success: false,
          error: 'File contains no data rows'
        });
      }

      // Extract columns
      const { data, mapping } = extractColumns(records);

      // Return first 5 rows preview
      const preview = data.slice(0, 5).map((row, index) => ({
        row: index + 2,
        studentId: row[mapping.studentId],
        moduleCode: row[mapping.moduleCode],
        date: row[mapping.date],
        status: row[mapping.status]
      }));

      return res.json({
        success: true,
        totalRows: data.length,
        columnMapping: mapping,
        preview: preview,
        message: `File contains ${data.length} attendance records. Showing first 5 rows.`
      });
    } catch (error) {
      console.error('Attendance preview error:', error);

      return res.status(400).json({
        success: false,
        error: 'Failed to preview attendance file',
        details: error.message
      });
    } finally {
      if (filePath) {
        try {
          fs.unlinkSync(filePath);
        } catch (cleanupError) {
          console.error('Failed to clean up file:', cleanupError);
        }
      }
    }
  },

  /**
   * Add single attendance record manually
   * POST /api/admin/attendance/add
   */
  addAttendanceRecord: async (req, res) => {
    try {
      const { studentId, subjectId, date, status, sessionType = 'LECTURE' } = req.body;
      const adminId = req.user?.id || 1;

      // Validate required fields
      if (!studentId || !subjectId || !date || !status) {
        return res.status(400).json({
          success: false,
          error: 'Missing required fields: studentId, subjectId, date, status'
        });
      }

      const db = getDb();

      // Get user ID from student ID
      const [user] = await db.query('SELECT id FROM users WHERE student_id = ?', [studentId]);
      if (!user.length) {
        return res.status(404).json({
          success: false,
          error: 'Student not found'
        });
      }

      const userId = user[0].id;

      // Check if record already exists
      const [existing] = await db.query(
        'SELECT id FROM student_attendance WHERE user_id = ? AND attendance_date = ? AND subject_id = ?',
        [userId, date, subjectId]
      );

      let isUpdate = false;
      if (existing.length > 0) {
        // Update existing record
        await db.query(
          'UPDATE student_attendance SET status = ?, session_type = ?, updated_at = NOW() WHERE id = ?',
          [status, sessionType, existing[0].id]
        );
        isUpdate = true;
      } else {
        // Insert new record
        const [result] = await db.query(
          'INSERT INTO student_attendance (user_id, attendance_date, status, subject_id, session_type, created_at, updated_at) VALUES (?, ?, ?, ?, ?, NOW(), NOW())',
          [userId, date, status, subjectId, sessionType]
        );
        
        // Create student notification for new attendance
        await createStudentNotification(userId, date, status, subjectId, result.insertId);
      }

      // Send notification
      const attendanceData = {
        date,
        studentCount: 1,
        subject: subjectId
      };

      if (isUpdate) {
        notifyAttendanceUpdated(attendanceData, adminId).catch(err => console.error('Attendance update notification error:', err));
      } else {
        notifyAttendanceAdded(attendanceData, adminId).catch(err => console.error('Attendance added notification error:', err));
      }

      // Check for low attendance
      const [lowAttendanceData] = await db.query(
        `SELECT u.student_id, u.first_name, u.last_name,
                COUNT(*) as total,
                SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) as present,
                ROUND(SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as attendance_rate
         FROM student_attendance sa
         JOIN users u ON sa.user_id = u.id
         WHERE u.id = ?
         GROUP BY u.id, u.student_id, u.first_name, u.last_name
         HAVING attendance_rate < 80`,
        [userId]
      );

      if (lowAttendanceData.length > 0) {
        notifyLowAttendanceStudents(lowAttendanceData, USER_TYPES.COUNSELOR).catch(err => console.error('Low attendance notification error:', err));
      }

      return res.json({
        success: true,
        message: isUpdate ? 'Attendance record updated successfully' : 'Attendance record added successfully',
        data: {
          studentId,
          subjectId,
          date,
          status,
          sessionType,
          isUpdate
        }
      });
    } catch (error) {
      console.error('Add attendance record error:', error);
      return res.status(500).json({
        success: false,
        error: 'Failed to add attendance record',
        details: error.message
      });
    }
  },

  /**
   * Get attendance statistics
   * GET /api/admin/attendance/stats
   */
  getAttendanceStats: async (req, res) => {
    try {
      const db = getDb();

      // Get total attendance records
      const [totalRecords] = await db.query(
        'SELECT COUNT(*) as total FROM student_attendance'
      );

      // Get attendance by status
      const [byStatus] = await db.query(
        `SELECT status, COUNT(*) as count 
         FROM student_attendance 
         GROUP BY status`
      );

      // Get attendance by date (recent)
      const [byDate] = await db.query(
        `SELECT attendance_date, COUNT(*) as count 
         FROM student_attendance 
         GROUP BY attendance_date 
         ORDER BY attendance_date DESC 
         LIMIT 10`
      );

      // Get attendance rate by student (last 30 days)
      const [studentRate] = await db.query(
        `SELECT u.student_id, u.first_name, u.last_name,
                COUNT(*) as total,
                SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) as present,
                ROUND(SUM(CASE WHEN sa.status = 'PRESENT' THEN 1 ELSE 0 END) / COUNT(*) * 100, 2) as rate
         FROM student_attendance sa
         JOIN users u ON sa.user_id = u.id
         WHERE sa.attendance_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)
         GROUP BY u.id, u.student_id, u.first_name, u.last_name
         ORDER BY rate ASC
         LIMIT 10`
      );

      return res.json({
        success: true,
        stats: {
          totalRecords: totalRecords[0].total,
          byStatus: byStatus,
          recentDates: byDate,
          lowAttendanceStudents: studentRate
        }
      });
    } catch (error) {
      console.error('Attendance stats error:', error);

      return res.status(500).json({
        success: false,
        error: 'Failed to fetch attendance statistics',
        details: error.message
      });
    }
  }
};

export default attendanceController;
