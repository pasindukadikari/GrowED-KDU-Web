-- Generate approval requests for unapproved counselors
INSERT INTO approval_requests (request_type, user_id, requested_by, status, request_data, created_at, updated_at)
SELECT 
  'COUNSELOR',
  c.id,
  4, -- superadmin ID who creates the request
  'PENDING',
  JSON_OBJECT(
    'first_name', c.first_name,
    'last_name', c.last_name,
    'email', c.email,
    'specialization', c.specialization,
    'qualification', c.qualification,
    'experience_years', c.experience_years,
    'phone', c.phone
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

-- Also check which counselors need approval
SELECT id, first_name, last_name, email, is_approved FROM counselors WHERE is_approved = 0;
