import express from 'express';
import { getAppointments, updateAppointmentStatus } from '../controllers/appointmentController.js';
import { getDb } from '../models/database.js';

const router = express.Router();

// Get all appointments for a counsellor
router.get('/counsellor/:counsellorId/appointments', getAppointments);

// Update appointment status (approve/decline)
router.put('/appointments/:id/status', updateAppointmentStatus);

// Get all appointments (for admin)
router.get('/appointments', async (req, res) => {
  try {
    const db = getDb();
    
    const [appointments] = await db.query(`
      SELECT 
        a.id,
        a.user_id,
        u.first_name as student_name,
        u.last_name as student_last_name,
        u.email as student_email,
        u.faculty,
        u.department,
        a.counselor_id,
        c.name as counselor_name,
        a.appointment_date,
        a.appointment_time,
        a.end_time,
        a.start_time,
        a.status,
        a.reason,
        a.notes,
        a.created_at,
        a.updated_at
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      JOIN counselors c ON a.counselor_id = c.id
      ORDER BY a.created_at DESC
    `);
    
    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('Error fetching all appointments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
});

export default router;
