@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 play.py
) else (
  where python >nul 2>&1
  if errorlevel 1 (
    echo Python 3 is required for this optional launcher.
    echo Alternatively open index.html in your browser or use a private static host.
  ) else (
    python play.py
  )
)
pause
