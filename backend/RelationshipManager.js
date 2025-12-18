// Application-Level Relationship Management
// Without Database Foreign Keys - Manual Implementation

class RelationshipManager {
  constructor(database) {
    this.db = database;
  }

  // Manual validation for student-grade relationships
  async validateStudentExists(studentId) {
    const [student] = await this.db.query(
      'SELECT student_id FROM students WHERE student_id = ?', 
      [studentId]
    );
    return student.length > 0;
  }

  // Manual validation for subject existence
  async validateSubjectExists(subjectCode) {
    const [subject] = await this.db.query(
      'SELECT subject_code FROM subjects WHERE subject_code = ?', 
      [subjectCode]
    );
    return subject.length > 0;
  }

  // Insert grade with manual relationship validation
  async insertGrade(gradeData) {
    const { student_ref, subject_ref, grade_letter, marks, gpa } = gradeData;
    
    // Manual foreign key validation
    const studentExists = await this.validateStudentExists(student_ref);
    const subjectExists = await this.validateSubjectExists(subject_ref);
    
    if (!studentExists) {
      throw new Error(`Student ${student_ref} does not exist`);
    }
    
    if (!subjectExists) {
      throw new Error(`Subject ${subject_ref} does not exist`);
    }
    
    // Generate manual ID (no auto-increment)
    const gradeId = `GRD${Date.now()}`;
    
    await this.db.query(`
      INSERT INTO grades (grade_id, student_ref, subject_ref, grade_letter, marks, gpa)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [gradeId, student_ref, subject_ref, grade_letter, marks, gpa]);
    
    return gradeId;
  }

  // Get student with all related data (manual JOINs)
  async getStudentDetails(studentId) {
    try {
      // Get student info
      const [student] = await this.db.query(
        'SELECT * FROM students WHERE student_id = ?', 
        [studentId]
      );
      
      if (student.length === 0) {
        throw new Error('Student not found');
      }

      // Get grades (manual JOIN)
      const [grades] = await this.db.query(`
        SELECT 
          g.*,
          s.subject_name,
          s.credits
        FROM grades g, subjects s
        WHERE g.subject_ref = s.subject_code
        AND g.student_ref = ?
      `, [studentId]);

      // Get attendance (manual JOIN)
      const [attendance] = await this.db.query(`
        SELECT 
          a.*,
          s.subject_name
        FROM attendance a, subjects s
        WHERE a.subject_ref = s.subject_code
        AND a.student_ref = ?
      `, [studentId]);

      // Get counselling requests (manual JOIN)
      const [appointments] = await this.db.query(`
        SELECT 
          cr.*,
          c.counsellor_name,
          c.specialization
        FROM counselling_requests cr, counsellors c
        WHERE cr.counsellor_ref = c.counsellor_email
        AND cr.student_ref = ?
      `, [studentId]);

      return {
        student: student[0],
        grades: grades,
        attendance: attendance,
        appointments: appointments,
        // Calculate aggregates manually
        gpa: grades.length > 0 ? 
          grades.reduce((sum, g) => sum + parseFloat(g.gpa), 0) / grades.length : 0,
        avgAttendance: attendance.length > 0 ? 
          attendance.reduce((sum, a) => sum + parseFloat(a.month_percentage), 0) / attendance.length : 0
      };
    } catch (error) {
      throw new Error(`Error getting student details: ${error.message}`);
    }
  }

  // Cleanup orphaned records (manual referential integrity)
  async cleanupOrphanedRecords() {
    console.log('Cleaning up orphaned records...');
    
    // Remove grades for non-existent students
    const [orphanedGrades] = await this.db.query(`
      SELECT g.grade_id, g.student_ref 
      FROM grades g 
      WHERE g.student_ref NOT IN (SELECT student_id FROM students)
    `);
    
    for (const grade of orphanedGrades) {
      await this.db.query('DELETE FROM grades WHERE grade_id = ?', [grade.grade_id]);
      console.log(`Removed orphaned grade ${grade.grade_id} for student ${grade.student_ref}`);
    }

    // Remove attendance for non-existent students
    const [orphanedAttendance] = await this.db.query(`
      SELECT a.attendance_id, a.student_ref 
      FROM attendance a 
      WHERE a.student_ref NOT IN (SELECT student_id FROM students)
    `);
    
    for (const att of orphanedAttendance) {
      await this.db.query('DELETE FROM attendance WHERE attendance_id = ?', [att.attendance_id]);
      console.log(`Removed orphaned attendance ${att.attendance_id} for student ${att.student_ref}`);
    }

    // Remove appointments for non-existent students or counsellors
    const [orphanedRequests] = await this.db.query(`
      SELECT cr.request_id 
      FROM counselling_requests cr 
      WHERE cr.student_ref NOT IN (SELECT student_id FROM students)
      OR cr.counsellor_ref NOT IN (SELECT counsellor_email FROM counsellors)
    `);
    
    for (const req of orphanedRequests) {
      await this.db.query('DELETE FROM counselling_requests WHERE request_id = ?', [req.request_id]);
      console.log(`Removed orphaned counselling request ${req.request_id}`);
    }
    
    console.log('Orphaned record cleanup completed');
  }

  // Manual cascade delete
  async deleteStudent(studentId) {
    try {
      // First delete related records manually (cascade effect)
      await this.db.query('DELETE FROM grades WHERE student_ref = ?', [studentId]);
      await this.db.query('DELETE FROM attendance WHERE student_ref = ?', [studentId]);
      await this.db.query('DELETE FROM counselling_requests WHERE student_ref = ?', [studentId]);
      
      // Then delete the student
      await this.db.query('DELETE FROM students WHERE student_id = ?', [studentId]);
      
      console.log(`Student ${studentId} and all related records deleted`);
    } catch (error) {
      throw new Error(`Error deleting student: ${error.message}`);
    }
  }

  // Manual integrity check
  async validateDataIntegrity() {
    const issues = [];
    
    // Check for students without any grades
    const [studentsWithoutGrades] = await this.db.query(`
      SELECT s.student_id, s.firstname, s.lastname
      FROM students s
      WHERE s.student_id NOT IN (SELECT DISTINCT student_ref FROM grades)
    `);
    
    if (studentsWithoutGrades.length > 0) {
      issues.push({
        type: 'students_without_grades',
        count: studentsWithoutGrades.length,
        details: studentsWithoutGrades
      });
    }
    
    // Check for duplicate student IDs
    const [duplicateStudents] = await this.db.query(`
      SELECT student_id, COUNT(*) as count
      FROM students
      GROUP BY student_id
      HAVING COUNT(*) > 1
    `);
    
    if (duplicateStudents.length > 0) {
      issues.push({
        type: 'duplicate_students',
        count: duplicateStudents.length,
        details: duplicateStudents
      });
    }
    
    return issues;
  }
}

// Usage Example:
/*
const relationshipManager = new RelationshipManager(database);

// Get complete student profile
const studentDetails = await relationshipManager.getStudentDetails('MEL2024001');

// Add new grade with validation
await relationshipManager.insertGrade({
  student_ref: 'MEL2024001',
  subject_ref: 'WEB201',
  grade_letter: 'A',
  marks: 89.5,
  gpa: 4.0
});

// Cleanup orphaned data
await relationshipManager.cleanupOrphanedRecords();

// Check data integrity
const integrityIssues = await relationshipManager.validateDataIntegrity();
*/

module.exports = RelationshipManager;