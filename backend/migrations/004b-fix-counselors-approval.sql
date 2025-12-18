-- Fix counselors approval status after safe mode error
-- First disable safe mode temporarily
SET SQL_SAFE_UPDATES = 0;

-- Update existing counselors to be approved
UPDATE `counselors` SET `is_approved` = 1 WHERE `is_active` = 1;

-- Re-enable safe mode
SET SQL_SAFE_UPDATES = 1;
