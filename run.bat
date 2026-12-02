@echo off
REM Human vs Bot demo launcher for Windows. Double-click this file.
cd /d "%~dp0src"
set PY=
python --version >nul 2>&1 && set PY=python
if not defined PY py --version >nul 2>&1 && set PY=py
if not defined PY (
  echo Python not found. Opening the demo straight from the file instead.
  start "" "index.html"
  exit /b 0
)
echo ----------------------------------------------
echo  Human vs Bot demo is running
echo  Open: http://localhost:8000
echo  Stop: close this window or press Ctrl+C
echo ----------------------------------------------
start "" "http://localhost:8000"
%PY% -m http.server 8000 --bind 127.0.0.1
if errorlevel 1 (
  echo Port 8000 is busy. Opening the demo straight from the file instead.
  start "" "index.html"
  pause
)
