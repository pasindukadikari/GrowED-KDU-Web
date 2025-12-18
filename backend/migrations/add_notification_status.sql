-- Select the database
USE growed_kdu;

-- Remove foreign key constraint to allow different user types
ALTER TABLE notifications DROP FOREIGN KEY notifications_ibfk_1;

-- Add status column to notifications table for better tracking
ALTER TABLE notifications 
ADD COLUMN status ENUM('PENDING', 'DELIVERED', 'READ', 'FAILED') DEFAULT 'PENDING' AFTER is_read,
ADD COLUMN user_type ENUM('STUDENT', 'ADMIN', 'COUNSELOR', 'LECTURER') DEFAULT 'STUDENT' AFTER user_id,
ADD COLUMN target_user_id bigint DEFAULT NULL AFTER user_type;

-- Update existing notifications to have proper status
UPDATE notifications SET status = 'DELIVERED' WHERE is_read = 0;
UPDATE notifications SET status = 'READ' WHERE is_read = 1;

-- Add indexes for better performance
ALTER TABLE notifications 
ADD INDEX idx_status (status),
ADD INDEX idx_user_type (user_type),
ADD INDEX idx_target_user_id (target_user_id),
ADD INDEX idx_user_type_status (user_type, status);
