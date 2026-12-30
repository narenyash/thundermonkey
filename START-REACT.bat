@echo off
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js is not installed. Get the LTS version from https://nodejs.org then run this file again.
  pause
  exit /b
)
if not exist node_modules call npm install
call npm run dev -- --open
pause
