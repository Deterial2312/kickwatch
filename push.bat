@echo off
cd /d E:\Kick
del /f .git\index.lock 2>nul
del /f .git\HEAD.lock 2>nul
git add frontend/app/sign-in/
git add frontend/app/sign-up/
git add frontend/app/upload/page.tsx
git commit -m "Fix auth pages + redesign upload: Video/Short tabs, full hashtag system"
git push origin main
echo.
echo Done! Press any key to close.
pause
