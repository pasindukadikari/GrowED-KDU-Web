# Start both frontend and backend services
Write-Host "Starting backend server..." -ForegroundColor Green
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd 'D:\figma-wireframe-starter\figma-wireframe-starter\server'; node index.js"

Start-Sleep -Seconds 3

Write-Host "Starting frontend server..." -ForegroundColor Green
Start-Process -FilePath "powershell" -ArgumentList "-NoExit", "-Command", "cd 'D:\figma-wireframe-starter\figma-wireframe-starter'; npm run dev"

Write-Host "Both services starting..." -ForegroundColor Yellow
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Cyan
Write-Host "Backend: http://localhost:4000" -ForegroundColor Cyan