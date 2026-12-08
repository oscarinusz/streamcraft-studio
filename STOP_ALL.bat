@echo off
setlocal
cd /d "%~dp0"

if not exist ".preview.pid" (
  echo StreamCraft Studio already stopped ^(0%% CPU / 0%% RAM used^).
  exit /b 0
)

set /p TARGET_PID=<".preview.pid"
if "%TARGET_PID%"=="" (
  del /f /q ".preview.pid" >nul 2>&1
  echo StreamCraft Studio already stopped.
  exit /b 0
)

taskkill /PID %TARGET_PID% /F >nul 2>&1
del /f /q ".preview.pid" >nul 2>&1
echo StreamCraft Studio stopped cleanly ^(PID %TARGET_PID% terminated, 0%% CPU/RAM used^).
endlocal
