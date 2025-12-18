// Test attendance notifications through the API
// This should be run when the server is running

async function testApiNotifications() {
  console.log('🧪 Testing attendance notifications through API...\n');

  try {
    const API_BASE = 'http://localhost:4001';
    
    // Test 1: Check if server is running
    console.log('🔍 Checking if server is running...');
    const response = await fetch(`${API_BASE}/api/admin/notifications/recent?limit=5`);
    
    if (!response.ok) {
      throw new Error(`Server returned ${response.status}: ${response.statusText}`);
    }
    
    const data = await response.json();
    console.log('✅ Server is running and responding');
    console.log(`📊 Found ${data.notifications?.length || 0} recent notifications\n`);
    
    // Test 2: Check attendance-specific notifications
    console.log('📊 Testing attendance notifications endpoint...');
    const attendanceResponse = await fetch(`${API_BASE}/api/admin/notifications/attendance?limit=5`);
    
    if (attendanceResponse.ok) {
      const attendanceData = await attendanceResponse.json();
      console.log(`✅ Found ${attendanceData.notifications?.length || 0} attendance notifications:`);
      
      attendanceData.notifications?.forEach((notif, index) => {
        console.log(`   ${index + 1}. ${notif.title}`);
        console.log(`      Created: ${new Date(notif.created_at).toLocaleString()}`);
        console.log('');
      });
    } else {
      console.log('⚠️ Attendance endpoint not available (this is expected if server is not updated yet)');
    }
    
    // Test 3: Check unread count
    console.log('🔔 Testing unread count...');
    const unreadResponse = await fetch(`${API_BASE}/api/admin/notifications/unread`);
    
    if (unreadResponse.ok) {
      const unreadData = await unreadResponse.json();
      console.log(`✅ Unread notification count: ${unreadData.unreadCount}`);
    }
    
    console.log('\n🎉 API notification test completed!');
    console.log('📋 If you see notifications above, the system is working correctly.');
    
  } catch (error) {
    console.error('❌ API test failed:', error.message);
    console.log('\n💡 Make sure the backend server is running on http://localhost:4001');
    console.log('   Run: npm start or node server.js');
  }
}

testApiNotifications();
