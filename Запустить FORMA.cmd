@echo off
setlocal
cd /d "%~dp0"
set NEXT_TELEMETRY_DISABLED=1
node.exe launch.cjs
if errorlevel 1 pause
