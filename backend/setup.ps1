# Setup Script for GrowED KDU App
Write-Host "Setting up GrowED KDU App..." -ForegroundColor Cyan

# Check for Node.js
try {
    $nodeVersion = node -v
    Write-Host "Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "Error: Node.js not found. Please install Node.js before continuing." -ForegroundColor Red
    exit 1
}

# Install frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Cyan
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error installing frontend dependencies. Please check the errors above." -ForegroundColor Red
    exit 1
}

# Install backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Cyan
Set-Location -Path "$PSScriptRoot\server"
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "Error installing backend dependencies. Please check the errors above." -ForegroundColor Red
    exit 1
}
Set-Location -Path "$PSScriptRoot"

# Create .env files if they don't exist
if (-not (Test-Path .env)) {
    Write-Host "Creating .env file from template..." -ForegroundColor Cyan
    Copy-Item .env.example .env
}

if (-not (Test-Path server/.env)) {
    Write-Host "Creating server/.env file from template..." -ForegroundColor Cyan
    Copy-Item server/.env.example server/.env
}

Write-Host @"

✅ Setup Complete!

To start the application:

1. Make sure MySQL is installed and running (see MYSQL-SETUP.md)

2. Start the backend server:
   cd server
   .\start-server.ps1

3. In a new terminal, start the frontend:
   npm run dev

4. Open http://localhost:5173 in your browser

"@ -ForegroundColor Green