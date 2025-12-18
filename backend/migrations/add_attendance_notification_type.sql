-- Add ATTENDANCE notification type to notifications table
-- This migration adds support for attendance-specific notifications

ALTER TABLE notifications 
MODIFY COLUMN notification_type ENUM('APPOINTMENT','GRADE','CHAT','SYSTEM','COUNSELING','ATTENDANCE') NOT NULL;

-- Add index for better performance on attendance notifications
CREATE INDEX idx_notifications_attendance_type ON notifications(notification_type);

-- Add index for admin attendance notifications
CREATE INDEX idx_admin_attendance_notifications ON notifications(user_type, target_user_id, notification_type) 
WHERE user_type = 'ADMIN' AND notification_type = 'ATTENDANCE';

-- Update existing attendance-related notifications to use ATTENDANCE type
UPDATE notifications 
SET notification_type = 'ATTENDANCE' 
WHERE notification_type = 'SYSTEM' 
AND (title LIKE '%Attendance%' OR title LIKE '%attendance%' OR message LIKE '%attendance%');
