@echo off
setlocal
cd /d "%~dp0.."
if not exist "logs" mkdir "logs"

for /f "usebackq tokens=1,* delims==" %%A in ("%~dp0puertos.env") do (
  if not "%%A"=="" set "%%A=%%B"
)
if not defined SUITE_PORT set SUITE_PORT=8080
if not defined SUITE_TLS_PORT set SUITE_TLS_PORT=8443

set "NODE_EXE="
where node >nul 2>&1 && for /f "delims=" %%I in ('where node') do if not defined NODE_EXE set "NODE_EXE=%%I"
if not defined NODE_EXE if exist "%ProgramFiles%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles%\nodejs\node.exe"
if not defined NODE_EXE if exist "%ProgramFiles(x86)%\nodejs\node.exe" set "NODE_EXE=%ProgramFiles(x86)%\nodejs\node.exe"
if not defined NODE_EXE (
  echo [%date% %time%] No se encontro Node.js. >> "logs\servicio.log"
  exit /b 1
)

echo [%date% %time%] Iniciando Suite PDF con "%NODE_EXE%" puertos %SUITE_PORT%/%SUITE_TLS_PORT% >> "logs\servicio.log"
"%NODE_EXE%" "scripts\suite\servir.mjs" >> "logs\servicio.log" 2>&1
set ERR=%ERRORLEVEL%
echo [%date% %time%] Suite PDF termino con codigo %ERR% >> "logs\servicio.log"
exit /b %ERR%
