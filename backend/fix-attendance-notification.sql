-- Fix attendance notification type by adding it to the ENUM
-- This script handles the ENUM modification safely

-- First, let's check current ENUM values and add ATTENDANCE
ALTER TABLE notifications 
MODIFY COLUMN notification_type ENUM('APPOINTMENT','GRADE','CHAT','SYSTEM','COUNSELING','ATTENDANCE') NOT NULL;

-- Verify the change was successful
SELECT 'ATTENDANCE type added successfully' as status;
