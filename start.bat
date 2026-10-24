@echo off
title SmartSurplus AI Platform Launcher
echo ========================================================
echo   Starting SmartSurplus AI Platform
echo ========================================================
echo.

set PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%

echo 1. Launching FastAPI AI Microservice (Port 8000)...
start "SmartSurplus - AI Service" cmd /k "cd ai-service && python -m uvicorn main:app --reload --port 8000"

timeout /t 2 /nobreak >nul

echo 2. Launching Express Backend Server (Port 5000)...
start "SmartSurplus - Backend" cmd /k "cd backend && node src/server.js"

timeout /t 2 /nobreak >nul

echo 3. Launching React Vite Frontend (Port 3000)...
start "SmartSurplus - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================================
echo   All 3 services are launching in separate windows!
echo   - AI Service:   http://localhost:8000
echo   - Backend API:  http://localhost:5000/api/health
echo   - Frontend Web: http://localhost:3000
echo ========================================================
pause
