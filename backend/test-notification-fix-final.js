// Test the notification fix by checking the API endpoints
// Run this after restarting the backend server

async function testNotificationFix() {
  console.log('🧪 Testing notification API fix...\n');

  try {
    const API_BASE = 'http://localhost:4001';
    
    // Test 1: Check unread count
    console.log('🔔 Testing unread count...');
    const unreadResponse = await fetch(`${API_BASE}/api/admin/notifications/unread`);
    
    if (unreadResponse.ok) {
      const unreadData = await unreadResponse.json();
      console.log(`✅ Unread count: ${unreadData.unreadCount}`);
    } else {
      console.log('❌ Unread count endpoint failed:', unreadResponse.status);
    }
    
    // Test 2: Check recent notifications
    console.log('\n📬 Testing recent notifications...');
    const recentResponse = await fetch(`${API_BASE}/api/admin/notifications/recent?limit=5`);
    
    if (recentResponse.ok) {
      const recentData = await recentResponse.json();
      console.log(`✅ Found ${recentData.notifications?.length || 0} recent notifications:`);
      
      recentData.notifications?.forEach((notif, index) => {
        console.log(`   ${index + 1}. ${notif.title}`);
        console.log(`      Type: ${notif.notification_type}`);
        console.log(`      Created: ${new Date(notif.created_at).toLocaleString()}`);
        console.log(`      Status: ${notif.status}`);
        console.log('');
      });
    } else {
      console.log('❌ Recent notifications endpoint failed:', recentResponse.status);
    }
    
    console.log('\n🎉 API test completed!');
    console.log('📋 If you see notifications above, the frontend should now display them.');
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on http://localhost:4001');
    console.log('   Restart the server after applying the fixes.');
  }
}

testNotificationFix();
