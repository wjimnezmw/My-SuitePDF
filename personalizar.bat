@echo off
cd /d "%~dp0"
node scripts\suite\aplicar-marca.mjs
echo.
echo La marca ya quedo en los archivos fuente.
echo Para verla en el navegador, vuelve a construir:
echo   node scripts\suite\construir.mjs
echo y luego abre iniciar.bat
pause
