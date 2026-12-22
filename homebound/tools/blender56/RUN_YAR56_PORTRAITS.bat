@echo off
setlocal
chcp 65001 >nul
cd /d "%~dp0"
echo YAR56 AS3 RC3 neutral portrait batch
echo Enter extracted AS3 folder containing rig\Field.blend and source\pose.py.
set /p "AS3=AS3 folder: "
set "AS3=%AS3:"=%"
if not exist "%AS3%\rig\Field.blend" (echo Missing rig\Field.blend & pause & exit /b 1)
if not exist "%AS3%\source\pose.py" (echo Missing source\pose.py & pause & exit /b 1)
set "BLENDER=blender"
where blender >nul 2>&1
if errorlevel 1 (
 echo Enter full path to blender.exe
 set /p "BLENDER=Blender exe: "
)
set "BLENDER=%BLENDER:"=%"
if not exist "%~dp0OUTPUT" mkdir "%~dp0OUTPUT"
"%BLENDER%" -b "%AS3%\rig\Field.blend" --python-exit-code 1 --python "%~dp0render_portraits.py" -- "%AS3%\source" "%~dp0OUTPUT" > "%~dp0OUTPUT\render.log" 2>&1
if errorlevel 1 (echo FAILED - send OUTPUT\render.log & pause & exit /b 1)
if not exist "%~dp0OUTPUT\YAR56_BLENDER_PORTRAITS_RETURN.zip" (echo Missing return ZIP & pause & exit /b 1)
echo SUCCESS - return OUTPUT\YAR56_BLENDER_PORTRAITS_RETURN.zip
pause
