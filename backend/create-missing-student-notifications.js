import { getDb } from './models/database.js';

/**
 * Create student notifications for all existing attendance records
 * Run this once to populate missing student notifications
 */
async function createMissingStudentNotifications() {
  console.log('🔧 Creating missing student notifications...\n');

  try {
    const db = getDb();
    
    // Get all attendance records that don't have student notifications yet
    const [attendanceRecords] = await db.query(`
      SELECT 
        sa.id as attendance_id,
        sa.user_id,
        sa.attendance_date,
        sa.status,
        sa.subject_id,
        u.student_id,
        u.first_name,
        u.last_name
      FROM student_attendance sa
      JOIN users u ON sa.user_id = u.id
      WHERE NOT EXISTS (
        SELECT 1 FROM notifications n 
        WHERE n.user_id = sa.user_id 
        AND n.user_type = 'STUDENT' 
        AND n.related_entity_id = sa.id
      )
      ORDER BY sa.attendance_date DESC
      LIMIT 1000
    `);

    console.log(`📊 Found ${attendanceRecords.length} attendance records without student notifications`);

    if (attendanceRecords.length === 0) {
      console.log('✅ All attendance records already have student notifications!');
      return;
    }

    let createdCount = 0;
    let errorCount = 0;

    for (const record of attendanceRecords) {
      try {
        // Create notification title and message
        const title = '📅 Attendance Updated';
        const message = `Your attendance has been updated:

📊 Details:
• 📅 Date: ${record.attendance_date}
• 📚 Subject: ${record.subject_id || 'N/A'}
• ✅ Status: ${record.status}
• 🏷️ Session: LECTURE

You can view your full attendance report in your student dashboard.`;

        // Insert student notification
        await db.query(
          `INSERT INTO notifications 
           (user_id, user_type, target_user_id, title, message, notification_type, related_entity_id, is_read, status, created_at)
           VALUES (?, 'STUDENT', NULL, ?, ?, 'SYSTEM', ?, 0, 'DELIVERED', NOW())`,
          [record.user_id, title, message, record.attendance_id]
        );

        createdCount++;
        
        if (createdCount % 10 === 0) {
          console.log(`✅ Created ${createdCount} notifications...`);
        }
        
      } catch (error) {
        console.error(`❌ Error creating notification for student ${record.student_id}:`, error.message);
        errorCount++;
      }
    }

    console.log(`\n🎉 Summary:`);
    console.log(`✅ Successfully created: ${createdCount} student notifications`);
    console.log(`❌ Failed to create: ${errorCount} notifications`);
    console.log(`📊 Total processed: ${attendanceRecords.length} records`);

    // Verify the results
    const [verification] = await db.query(`
      SELECT COUNT(*) as total_notifications
      FROM notifications 
      WHERE user_type = 'STUDENT' AND notification_type = 'SYSTEM'
    `);

    console.log(`📈 Total student notifications in database: ${verification[0].total_notifications}`);

  } catch (error) {
    console.error('❌ Fatal error:', error.message);
  }
}

// Run the function
createMissingStudentNotifications().then(() => {
  console.log('\n🎯 Script completed!');
  process.exit(0);
}).catch(error => {
  console.error('❌ Script failed:', error);
  process.exit(1);
});
