@echo off
setlocal
cd /d "%~dp0"

if not exist "docs\index.html" (
  echo Building StreamCraft Studio first...
  call node scripts\build.mjs
)

if exist ".preview.pid" (
  echo Cleaning up stale preview process if any...
  call "%~dp0STOP_ALL.bat" >nul
)

echo Starting StreamCraft Studio local preview on http://127.0.0.1:4173 ...
start "StreamCraft Local Preview" /MIN cmd /c "node scripts\preview-server.mjs"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:4173"
echo Preview launched. Double-click STOP_ALL.bat anytime to stop it immediately.
endlocal
