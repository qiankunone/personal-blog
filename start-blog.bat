@echo off
chcp 65001 >nul
cd /d "%~dp0"
title Blog Launcher

echo.
echo ============================================
echo   Blog Services Launcher
echo ============================================
echo.
echo   Starting two services in separate windows...
echo.
echo   [1] Content Admin : http://127.0.0.1:3001
echo   [2] Blog Preview  : http://127.0.0.1:5180
echo.
echo   Close either window to stop that service.
echo   This window can be closed safely.
echo.
echo ============================================
echo.

start "Blog Admin (3001)" cmd /k "npm run admin"
start "Blog Preview (5180)" cmd /k "npm run dev -- --host 127.0.0.1 --port 5180"

echo Services launched. You may close this window.
pause
