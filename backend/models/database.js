import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

let db;
let useMockDatabase = false;

// Mock database implementation for development
const mockDatabase = {
  users: [
    {
      id: 1,
      first_name: 'Admin',
      last_name: 'User',
      name: 'Admin User',
      email: 'admin@kdu.ac.lk',
      password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      role: 'ADMIN',
      faculty: 'Administration',
      department: 'General',
      is_verified: 1
    },
    {
      id: 2,
      first_name: 'Student',
      last_name: 'User',
      name: 'Student User',
      email: 'student@kdu.ac.lk',
      password_hash: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      role: 'STUDENT',
      faculty: 'Engineering',
      department: 'Computer Science',
      is_verified: 1
    }
  ],
  counsellors: [
    {
      id: 1,
      counsellor_id: 'C001',
      name: 'Dr. Jane Smith',
      email: 'jane.smith@kdu.ac.lk',
      password: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      specialization: 'Career Counseling',
      office_location: 'Building A, Room 101',
      phone: '+94 11 234 5678'
    }
  ],
  appointments: [
    {
      id: 1,
      student_id: 2,
      counsellor_id: 1,
      appointment_type: 'Career Guidance',
      status: 'PENDING',
      request_date_time: new Date().toISOString(),
      reason: 'Need help with career planning',
      priority: 'NORMAL'
    }
  ],
  lecturers: [
    {
      id: 1,
      name: 'Dr. John Doe',
      email: 'john.doe@kdu.ac.lk',
      password: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
      department: 'Computer Science',
      specialization: 'Software Engineering'
    }
  ]
};

// Mock query function
function mockQuery(query, params = []) {
  // Simple mock implementation for common queries
  if (query.includes('SELECT COUNT(*) as total_users FROM users')) {
    return [[{ total_users: mockDatabase.users.length }]];
  }
  
  if (query.includes('SELECT COUNT(*) as total_appointments FROM appointments')) {
    return [[{ total_appointments: mockDatabase.appointments.length }]];
  }
  
  if (query.includes('SELECT COUNT(*) as total_counsellors FROM counsellors')) {
    return [[{ total_counsellors: mockDatabase.counsellors.length }]];
  }
  
  if (query.includes('SELECT COUNT(*) as pending_appointments FROM appointments WHERE status = "PENDING"')) {
    const pending = mockDatabase.appointments.filter(a => a.status === 'PENDING').length;
    return [[{ pending_appointments: pending }]];
  }
  
  if (query.includes('SELECT email, created_at FROM users WHERE email = ?')) {
    const user = mockDatabase.users.find(u => u.email === params[0]);
    return user ? [[user]] : [[]];
  }
  
  if (query.includes('SELECT id, first_name, last_name, name, email, password_hash, role, faculty, department FROM users WHERE email = ?')) {
    const user = mockDatabase.users.find(u => u.email === params[0]);
    return user ? [[user]] : [[]];
  }
  
  if (query.includes('SELECT id, counsellor_id, name, email, specialization, office_location, phone FROM counsellors ORDER BY name')) {
    return [mockDatabase.counsellors];
  }
  
  if (query.includes('SELECT id, name, email, password FROM counselors WHERE email = ? AND is_available = 1')) {
    const counselor = mockDatabase.counsellors.find(c => c.email === params[0]);
    return counselor ? [[counselor]] : [[]];
  }
  
  if (query.includes('SELECT id, name, email, password FROM lecturers WHERE email = ? AND is_active = 1')) {
    const lecturer = mockDatabase.lecturers.find(l => l.email === params[0]);
    return lecturer ? [[lecturer]] : [[]];
  }
  
  if (query.includes('SELECT id, first_name, last_name, email, password, role FROM admin_users WHERE email = ? AND is_active = 1')) {
    // For mock database, we'll simulate an admin user
    if (params[0] === '41-admin-0001@kdu.ac.lk') {
      return [[{
        id: 1,
        first_name: 'Admin',
        last_name: 'User',
        email: '41-admin-0001@kdu.ac.lk',
        password: '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', // hash for 'password'
        role: 'SUPER_ADMIN'
      }]];
    }
    return [[]];
  }
  
  if (query.includes('SELECT a.id, a.student_id, u.name as student_name, u.email as student_email, u.faculty, u.department, a.appointment_type, a.status, a.request_date_time, a.scheduled_date_time, a.reason, a.notes, a.priority, a.created_at FROM appointments a JOIN users u ON a.student_id = u.id WHERE a.counsellor_id = ?')) {
    const appointments = mockDatabase.appointments.filter(a => a.counsellor_id == params[0]);
    // Join with user data
    const appointmentsWithUsers = appointments.map(app => {
      const user = mockDatabase.users.find(u => u.id === app.student_id);
      return {
        ...app,
        student_name: user ? user.name : 'Unknown',
        student_email: user ? user.email : '',
        faculty: user ? user.faculty : '',
        department: user ? user.department : ''
      };
    });
    return [appointmentsWithUsers];
  }
  
  if (query.includes('SELECT COUNT(*) as total_appointments, SUM(CASE WHEN status = \'PENDING\' THEN 1 ELSE 0 END) as pending_appointments, SUM(CASE WHEN status = \'CONFIRMED\' THEN 1 ELSE 0 END) as confirmed_appointments, SUM(CASE WHEN status = \'COMPLETED\' THEN 1 ELSE 0 END) as completed_appointments FROM appointments WHERE counsellor_id = ?')) {
    const counsellorAppointments = mockDatabase.appointments.filter(a => a.counsellor_id == params[0]);
    const stats = {
      total_appointments: counsellorAppointments.length,
      pending_appointments: counsellorAppointments.filter(a => a.status === 'PENDING').length,
      confirmed_appointments: counsellorAppointments.filter(a => a.status === 'CONFIRMED').length,
      completed_appointments: counsellorAppointments.filter(a => a.status === 'COMPLETED').length
    };
    return [[stats]];
  }
  
  // Default mock response
  return [[]];
}

// Mock database pool with query method
const mockDbPool = {
  query: async (query, params) => {
    return mockQuery(query, params);
  },
  getConnection: async () => {
    return {
      release: () => {}
    };
  }
};

async function initDb() {
  try {
    // All configuration comes from environment variables
    db = await mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT),
      user: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: 'UTC', // Ensure all timestamps are in UTC
      dateStrings: false
    });

    // Test the connection
    const connection = await db.getConnection();
    connection.release();
    
  } catch (err) {
    // Use mock database
    db = mockDbPool;
    useMockDatabase = true;
  }
}

function getDb() {
  return db;
}

function isUsingMockDatabase() {
  return useMockDatabase;
}

export { initDb, getDb, isUsingMockDatabase };