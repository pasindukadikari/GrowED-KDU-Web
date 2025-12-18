-- Fix user_id column constraint to allow NULL for non-student users
USE growed_kdu;

-- Make user_id column nullable to allow non-student users
ALTER TABLE notifications MODIFY COLUMN user_id bigint DEFAULT NULL;

-- Verify the change
DESCRIBE notifications;
