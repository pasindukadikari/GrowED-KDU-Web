-- Insert test approval requests
INSERT INTO approval_requests (request_type, user_id, requested_by, status, request_data) VALUES
('LECTURER', 1, 1, 'PENDING', '{"name": "John Doe", "email": "john@example.com", "department": "Computer Science"}'),
('COUNSELOR', 1, 1, 'PENDING', '{"first_name": "Jane", "last_name": "Smith", "email": "jane@example.com"}'),
('LECTURER', 2, 1, 'APPROVED', '{"name": "Mike Johnson", "email": "mike@example.com", "department": "Mathematics"}'),
('COUNSELOR', 2, 1, 'REJECTED', '{"first_name": "Sarah", "last_name": "Wilson", "email": "sarah@example.com"}');

-- Check the inserted data
SELECT * FROM approval_requests;
