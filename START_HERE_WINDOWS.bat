@echo off
setlocal
cd /d "%~dp0"
title From Pixel to Places - Original Design, ChatGPT Handoff
where node >nul 2>nul
if errorlevel 1 (
 echo Node.js LTS is required. Install it from https://nodejs.org/ then rerun.
 pause
 exit /b 1
)
if not exist node_modules\ (
 echo Installing the application packages. An internet connection is required the first time.
 call npm install
 if errorlevel 1 (
  echo Unable to install dependencies. Please check your internet connection.
  pause
  exit /b 1
 )
)
echo Opening the original From Pixel to Places interface at http://localhost:3000
start "" "http://localhost:3000"
call npm run dev
pause
