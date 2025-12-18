-- Test approval request creation
-- This creates a sample approval request for testing

-- First, get an admin user ID to use as requested_by
-- (You'll need to replace 1 with an actual admin ID from your database)

-- Create a test approval request for a new lecturer (assuming lecturer ID 10 exists)
INSERT INTO approval_requests (
  request_type, 
  user_id, 
  requested_by, 
  status, 
  request_data
) VALUES (
  'LECTURER',
  10,  -- Replace with actual lecturer ID
  1,   -- Replace with actual admin ID who made the request
  'PENDING',
  JSON_OBJECT(
    'name', 'Test Lecturer',
    'email', 'test@kdu.edu',
    'phone', '1234567890',
    'department', 'Computer Science',
    'specialization', 'Software Engineering'
  )
);

-- Create a test approval request for a new counselor (assuming counselor ID 3 exists)
INSERT INTO approval_requests (
  request_type, 
  user_id, 
  requested_by, 
  status, 
  request_data
) VALUES (
  'COUNSELOR',
  3,   -- Replace with actual counselor ID
  1,   -- Replace with actual admin ID who made the request
  'PENDING',
  JSON_OBJECT(
    'name', 'Test Counselor',
    'email', 'counselor@kdu.edu',
    'phone', '0987654321',
    'specialization', 'Career Guidance',
    'qualification', 'MSc Counseling',
    'experience_years', 5
  )
);
