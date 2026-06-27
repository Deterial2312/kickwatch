@echo off
title JARVIS — KickWatch
cd /d E:\Kick\jarvis
echo.
echo  Launching JARVIS v2...
echo.
if not exist node_modules (
  echo  First run — installing dependencies. This takes ~2 minutes.
  echo.
  npm install
)

:: Start the file watcher server in background
echo  Starting file watcher...
start /B "JARVIS Watcher" node server.js

:: Small delay to let the server start
timeout /t 1 /nobreak >nul

:: Launch Electron
npm start
