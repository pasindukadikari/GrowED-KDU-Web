import { 
  notifyAttendanceAdded, 
  getAttendanceNotifications,
  USER_TYPES 
} from './utils/notificationService.js';

async function testNotificationFix() {
  console.log('🧪 Testing notification fix...\n');

  try {
    // Test 1: Create attendance added notification
    console.log('📝 Test 1: Creating attendance added notification...');
    await notifyAttendanceAdded({
      date: '2025-11-28',
      studentCount: 5,
      subject: 'IT11012'
    }, 1, USER_TYPES.ADMIN);
    console.log('✅ Attendance added notification created successfully\n');

    // Test 2: Retrieve attendance notifications
    console.log('📊 Test 2: Retrieving attendance notifications...');
    const notifications = await getAttendanceNotifications(1, USER_TYPES.ADMIN, 5);
    console.log(`✅ Found ${notifications.length} attendance notifications:`);
    
    notifications.forEach((notif, index) => {
      console.log(`   ${index + 1}. ${notif.title}`);
      console.log(`      Type: ${notif.notification_type}`);
      console.log(`      Created: ${new Date(notif.created_at).toLocaleString()}`);
      console.log('');
    });

    console.log('🎉 Notification fix test completed successfully!');
    console.log('📋 The attendance notifications should now appear in the admin dashboard.');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.error('Full error:', error);
  }
}

testNotificationFix();
