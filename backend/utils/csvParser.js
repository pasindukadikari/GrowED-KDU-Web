import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse/sync';
import XLSX from 'xlsx';

/**
 * Parse CSV file and return rows as objects
 */
export const parseCSV = (filePath) => {
  try {
    const fileContent = fs.readFileSync(filePath, 'utf-8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
      bom: true
    });
    return records;
  } catch (error) {
    throw new Error(`CSV parsing failed: ${error.message}`);
  }
};

/**
 * Parse XLSX file and return rows as objects
 */
export const parseXLSX = (filePath) => {
  try {
    const workbook = XLSX.readFile(filePath);
    const worksheet = workbook.Sheets[workbook.SheetNames[0]];
    const records = XLSX.utils.sheet_to_json(worksheet, {
      header: 1,
      defval: ''
    });

    if (records.length < 2) {
      throw new Error('XLSX file is empty or contains only headers');
    }

    // Convert to objects with headers from first row
    const headers = records[0];
    const data = records.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, index) => {
        obj[header] = row[index] || '';
      });
      return obj;
    });

    return data;
  } catch (error) {
    throw new Error(`XLSX parsing failed: ${error.message}`);
  }
};

/**
 * Detect file type and parse accordingly
 */
export const parseAttendanceFile = (filePath, originalname = '') => {
  // Determine file type from originalname first, then fall back to filePath
  const fileNameToCheck = originalname || filePath;
  const ext = fileNameToCheck.substring(fileNameToCheck.lastIndexOf('.')).toLowerCase();

  if (ext === '.csv') {
    return parseCSV(filePath);
  } else if (ext === '.xlsx' || ext === '.xls') {
    return parseXLSX(filePath);
  } else {
    throw new Error(`Unsupported file type: ${ext}. Supported: .csv, .xlsx, .xls`);
  }
};

/**
 * Normalize column headers (case-insensitive, trim whitespace)
 */
export const normalizeHeaders = (records) => {
  if (!records || records.length === 0) {
    return [];
  }

  const firstRecord = records[0];
  const normalizedRecords = records.map(record => {
    const normalized = {};
    Object.keys(record).forEach(key => {
      const normalizedKey = key.toLowerCase().trim();
      normalized[normalizedKey] = record[key];
    });
    return normalized;
  });

  return normalizedRecords;
};

/**
 * Extract required columns from records
 * Attempts to match flexible column names
 */
export const extractColumns = (records) => {
  if (!records || records.length === 0) {
    throw new Error('No records found in file');
  }

  const normalized = normalizeHeaders(records);
  const firstRecord = normalized[0];
  const headers = Object.keys(firstRecord);

  // Define column patterns
  const studentIdPatterns = ['student id', 'studentid', 'student_id', 'id'];
  const moduleCodePatterns = ['module code', 'modulecode', 'module_code', 'code', 'subject_code'];
  const datePatterns = ['date', 'attendance_date', 'attendancedate'];
  const statusPatterns = ['status', 'attendance'];

  // Find matching columns
  const studentIdCol = headers.find(h => studentIdPatterns.some(p => h.includes(p.toLowerCase())));
  const moduleCodeCol = headers.find(h => moduleCodePatterns.some(p => h.includes(p.toLowerCase())));
  const dateCol = headers.find(h => datePatterns.some(p => h.includes(p.toLowerCase())));
  const statusCol = headers.find(h => statusPatterns.some(p => h.includes(p.toLowerCase())));

  if (!studentIdCol || !moduleCodeCol || !dateCol || !statusCol) {
    throw new Error(
      `Missing required columns. Found: ${headers.join(', ')}. ` +
      `Required: student_id, module_code, date, status`
    );
  }

  return {
    data: normalized,
    mapping: {
      studentId: studentIdCol,
      moduleCode: moduleCodeCol,
      date: dateCol,
      status: statusCol
    }
  };
};
