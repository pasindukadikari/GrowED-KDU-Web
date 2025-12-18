import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import { getDb, isUsingMockDatabase } from './database.js';

// SHA-256 hash function for email duplicate prevention
function hashEmail(email) {
  return crypto.createHash('sha256').update(email.toLowerCase().trim()).digest('hex');
}

class User {
  static async validateEmail(email) {
    try {
      const db = getDb();
      console.log('🔍 Validating email via GET:', email);
      
      // Check in users table first
      const [existingUsers] = await db.query(
        'SELECT email, created_at FROM users WHERE email = ?',
        [email]
      );
      
      if (existingUsers.length > 0) {
        return { 
          isValid: false, 
          message: 'Email already registered',
          registeredAt: existingUsers[0].created_at 
        };
      }
      
      // Check in role tables as backup
      const roleTables = ['admins', 'counsellors', 'lecturers'];
      for (const table of roleTables) {
        try {
          const [roleUsers] = await db.query(
            `SELECT email FROM ${table} WHERE email = ?`,
            [email]
          );
          
          if (roleUsers.length > 0) {
            return { 
              isValid: false, 
              message: 'Email already registered',
              registeredAt: new Date() 
            };
          }
        } catch (tableErr) {
          console.log(`Warning: Could not check ${table} table`);
        }
      }
      
      return { isValid: true, message: 'Email available' };
    } catch (err) {
      console.error('❌ Email validation error:', err);
      throw new Error('Email validation failed');
    }
  }

  static async checkEmail(email) {
    try {
      const db = getDb();
      console.log('🔍 Checking email:', email);
      
      if (!email || !email.includes('@')) {
        return { isValid: false, message: 'Invalid email format' };
      }
      
      const emailHash = hashEmail(email);
      
      // Check in users table first (main check)
      const [existingUsers] = await db.query(
        'SELECT email, created_at FROM users WHERE email = ?',
        [email]
      );
      
      if (existingUsers.length > 0) {
        console.log('❌ Email found in users table:', email);
        return { 
          isValid: false, 
          message: 'This email is already registered',
          details: `Registered on ${new Date(existingUsers[0].created_at).toLocaleDateString()}`
        };
      }
      
      // Also check in email registry for backup
      const [existingRegistry] = await db.query(
        'SELECT email, first_registered_at FROM email_registry WHERE email_hash = ?',
        [emailHash]
      );
      
      if (existingRegistry.length > 0) {
        console.log('❌ Email found in registry:', email);
        return { 
          isValid: false, 
          message: 'This email is already registered',
          details: `Registered on ${new Date(existingRegistry[0].first_registered_at).toLocaleDateString()}`
        };
      }
      
      // Check in other role tables as backup
      const roleTables = ['admins', 'counsellors', 'lecturers'];
      for (const table of roleTables) {
        try {
          const [roleUsers] = await db.query(
            `SELECT email FROM ${table} WHERE email = ?`,
            [email]
          );
          
          if (roleUsers.length > 0) {
            console.log(`❌ Email found in ${table} table:`, email);
            return { 
              isValid: false, 
              message: 'This email is already registered',
              details: `Found in ${table} records`
            };
          }
        } catch (tableErr) {
          console.log(`Warning: Could not check ${table} table:`, tableErr.message);
        }
      }
      
      console.log('✅ Email is available:', email);
      return { isValid: true, message: 'Email is available' };
    } catch (err) {
      console.error('❌ Email check error:', err);
      throw new Error('Unable to check email: ' + err.message);
    }
  }

  static async register(userData) {
    try {
      const { first_name, last_name, name, email, student_id, password, faculty, department, year_of_study, role } = userData;
      const db = getDb();
      
      const emailHash = hashEmail(email);
      
      // Check for duplicate email across all tables
      const [existingUsers] = await db.query(
        'SELECT email FROM users WHERE email = ? UNION SELECT email FROM admin_users WHERE email = ? UNION SELECT email FROM counselors WHERE email = ? UNION SELECT email FROM lecturers WHERE email = ?',
        [email, email, email, email]
      );
      
      if (existingUsers.length > 0) {
        throw new Error('This email is already registered');
      }
      
      // Hash password
      const saltRounds = 10;
      const password_hash = await bcrypt.hash(password, saltRounds);
      
      // Handle mock database differently
      if (isUsingMockDatabase()) {
        console.log(`📝 Mock registration for ${email} as ${role}`);
        return { 
          message: 'Registration successful (mock)',
          userId: 3,
          email: email,
          role: role
        };
      }
      
      let result;
      
      // Route to appropriate table based on role
      switch (role) {
        case 'ADMIN':
          [result] = await db.query(
            `INSERT INTO admin_users (username, email, password, first_name, last_name, role, is_active, full_name) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [email.split('@')[0], email, password_hash, first_name, last_name, 'SUPER_ADMIN', 1, `${first_name} ${last_name}`]
          );
          break;
          
        case 'COUNSELLOR':
          [result] = await db.query(
            `INSERT INTO counselors (name, email, password, first_name, last_name, is_available) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [`${first_name} ${last_name}`, email, password_hash, first_name, last_name, 1]
          );
          break;
          
        case 'LECTURER':
          // Note: lecturers table doesn't have first_name/last_name columns in existing data
          // Only inserting name field which is the full name
          [result] = await db.query(
            `INSERT INTO lecturers (name, email, password, is_active) 
             VALUES (?, ?, ?, ?)`,
            [`${first_name} ${last_name}`, email, password_hash, 1]
          );
          break;
          
        default:
          // For students or any other role, use users table
          [result] = await db.query(
            `INSERT INTO users (first_name, last_name, name, email, student_id, password_hash, role, faculty, department, year_of_study, is_verified) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [first_name, last_name, name || `${first_name} ${last_name}`, email, student_id, password_hash, role || 'STUDENT', faculty, department, year_of_study, false]
          );
          break;
      }
      
      // Add to email registry for duplicate prevention (skip if table doesn't exist)
      try {
        await db.query(
          'INSERT INTO email_registry (email, email_hash) VALUES (?, ?)',
          [email, emailHash]
        );
      } catch (err) {
        console.log('Warning: email_registry table not found, skipping email registry step');
      }
      
      return { 
        message: 'Registration successful',
        userId: result.insertId,
        email: email,
        role: role
      };
    } catch (err) {
      console.error('Registration error:', err);
      throw new Error('Registration failed: ' + err.message);
    }
  }

  static async login(email, password) {
    try {
      const db = getDb();
      console.log('🔐 Login attempt for:', email);
      
      // Check in users table first (students)
      const [users] = await db.query(
        'SELECT id, first_name, last_name, email, password, faculty, department FROM users WHERE email = ?',
        [email]
      );
      
      if (users.length > 0) {
        const user = users[0];
        console.log('👤 Found user:', user.name, 'with role:', user.role);
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (isValidPassword) {
          console.log('✅ Password valid for user:', user.role);
          const accessToken = 'token_' + user.id + '_' + Date.now();
          return {
            success: true,
            message: 'Login successful',
            accessToken: accessToken,
            user: {
              id: user.id,
              name: user.first_name + ' ' + user.last_name,
              first_name: user.first_name,
              last_name: user.last_name,
              email: user.email,
              role: user.role || 'STUDENT',
              faculty: user.faculty,
              department: user.department
            },
            role: user.role || 'STUDENT'
          };
        }
      }
      
      // Check in admin_users table
      const [adminUsers] = await db.query(
        'SELECT id, first_name, last_name, email, password, role, created_at FROM admin_users WHERE email = ? AND is_active = 1',
        [email]
      );
      
      if (adminUsers.length > 0) {
        const user = adminUsers[0];
        console.log('👤 Found admin user with role:', user.role);
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (isValidPassword) {
          console.log('✅ Password valid for admin user with role:', user.role);
          const accessToken = 'token_' + user.id + '_' + Date.now();
          return {
            success: true,
            message: 'Login successful',
            accessToken: accessToken,
            user: {
              id: user.id,
              name: user.first_name + ' ' + user.last_name,
              first_name: user.first_name,
              last_name: user.last_name,
              email: user.email,
              role: 'ADMIN',
              created_at: user.created_at
            },
            role: 'ADMIN'
          };
        }
      }
      
      // Check in counselors table
      const [counselors] = await db.query(
        'SELECT id, name, email, password, created_at FROM counselors WHERE email = ? AND is_available = 1',
        [email]
      );
      
      if (counselors.length > 0) {
        const user = counselors[0];
        console.log('👤 Found counselor user');
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (isValidPassword) {
          console.log('✅ Password valid for counselor user');
          const accessToken = 'token_' + user.id + '_' + Date.now();
          return {
            success: true,
            message: 'Login successful',
            accessToken: accessToken,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: 'COUNSELLOR',
              created_at: user.created_at
            },
            role: 'COUNSELLOR'
          };
        }
      }
      
      // Check in lecturers table
      const [lecturers] = await db.query(
        'SELECT id, name, email, password, created_at FROM lecturers WHERE email = ? AND is_active = 1',
        [email]
      );
      
      if (lecturers.length > 0) {
        const user = lecturers[0];
        console.log('👤 Found lecturer user');
        
        const isValidPassword = await bcrypt.compare(password, user.password);
        
        if (isValidPassword) {
          console.log('✅ Password valid for lecturer user');
          const accessToken = 'token_' + user.id + '_' + Date.now();
          return {
            success: true,
            message: 'Login successful',
            accessToken: accessToken,
            user: {
              id: user.id,
              name: user.name,
              email: user.email,
              role: 'LECTURER',
              created_at: user.created_at
            },
            role: 'LECTURER'
          };
        }
      }
      
      console.log('❌ Login failed for:', email);
      throw new Error('Invalid email or password');
    } catch (err) {
      console.error('Login error:', err);
      throw new Error('Login failed: ' + err.message);
    }
  }

  static async getDashboardStats() {
    try {
      const db = getDb();
      // Get total counts
      const [userStats] = await db.query('SELECT COUNT(*) as total_users FROM users');
      const [appointmentStats] = await db.query('SELECT COUNT(*) as total_appointments FROM appointments');
      const [counsellorStats] = await db.query('SELECT COUNT(*) as total_counsellors FROM counsellors');
      const [pendingStats] = await db.query('SELECT COUNT(*) as pending_appointments FROM appointments WHERE status = "PENDING"');
      
      return {
        totalUsers: userStats[0]?.total_users || 0,
        totalAppointments: appointmentStats[0]?.total_appointments || 0,
        totalCounsellors: counsellorStats[0]?.total_counsellors || 0,
        pendingAppointments: pendingStats[0]?.pending_appointments || 0
      };
    } catch (err) {
      console.error('Error fetching admin stats:', err);
      throw new Error('Failed to fetch statistics');
    }
  }
}

export default User;