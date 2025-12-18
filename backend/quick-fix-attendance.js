import { getDb } from './models/database.js';

async function fixAttendanceNotificationType() {
  console.log('🔧 Fixing attendance notification type...\n');
  
  try {
    const db = getDb();
    
    // Check current ENUM values
    console.log('🔍 Checking current notification_type column...');
    const [columnInfo] = await db.query(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'notifications' 
      AND COLUMN_NAME = 'notification_type'
      AND TABLE_SCHEMA = DATABASE()
    `);
    
    if (columnInfo.length > 0) {
      console.log('Current ENUM definition:', columnInfo[0].COLUMN_TYPE);
      
      if (columnInfo[0].COLUMN_TYPE.includes('ATTENDANCE')) {
        console.log('✅ ATTENDANCE type already exists!');
        return;
      }
    }
    
    // Add ATTENDANCE to the ENUM
    console.log('🔧 Adding ATTENDANCE to notification_type ENUM...');
    await db.query(`
      ALTER TABLE notifications 
      MODIFY COLUMN notification_type ENUM('APPOINTMENT','GRADE','CHAT','SYSTEM','COUNSELING','ATTENDANCE') NOT NULL
    `);
    
    console.log('✅ ATTENDANCE type added successfully!');
    
    // Verify the change
    const [updatedInfo] = await db.query(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_NAME = 'notifications' 
      AND COLUMN_NAME = 'notification_type'
      AND TABLE_SCHEMA = DATABASE()
    `);
    
    if (updatedInfo.length > 0) {
      console.log('Updated ENUM definition:', updatedInfo[0].COLUMN_TYPE);
    }
    
    // Test with a simple notification
    console.log('\n🧪 Testing ATTENDANCE notification...');
    const [result] = await db.query(`
      INSERT INTO notifications 
      (user_id, user_type, target_user_id, title, message, notification_type, is_read, status, created_at)
      VALUES (NULL, 'ADMIN', 1, 'Test Attendance Notification', 'Testing attendance notification type', 'ATTENDANCE', 0, 'DELIVERED', NOW())
    `);
    
    console.log(`✅ Test notification created with ID: ${result.insertId}`);
    
    // Clean up test
    await db.query('DELETE FROM notifications WHERE id = ?', [result.insertId]);
    console.log('✅ Test notification cleaned up');
    
    console.log('\n🎉 Fix completed successfully!');
    console.log('📋 You can now:');
    console.log('   1. Import attendance files with notifications');
    console.log('   2. Add attendance manually with notifications');
    console.log('   3. See attendance notifications in admin dashboard');
    
  } catch (error) {
    console.error('❌ Fix failed:', error.message);
    console.error('Full error:', error);
  }
}

// Run the fix
fixAttendanceNotificationType();
