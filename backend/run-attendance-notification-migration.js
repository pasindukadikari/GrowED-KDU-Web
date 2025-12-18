import fs from 'fs';
import path from 'path';
import { getDb } from './models/database.js';

/**
 * Migration runner for attendance notification system
 * This script applies the database changes needed for attendance notifications
 */

async function runMigration() {
  console.log('🔄 Running attendance notification migration...\n');

  try {
    const db = getDb();
    
    // Read and execute the migration file
    const migrationPath = path.join(process.cwd(), 'migrations', 'add_attendance_notification_type.sql');
    const migrationSQL = fs.readFileSync(migrationPath, 'utf8');
    
    console.log('📝 Executing migration SQL...');
    
    // Split the SQL into individual statements
    const statements = migrationSQL
      .split(';')
      .map(stmt => stmt.trim())
      .filter(stmt => stmt.length > 0 && !stmt.startsWith('--'));

    for (const statement of statements) {
      if (statement.trim()) {
        console.log(`🔧 Executing: ${statement.substring(0, 50)}...`);
        await db.query(statement);
      }
    }

    console.log('✅ Migration executed successfully\n');

    // Verify the changes
    console.log('🔍 Verifying migration results...');
    
    // Check if ATTENDANCE type is now available
    const [tableInfo] = await db.query(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'notifications' 
      AND COLUMN_NAME = 'notification_type'
      AND TABLE_SCHEMA = DATABASE()
    `);

    if (tableInfo.length > 0 && tableInfo[0].COLUMN_TYPE.includes('ATTENDANCE')) {
      console.log('✅ ATTENDANCE notification type added successfully');
    } else {
      console.log('❌ ATTENDANCE notification type not found');
    }

    // Check if indexes were created
    const [indexes] = await db.query(`
      SHOW INDEX FROM notifications 
      WHERE Key_name LIKE '%attendance%'
    `);

    console.log(`✅ Created ${indexes.length} attendance-related indexes`);

    // Test the notification system
    console.log('\n🧪 Testing notification system...');
    
    // Insert a test notification
    const [result] = await db.query(`
      INSERT INTO notifications 
      (user_id, user_type, target_user_id, title, message, notification_type, is_read, status, created_at)
      VALUES (NULL, 'ADMIN', 1, 'Test Attendance Notification', 'This is a test notification for the attendance system', 'ATTENDANCE', 0, 'DELIVERED', NOW())
    `);

    console.log(`✅ Test notification created with ID: ${result.insertId}`);

    // Retrieve the test notification
    const [testNotification] = await db.query(`
      SELECT * FROM notifications WHERE id = ?
    `, [result.insertId]);

    if (testNotification.length > 0) {
      console.log('✅ Test notification retrieved successfully');
      console.log(`   Title: ${testNotification[0].title}`);
      console.log(`   Type: ${testNotification[0].notification_type}`);
      
      // Clean up test notification
      await db.query('DELETE FROM notifications WHERE id = ?', [result.insertId]);
      console.log('✅ Test notification cleaned up');
    }

    console.log('\n🎉 Migration and verification completed successfully!');
    console.log('\n📋 Next steps:');
    console.log('   1. Restart your backend server');
    console.log('   2. Test attendance import in admin dashboard');
    console.log('   3. Check notifications appear in admin dashboard');
    console.log('   4. Run: node test-attendance-notification.js for comprehensive testing');

  } catch (error) {
    console.error('❌ Migration failed:', error);
    console.error('Details:', error.message);
    
    if (error.code === 'ER_DUP_ENTRY') {
      console.log('ℹ️  Note: This error might occur if migration was already run');
    }
    
    process.exit(1);
  }
}

/**
 * Rollback function (if needed)
 */
async function rollbackMigration() {
  console.log('⏪ Rolling back attendance notification migration...\n');

  try {
    const db = getDb();
    
    // Remove attendance-specific indexes
    await db.query('DROP INDEX IF EXISTS idx_notifications_attendance_type ON notifications');
    await db.query('DROP INDEX IF EXISTS idx_admin_attendance_notifications ON notifications');
    
    // Update existing attendance notifications back to SYSTEM type
    await db.query(`
      UPDATE notifications 
      SET notification_type = 'SYSTEM' 
      WHERE notification_type = 'ATTENDANCE'
    `);
    
    // Revert the enum (note: this might require table recreation in some MySQL versions)
    console.log('⚠️  Note: ENUM rollback may require manual table recreation');
    
    console.log('✅ Rollback completed');
    
  } catch (error) {
    console.error('❌ Rollback failed:', error);
  }
}

// Run migration if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const command = process.argv[2];
  
  if (command === 'rollback') {
    rollbackMigration();
  } else {
    runMigration();
  }
}

export { runMigration, rollbackMigration };
