-- Fix the created_by foreign key constraint to allow both admin_users and counselors
-- First drop the existing foreign key constraint
ALTER TABLE counseling_resources DROP FOREIGN KEY counseling_resources_ibfk_1;

-- Remove the foreign key constraint entirely to allow any user ID
-- This will allow created_by to reference users from any table (admin_users, counselors, etc.)
ALTER TABLE counseling_resources MODIFY COLUMN created_by bigint NULL;
