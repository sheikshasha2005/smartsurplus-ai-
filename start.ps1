# SmartSurplus AI PowerShell Startup Script
$env:Path = "$env:LOCALAPPDATA\Programs\nodejs;$env:Path"

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "  Starting SmartSurplus AI Platform" -ForegroundColor Green
Write-Host "========================================================" -ForegroundColor Cyan

Write-Host "1. Starting FastAPI AI Microservice (Port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'ai-service'; python -m uvicorn main:app --reload --port 8000"

Start-Sleep -Seconds 2

Write-Host "2. Starting Express Backend Server (Port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$env:LOCALAPPDATA\Programs\nodejs;' + `$env:Path; cd 'backend'; node src/server.js"

Start-Sleep -Seconds 2

Write-Host "3. Starting React Vite Frontend (Port 3000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:Path = '$env:LOCALAPPDATA\Programs\nodejs;' + `$env:Path; cd 'frontend'; npm run dev"

Write-Host "`nAll 3 services launched successfully!" -ForegroundColor Green
Write-Host "Frontend:  http://localhost:3000" -ForegroundColor Cyan
Write-Host "Backend:   http://localhost:5000/api/health" -ForegroundColor Cyan
Write-Host "AI API:    http://localhost:8000/docs" -ForegroundColor Cyan
