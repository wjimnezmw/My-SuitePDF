@echo off
cd /d "%~dp0"
net session >nul 2>&1
if errorlevel 1 (
  echo Se necesitan permisos de administrador para instalar el servicio.
  powershell -NoProfile -Command "Start-Process -FilePath '%~f0' -Verb RunAs"
  exit /b
)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0instalar.ps1"
echo.
pause
