@echo off
echo Starting KickWatch dev server...
cd /d E:\Kick\frontend

:: Try common Node.js install locations
if exist "C:\Program Files\nodejs\npx.cmd" (
    set NPX="C:\Program Files\nodejs\npx.cmd"
) else if exist "%APPDATA%\npm\npx.cmd" (
    set NPX="%APPDATA%\npm\npx.cmd"
) else (
    set NPX=npx
)

start "KickWatch Dev" cmd /k "%NPX% next dev --port 3000"
echo Waiting for server to start...
timeout /t 6 /nobreak >nul
start "" "http://localhost:3000"
echo Done. Check your browser.
pause
