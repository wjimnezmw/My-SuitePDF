@echo off
cd /d "%~dp0"
for /f "usebackq tokens=1,* delims==" %%A in ("%~dp0servicio\puertos.env") do (
  if not "%%A"=="" set "%%A=%%B"
)
echo Suite PDF
echo Si prefiere que corra sin ventana, use servicio\instalar.bat como administrador.
echo.
node scripts\suite\servir.mjs
pause
