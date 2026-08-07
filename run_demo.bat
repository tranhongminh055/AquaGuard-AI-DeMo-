@echo off
title AquaGuard Real-Time System Launcher
echo ===================================================
echo   KHOI DONG HE THONG AQUAGUARD AI REAL-TIME DEMO
echo ===================================================

echo [1/3] Dang khoi dong AI Service (Python FastAPI)...
start "AquaGuard AI Service" cmd /k "cd ai_service && call venv\Scripts\activate && uvicorn main:app --host 0.0.0.0 --port 8000 --reload"

timeout /t 3 >nul

echo [2/3] Dang khoi dong Backend (Spring Boot)...
start "AquaGuard Spring Boot" cmd /k "cd backend_springboot && mvn spring-boot:run"

timeout /t 2 >nul

echo [3/3] Dang khoi dong Frontend Web Dashboard (React/Vite)...
start "AquaGuard Web Dashboard" cmd /k "cd frontend_web && npm run dev"

echo.
echo ===================================================
echo HOAN TAT! DICH VU HE THONG DA SAN SANG!
echo Note: Mach ESP32 / Wokwi Simulator la NGUON DU LIEU IOT DUY NHAT.
echo Web Dashboard URL: http://localhost:5173
echo AI Service URL:    http://localhost:8000
echo Backend API URL:   http://localhost:8080/api/dashboard
echo ===================================================
