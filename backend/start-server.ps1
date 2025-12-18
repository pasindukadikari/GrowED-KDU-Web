# Stop any running servers
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force

# Set up directory
Set-Location -Path $PSScriptRoot

# Run database migrations if MySQL is installed
Write-Host "Attempting database migrations (this will create necessary tables if MySQL is installed)..." -ForegroundColor Cyan
try {
    # Attempt to run migrations
    npm run migrate
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Database migrations completed successfully!" -ForegroundColor Green
    } else {
        Write-Host "Database migrations failed. Continuing with mock database..." -ForegroundColor Yellow
    }
} catch {
    Write-Host "Error running migrations: $_" -ForegroundColor Red
    Write-Host "Continuing with mock database..." -ForegroundColor Yellow
}

# Start the server
Write-Host "Starting server..." -ForegroundColor Cyan
node server.js