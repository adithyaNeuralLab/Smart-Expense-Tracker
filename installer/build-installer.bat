@echo off
setlocal
cd /d "%~dp0.."
echo Installing dependencies...
call npm install || exit /b 1
call npm --prefix server install || exit /b 1
echo Building Smart Expense Tracker Windows Installer (.exe)...
call npm run dist:win || exit /b 1
echo.
echo Build complete! Output is in the installer\ folder.
pause
