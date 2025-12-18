import { getDb } from '../models/database.js';

/**
 * Validate date format (YYYY-MM-DD)
 */
export const validateDateFormat = (dateString) => {
  const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
  if (!dateRegex.test(dateString)) {
    return { valid: false, error: `Invalid date format: ${dateString}. Expected YYYY-MM-DD` };
  }

  const date = new Date(dateString);
  if (isNaN(date.getTime())) {
    return { valid: false, error: `Invalid date: ${dateString}` };
  }

  return { valid: true };
};

/**
 * Validate attendance status
 */
export const validateStatus = (status) => {
  const validStatuses = ['PRESENT', 'ABSENT', 'LATE'];
  const upperStatus = status.toUpperCase();

  if (!validStatuses.includes(upperStatus)) {
    return {
      valid: false,
      error: `Invalid status: ${status}. Must be one of: PRESENT, ABSENT, LATE`
    };
  }

  return { valid: true, status: upperStatus };
};

/**
 * Look up user ID by student_id
 */
export const getUserByStudentId = async (studentId) => {
  try {
    const db = getDb();
    const [rows] = await db.query('SELECT id FROM users WHERE student_id = ?', [studentId]);
    
    if (rows.length === 0) {
      return { found: false, error: `Student ID not found: ${studentId}` };
    }

    return { found: true, userId: rows[0].id };
  } catch (error) {
    return { found: false, error: `Database error: ${error.message}` };
  }
};

/**
 * Look up subject ID by subject_code
 */
export const getSubjectByCode = async (subjectCode) => {
  try {
    const db = getDb();
    const [rows] = await db.query('SELECT id FROM subjects WHERE subject_code = ?', [subjectCode]);
    
    if (rows.length === 0) {
      return { found: false, error: `Module code not found: ${subjectCode}` };
    }

    return { found: true, subjectId: rows[0].id };
  } catch (error) {
    return { found: false, error: `Database error: ${error.message}` };
  }
};

/**
 * Check if attendance record already exists
 */
export const checkDuplicateAttendance = async (userId, attendanceDate, subjectId) => {
  try {
    const db = getDb();
    const [rows] = await db.query(
      'SELECT id FROM student_attendance WHERE user_id = ? AND attendance_date = ? AND subject_id = ?',
      [userId, attendanceDate, subjectId]
    );

    return rows.length > 0;
  } catch (error) {
    throw new Error(`Duplicate check failed: ${error.message}`);
  }
};

/**
 * Validate single attendance record
 */
export const validateAttendanceRecord = async (record, mapping, rowNumber) => {
  const errors = [];

  // Extract values
  const studentId = record[mapping.studentId]?.trim();
  const moduleCode = record[mapping.moduleCode]?.trim();
  const dateString = record[mapping.date]?.trim();
  const status = record[mapping.status]?.trim();

  // Check for empty fields
  if (!studentId) errors.push('Student ID is empty');
  if (!moduleCode) errors.push('Module code is empty');
  if (!dateString) errors.push('Date is empty');
  if (!status) errors.push('Status is empty');

  if (errors.length > 0) {
    return {
      valid: false,
      rowNumber,
      studentId,
      errors: errors.join('; ')
    };
  }

  // Validate date format
  const dateValidation = validateDateFormat(dateString);
  if (!dateValidation.valid) {
    return {
      valid: false,
      rowNumber,
      studentId,
      errors: dateValidation.error
    };
  }

  // Validate status
  const statusValidation = validateStatus(status);
  if (!statusValidation.valid) {
    return {
      valid: false,
      rowNumber,
      studentId,
      errors: statusValidation.error
    };
  }

  // Look up user
  const userLookup = await getUserByStudentId(studentId);
  if (!userLookup.found) {
    return {
      valid: false,
      rowNumber,
      studentId,
      errors: userLookup.error
    };
  }

  // Look up subject
  const subjectLookup = await getSubjectByCode(moduleCode);
  if (!subjectLookup.found) {
    return {
      valid: false,
      rowNumber,
      studentId,
      errors: subjectLookup.error
    };
  }

  // Check for duplicates
  const isDuplicate = await checkDuplicateAttendance(
    userLookup.userId,
    dateString,
    subjectLookup.subjectId
  );

  if (isDuplicate) {
    return {
      valid: true,
      rowNumber,
      studentId,
      userId: userLookup.userId,
      subjectId: subjectLookup.subjectId,
      date: dateString,
      status: statusValidation.status,
      isDuplicate: true,
      warning: 'Duplicate record - will update existing'
    };
  }

  return {
    valid: true,
    rowNumber,
    studentId,
    userId: userLookup.userId,
    subjectId: subjectLookup.subjectId,
    date: dateString,
    status: statusValidation.status,
    isDuplicate: false
  };
};

/**
 * Validate all records in batch
 */
export const validateAttendanceBatch = async (records, mapping) => {
  const results = {
    valid: [],
    invalid: [],
    duplicates: []
  };

  for (let i = 0; i < records.length; i++) {
    const validation = await validateAttendanceRecord(records[i], mapping, i + 2); // +2 because row 1 is header, 0-indexed

    if (!validation.valid) {
      results.invalid.push(validation);
    } else if (validation.isDuplicate) {
      results.duplicates.push(validation);
      results.valid.push(validation);
    } else {
      results.valid.push(validation);
    }
  }

  return results;
};
