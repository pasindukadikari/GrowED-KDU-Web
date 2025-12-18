-- Add password fields to counselors and lecturers tables

ALTER TABLE counselors 
ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu' AFTER email;

ALTER TABLE lecturers 
ADD COLUMN password VARCHAR(255) NOT NULL DEFAULT '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu' AFTER email;

-- Update existing counselors with a default password
UPDATE counselors SET password = '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu' WHERE password IS NULL OR password = '';

-- Update existing lecturers with a default password
UPDATE lecturers SET password = '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu' WHERE password IS NULL OR password = '';