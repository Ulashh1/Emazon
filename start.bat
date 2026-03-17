@echo off
title Emozon Starter

echo Starting Emozon Application...
echo ============================

:: Frontend'i başlat
echo Starting Frontend Server...
cd frontend
echo Current directory: %CD%

:: Node modüllerini kontrol et ve yükle
if not exist node_modules (
    echo Installing npm packages...
    call npm install
    if errorlevel 1 (
        echo Error: Failed to install npm packages
        pause
        exit /b 1
    )
)

:: Frontend development sunucusunu başlat
echo Starting Vite dev server...
start cmd /k "title Emozon Frontend && npm run dev"
if errorlevel 1 (
    echo Error: Failed to start Vite dev server
    pause
    exit /b 1
)

echo ============================
echo Emozon is running!
echo Frontend: http://localhost:5174
echo Backend: Firebase (Cloud)
echo Database: Firestore (Cloud)
echo ============================
echo.
echo Press any key to close the server...
pause

:: Frontend sunucusunu kapat
echo Shutting down server...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq Emozon Frontend"
exit /b 0 