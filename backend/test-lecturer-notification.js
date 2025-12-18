// Test script for lecturer notification system
import { createNotification, USER_TYPES } from './utils/notificationService.js';

const testLecturerNotification = async () => {
  console.log('🧪 Testing lecturer notification system...');
  
  try {
    // Simulate creating a notification for a lecturer (using lecturer ID = 1 for testing)
    const lecturerId = 1;
    
    const title = '📚 New Resource Added Successfully';
    const message = 'Your study material "Test Resource" has been successfully added to the system. Students can now access this PDF resource.';
    
    const notificationId = await createNotification(
      lecturerId,
      USER_TYPES.LECTURER,
      title,
      message,
      'SYSTEM',
      123 // Example study material ID
    );
    
    console.log(`✅ Test notification created with ID: ${notificationId}`);
    console.log('🎉 Notification system test completed successfully!');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

// Run the test
testLecturerNotification();
