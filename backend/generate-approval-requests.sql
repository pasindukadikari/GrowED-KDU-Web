-- Generate approval requests for existing unapproved users
-- This creates approval_requests entries for lecturers and counselors who have is_approved = 0

-- First, let's see what users exist
SELECT 'LECTURERS' as table_name, id, name, email, is_approved, is_active FROM lecturers;
SELECT 'COUNSELORS' as table_name, id, first_name, last_name, email, is_approved, is_active FROM counselors;
SELECT 'ADMIN_USERS' as table_name, id, full_name, email FROM admin_users;

-- Generate approval requests for unapproved lecturers
INSERT INTO approval_requests (request_type, user_id, requested_by, status, request_data, created_at, updated_at)
SELECT 
  'LECTURER',
  l.id,
  1, -- admin user ID who creates the request
  'PENDING',
  JSON_OBJECT(
    'name', l.name,
    'email', l.email,
    'department', l.department,
    'specialization', l.specialization
  ),
  NOW(),
  NOW()
FROM lecturers l
WHERE l.is_approved = 0
AND NOT EXISTS (
  SELECT 1 FROM approval_requests ar 
  WHERE ar.request_type = 'LECTURER' 
  AND ar.user_id = l.id
  AND ar.status IN ('PENDING', 'APPROVED', 'REJECTED')
);

-- Generate approval requests for unapproved counselors
INSERT INTO approval_requests (request_type, user_id, requested_by, status, request_data, created_at, updated_at)
SELECT 
  'COUNSELOR',
  c.id,
  1, -- admin user ID who creates the request
  'PENDING',
  JSON_OBJECT(
    'first_name', c.first_name,
    'last_name', c.last_name,
    'email', c.email,
    'specialization', c.specialization
  ),
  NOW(),
  NOW()
FROM counselors c
WHERE c.is_approved = 0
AND NOT EXISTS (
  SELECT 1 FROM approval_requests ar 
  WHERE ar.request_type = 'COUNSELOR' 
  AND ar.user_id = c.id
  AND ar.status IN ('PENDING', 'APPROVED', 'REJECTED')
);

-- Check the results
SELECT * FROM approval_requests;
