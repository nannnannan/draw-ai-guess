@echo off
cd /d "%~dp0"
node draw-api.cjs
if errorlevel 1 pause
