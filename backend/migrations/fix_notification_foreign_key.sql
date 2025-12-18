-- Fix foreign key constraint for notifications table
USE growed_kdu;

-- Remove foreign key constraint to allow different user types
ALTER TABLE notifications DROP FOREIGN KEY notifications_ibfk_1;

-- Verify the columns exist (they should already exist from previous migration)
DESCRIBE notifications;
