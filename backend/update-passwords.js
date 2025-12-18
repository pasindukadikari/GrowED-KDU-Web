import { initDb, getDb } from './models/database.js';

async function updatePasswords() {
  try {
    await initDb();
    const db = getDb();
    
    const newHash = '$2a$10$wnSVcgNtAFek4Z8UxMzvXONSfiK5mPcaGUQ6p6LfG0a9kj9OsyROS';
    
    console.log('Updating passwords for all users...');
    
    await db.query('UPDATE lecturers SET password = ? WHERE 1=1', [newHash]);
    console.log('✅ Updated lecturers');
    
    await db.query('UPDATE counselors SET password = ? WHERE 1=1', [newHash]);
    console.log('✅ Updated counselors');
    
    await db.query('UPDATE users SET password = ? WHERE 1=1', [newHash]);
    console.log('✅ Updated users');
    
    await db.query('UPDATE admin_users SET password = ? WHERE 1=1', [newHash]);
    console.log('✅ Updated admin_users');
    
    console.log('🎉 All passwords updated successfully!');
    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

updatePasswords();
