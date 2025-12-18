import { getDb } from './database.js';

class Counsellor {
  static async getAll() {
    try {
      const db = getDb();
      const [counsellors] = await db.query(`
        SELECT id, counsellor_id, name, email, specialization, office_location, phone 
        FROM counsellors 
        ORDER BY name
      `);
      return counsellors;
    } catch (err) {
      console.error('Error fetching counsellors:', err);
      throw new Error('Failed to fetch counsellors');
    }
  }

  static async getAppointments(counsellorId) {
    try {
      const db = getDb();
      console.log('📅 Fetching appointments for counsellor:', counsellorId);
      
      const [appointments] = await db.query(`
        SELECT 
          a.id,
          a.user_id,
          u.first_name as student_name,
          u.last_name as student_last_name,
          u.email as student_email,
          u.faculty,
          u.department,
          a.appointment_date,
          a.appointment_time,
          a.start_time,
          a.end_time,
          a.status,
          a.reason,
          a.notes,
          a.created_at,
          a.updated_at
        FROM appointments a
        JOIN users u ON a.user_id = u.id
        WHERE a.counselor_id = ?
        ORDER BY a.created_at DESC
      `, [counsellorId]);
      
      console.log(`📊 Found ${appointments.length} appointments for counsellor ${counsellorId}`);
      return appointments;
    } catch (err) {
      console.error('Error fetching appointments:', err);
      throw new Error('Failed to fetch appointments');
    }
  }

  static async getStats(counsellorId) {
    try {
      const db = getDb();
      const [appointmentStats] = await db.query(`
        SELECT 
          COUNT(*) as total_appointments,
          SUM(CASE WHEN status = 'PENDING' THEN 1 ELSE 0 END) as pending_appointments,
          SUM(CASE WHEN status = 'CONFIRMED' THEN 1 ELSE 0 END) as confirmed_appointments,
          SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed_appointments
        FROM appointments 
        WHERE counselor_id = ?
      `, [counsellorId]);
      
      const stats = appointmentStats[0] || {
        total_appointments: 0,
        pending_appointments: 0,
        confirmed_appointments: 0,
        completed_appointments: 0
      };
      
      return stats;
    } catch (err) {
      console.error('Error fetching counsellor stats:', err);
      throw new Error('Failed to fetch statistics');
    }
  }
}

export default Counsellor;