@echo off
setlocal
cd /d "%~dp0"
title An Old Longing 2014 - Yerel Onizleme
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js bulunamadi. Node.js 18 veya ustunu kurup tekrar deneyin.
  pause
  exit /b 1
)
start "An Old Longing 2014 - Sunucu" cmd /k "npm run dev"
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173/"
exit /b 0
