@echo off
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Node.js is required for the local launcher. Opening the standard version.
  start "" "%~dp0index.html"
  exit /b
)
node.exe "%~dp0local-game.cjs"
if errorlevel 1 pause
