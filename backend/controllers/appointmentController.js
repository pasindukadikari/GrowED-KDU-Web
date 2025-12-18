import { getDb } from '../models/database.js';
import { notifyPendingAppointment, removeAppointmentNotifications } from '../utils/notificationService.js';

export const getAppointments = async (req, res) => {
  try {
    const { counsellorId } = req.params;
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
      WHERE a.counselor_id = ?
      ORDER BY a.created_at DESC
    `, [counsellorId]);
    
    res.json({ success: true, data: appointments });
  } catch (error) {
    console.error('Error fetching appointments:', error);
    res.status(500).json({ success: false, message: 'Failed to fetch appointments' });
  }
};

export const createAppointment = async (req, res) => {
  try {
    const { userId, counsellorId, appointmentDate, appointmentTime, reason } = req.body;
    const db = getDb();
    
    // Create appointment
    const [result] = await db.query(`
      INSERT INTO appointments (user_id, counselor_id, appointment_date, appointment_time, status, reason, created_at)
      VALUES (?, ?, ?, ?, 'PENDING', ?, NOW())
    `, [userId, counsellorId, appointmentDate, appointmentTime, reason]);
    
    // Get the created appointment with student details
    const [newAppointment] = await db.query(`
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
        a.status,
        a.reason,
        a.created_at
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.id = ?
    `, [result.insertId]);
    
    // Create notification for counsellor
    if (newAppointment.length > 0) {
      await notifyPendingAppointment(counsellorId, newAppointment[0]);
    }
    
    res.json({ 
      success: true, 
      message: 'Appointment created successfully',
      data: newAppointment[0]
    });
  } catch (error) {
    console.error('Error creating appointment:', error);
    res.status(500).json({ success: false, message: 'Failed to create appointment' });
  }
};

export const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;
    
    const db = getDb();
    
    // Validate status
    const validStatuses = ['PENDING', 'CONFIRMED', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    
    // Get appointment details before updating to remove notifications
    const [currentAppointment] = await db.query(`
      SELECT id, counselor_id, status
      FROM appointments 
      WHERE id = ?
    `, [id]);
    
    if (currentAppointment.length === 0) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    
    const appointment = currentAppointment[0];
    
    // Update appointment status
    const [result] = await db.query(`
      UPDATE appointments 
      SET status = ?, updated_at = NOW()
      WHERE id = ?
    `, [status, id]);
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }
    
    // Remove pending appointment notifications if status is no longer pending
    if (status !== 'PENDING' && appointment.status === 'PENDING') {
      await removeAppointmentNotifications(id, appointment.counselor_id);
    }
    
    // Get updated appointment
    const [updatedAppointment] = await db.query(`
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
        a.end_time,
        a.start_time,
        a.status,
        a.reason,
        a.notes,
        a.created_at,
        a.updated_at
      FROM appointments a
      JOIN users u ON a.user_id = u.id
      WHERE a.id = ?
    `, [id]);
    
    res.json({ 
      success: true, 
      message: `Appointment ${status.toLowerCase()} successfully`,
      data: updatedAppointment[0]
    });
  } catch (error) {
    console.error('Error updating appointment status:', error);
    res.status(500).json({ success: false, message: 'Failed to update appointment status' });
  }
};
