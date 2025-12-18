-- Create tables for the signup + verification flow in the kdu_app database
USE kdu_app;

-- Create users table if it doesn't exist
CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  first_name VARCHAR(120) NOT NULL,
  last_name VARCHAR(120) NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(60),
  faculty VARCHAR(80),
  department VARCHAR(120),
  password_hash VARCHAR(255) NOT NULL,
  role VARCHAR(60) NOT NULL,
  is_verified TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create email_verifications table if it doesn't exist
CREATE TABLE IF NOT EXISTS email_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  code VARCHAR(12) NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Create test users for development
INSERT IGNORE INTO users (first_name, last_name, name, email, password_hash, role, is_verified)
VALUES
  ('Admin', 'User', 'Admin User', 'admin@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'ADMIN', 1),
  ('Student', 'User', 'Student User', 'student@kdu.ac.lk', '$2a$10$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'STUDENT', 1);