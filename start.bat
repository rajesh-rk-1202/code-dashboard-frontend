@echo off
REM One-click launcher for the Code Dashboard frontend.
REM Installs dependencies on first run, then starts the Next.js dev server.

cd /d "%~dp0"

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

npm run dev
pause
