# Script to create MySQL database and tables
Write-Host "Creating kdu_app database and tables..." -ForegroundColor Cyan

# Save script to temporary file
$sqlScript = @"
CREATE DATABASE IF NOT EXISTS kdu_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE kdu_app;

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
);

CREATE TABLE IF NOT EXISTS email_verifications (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  code VARCHAR(12) NOT NULL,
  expires_at DATETIME NOT NULL,
  used TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Create test users
INSERT IGNORE INTO users (first_name, last_name, name, email, password_hash, role, is_verified) 
VALUES ('Admin', 'User', 'Admin User', 'admin@kdu.ac.lk', 
        '\$2a\$10\$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'ADMIN', 1);
        
INSERT IGNORE INTO users (first_name, last_name, name, email, password_hash, role, is_verified) 
VALUES ('Student', 'User', 'Student User', 'student@kdu.ac.lk', 
        '\$2a\$10\$xtkaQrx5KrI2xWwXBvfISOzio9bvfvY3zRZzplXiDYDz/cL4hcygu', 'STUDENT', 1);
"@

$tempFile = "$PSScriptRoot\temp_mysql_script.sql"
$sqlScript | Out-File -FilePath $tempFile -Encoding utf8

try {
    Write-Host "Attempting to create database tables..." -ForegroundColor Yellow
    
    # Try with empty password first (common for XAMPP)
    Write-Host "Trying with empty password..." -ForegroundColor Gray
    Get-Content $tempFile | mysql -u root
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Successfully created database and tables!" -ForegroundColor Green
    } else {
        Write-Host "Failed with empty password. Please check your MySQL installation." -ForegroundColor Yellow
        Write-Host "If MySQL requires a password, you can manually run these commands:" -ForegroundColor Yellow
        Write-Host "   mysql -u root -p -e `"source temp_mysql_script.sql`"" -ForegroundColor White
    }
} catch {
    Write-Host "Error executing MySQL command: $_" -ForegroundColor Red
    Write-Host "Make sure MySQL is installed and running. See MYSQL-SETUP.md for instructions." -ForegroundColor Yellow
} finally {
    # Clean up temp file
    if (Test-Path $tempFile) {
        Write-Host "SQL script saved to $tempFile for your reference." -ForegroundColor Cyan
    }
}