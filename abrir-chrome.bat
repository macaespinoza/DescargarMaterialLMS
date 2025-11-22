@echo off
echo Abriendo Chrome con debugging habilitado...
echo.
echo IMPORTANTE: 
echo 1. Cierra todas las ventanas de Chrome primero
echo 2. Este comando abrirá Chrome con remote debugging
echo 3. Haz login en la plataforma
echo 4. Luego ejecuta: node descargar-material.js
echo.
pause

start chrome --remote-debugging-port=9222 --user-data-dir="%USERPROFILE%\chrome-debug-profile"
