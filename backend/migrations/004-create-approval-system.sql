-- Migration: Create Approval System
-- Description: Add approval workflow for lecturers, counselors, and admins

-- Create approval requests table
CREATE TABLE IF NOT EXISTS `approval_requests` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `request_type` enum('LECTURER','COUNSELOR','ADMIN') NOT NULL,
  `user_id` bigint NOT NULL,
  `requested_by` bigint NOT NULL COMMENT 'Admin who made the request',
  `status` enum('PENDING','APPROVED','REJECTED') NOT NULL DEFAULT 'PENDING',
  `approved_by` bigint DEFAULT NULL COMMENT 'Admin who approved/rejected',
  `approved_at` timestamp NULL DEFAULT NULL,
  `rejection_reason` text,
  `request_data` json DEFAULT NULL COMMENT 'Store request details',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_request_type` (`request_type`),
  KEY `idx_status` (`status`),
  KEY `idx_requested_by` (`requested_by`),
  KEY `idx_approved_by` (`approved_by`),
  KEY `idx_created_at` (`created_at`),
  CONSTRAINT `approval_requests_ibfk_1` FOREIGN KEY (`requested_by`) REFERENCES `admin_users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approval_requests_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Add approval status to lecturers table
ALTER TABLE `lecturers` 
ADD COLUMN `is_approved` tinyint(1) DEFAULT '0' COMMENT '0=pending, 1=approved',
ADD COLUMN `approved_by` bigint DEFAULT NULL COMMENT 'Admin who approved',
ADD COLUMN `approved_at` timestamp NULL DEFAULT NULL,
ADD COLUMN `approval_request_id` bigint DEFAULT NULL,
ADD KEY `idx_approved` (`is_approved`),
ADD KEY `idx_approved_by` (`approved_by`),
ADD CONSTRAINT `lecturers_ibfk_1` FOREIGN KEY (`approved_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL,
ADD CONSTRAINT `lecturers_ibfk_2` FOREIGN KEY (`approval_request_id`) REFERENCES `approval_requests` (`id`) ON DELETE SET NULL;

-- Add approval status to counselors table
ALTER TABLE `counselors` 
ADD COLUMN `is_approved` tinyint(1) DEFAULT '0' COMMENT '0=pending, 1=approved',
ADD COLUMN `approved_by` bigint DEFAULT NULL COMMENT 'Admin who approved',
ADD COLUMN `approved_at` timestamp NULL DEFAULT NULL,
ADD COLUMN `approval_request_id` bigint DEFAULT NULL,
ADD KEY `idx_approved` (`is_approved`),
ADD KEY `idx_approved_by` (`approved_by`),
ADD CONSTRAINT `counselors_ibfk_2` FOREIGN KEY (`approved_by`) REFERENCES `admin_users` (`id`) ON DELETE SET NULL,
ADD CONSTRAINT `counselors_ibfk_3` FOREIGN KEY (`approval_request_id`) REFERENCES `approval_requests` (`id`) ON DELETE SET NULL;

-- Update existing lecturers to be approved (since they're currently active)
UPDATE `lecturers` SET `is_approved` = 1 WHERE `is_active` = 1;

-- Update existing counselors to be approved (since they're currently active)
UPDATE `counselors` SET `is_approved` = 1 WHERE `is_active` = 1;

-- Create approval activity log table
CREATE TABLE IF NOT EXISTS `approval_activity_log` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `approval_request_id` bigint NOT NULL,
  `action` enum('CREATED','APPROVED','REJECTED','MODIFIED') NOT NULL,
  `performed_by` bigint NOT NULL COMMENT 'Admin who performed the action',
  `previous_status` enum('PENDING','APPROVED','REJECTED') DEFAULT NULL,
  `new_status` enum('PENDING','APPROVED','REJECTED') DEFAULT NULL,
  `notes` text,
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_approval_request` (`approval_request_id`),
  KEY `idx_action` (`action`),
  KEY `idx_performed_by` (`performed_by`),
  CONSTRAINT `approval_activity_log_ibfk_1` FOREIGN KEY (`approval_request_id`) REFERENCES `approval_requests` (`id`) ON DELETE CASCADE,
  CONSTRAINT `approval_activity_log_ibfk_2` FOREIGN KEY (`performed_by`) REFERENCES `admin_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Create view for pending approvals
CREATE OR REPLACE VIEW `vw_pending_approvals` AS
SELECT 
  ar.id as request_id,
  ar.request_type,
  ar.status,
  ar.created_at as requested_at,
  ar.request_data,
  requested_by.username as requested_by_username,
  requested_by.email as requested_by_email,
  
  -- Lecturer specific data
  CASE 
    WHEN ar.request_type = 'LECTURER' THEN
      JSON_OBJECT(
        'id', l.id,
        'name', l.name,
        'email', l.email,
        'phone', l.phone,
        'department', l.department,
        'specialization', l.specialization
      )
    WHEN ar.request_type = 'COUNSELOR' THEN
      JSON_OBJECT(
        'id', c.id,
        'name', CONCAT(c.first_name, ' ', c.last_name),
        'email', c.email,
        'phone', c.phone,
        'specialization', c.specialization,
        'qualification', c.qualification,
        'experience_years', c.experience_years
      )
    WHEN ar.request_type = 'ADMIN' THEN
      JSON_OBJECT(
        'id', au.id,
        'username', au.username,
        'email', au.email,
        'first_name', au.first_name,
        'last_name', au.last_name,
        'role', au.role
      )
  END as user_data
  
FROM approval_requests ar
LEFT JOIN admin_users requested_by ON ar.requested_by = requested_by.id
LEFT JOIN lecturers l ON ar.request_type = 'LECTURER' AND ar.user_id = l.id
LEFT JOIN counselors c ON ar.request_type = 'COUNSELOR' AND ar.user_id = c.id
LEFT JOIN admin_users au ON ar.request_type = 'ADMIN' AND ar.user_id = au.id
WHERE ar.status = 'PENDING'
ORDER BY ar.created_at DESC;

-- Create view for approval statistics
CREATE OR REPLACE VIEW `vw_approval_stats` AS
SELECT 
  'LECTURER' as user_type,
  COUNT(*) as total_users,
  SUM(CASE WHEN is_approved = 1 THEN 1 ELSE 0 END) as approved_count,
  SUM(CASE WHEN is_approved = 0 THEN 1 ELSE 0 END) as pending_count,
  SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive_count
FROM lecturers
UNION ALL
SELECT 
  'COUNSELOR' as user_type,
  COUNT(*) as total_users,
  SUM(CASE WHEN is_approved = 1 THEN 1 ELSE 0 END) as approved_count,
  SUM(CASE WHEN is_approved = 0 THEN 1 ELSE 0 END) as pending_count,
  SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive_count
FROM counselors
UNION ALL
SELECT 
  'ADMIN' as user_type,
  COUNT(*) as total_users,
  SUM(CASE WHEN is_active = 1 THEN 1 ELSE 0 END) as approved_count,
  0 as pending_count,
  SUM(CASE WHEN is_active = 0 THEN 1 ELSE 0 END) as inactive_count
FROM admin_users;
