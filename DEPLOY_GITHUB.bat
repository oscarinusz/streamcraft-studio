@echo off
setlocal
cd /d "%~dp0"

set "GIT_EXE=C:\Users\oscar\.gemini\antigravity\scratch\git\cmd\git.exe"
if not exist "%GIT_EXE%" (
  where git >nul 2>&1
  if errorlevel 1 (
    echo ERROR: Git not found. Please install Git or check path.
    pause
    exit /b 1
  )
  set "GIT_EXE=git"
)

echo ========================================================
echo  StreamCraft Studio - Deploy Public Site to GitHub Pages
echo ========================================================
echo.
echo Checking repository status (paid dist/ ZIPs are excluded by .gitignore)...
"%GIT_EXE%" status -s
echo.
echo Pushing branch "main" to https://github.com/oscarinusz/streamcraft-studio.git ...
echo (If a GitHub sign-in window opens in your browser, approve it once.)
echo.
"%GIT_EXE%" push -u origin main
if errorlevel 1 (
  echo.
  echo Push did not complete. Make sure you signed into GitHub as oscarinusz.
  pause
  exit /b 1
)

echo.
echo ========================================================
echo  SUCCESS! Code pushed to GitHub.
echo  Final 10-second click in GitHub:
echo  1. Open https://github.com/oscarinusz/streamcraft-studio/settings/pages
echo  2. Under "Build and deployment -^> Source", pick "Deploy from a branch"
echo  3. Select Branch: "main" and Folder: "/docs" -^> Save
echo  Live URL in ~60s: https://oscarinusz.github.io/streamcraft-studio/
echo ========================================================
pause
endlocal
