@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Organización de Parciales - Inicio

rem Localiza Python usando primero el lanzador habitual de Windows.
set "PYRUN="
where py >nul 2>&1
if not errorlevel 1 set "PYRUN=py -3"
if not defined PYRUN (
  where python >nul 2>&1
  if not errorlevel 1 set "PYRUN=python"
)

if not defined PYRUN (
  echo No se ha encontrado Python en este equipo.
  echo.
  echo Instala Python 3 desde https://www.python.org/downloads/windows/
  echo Durante la instalacion, activa la opcion ^"Add python.exe to PATH^".
  echo Despues vuelve a ejecutar ABRIR-LOCAL.bat.
  echo.
  pause
  exit /b 1
)

rem Busca un puerto local libre para evitar fallos si el 8000 ya esta ocupado.
set "PORT="
for /f "delims=" %%P in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports=8000..8010; foreach($p in $ports){$l=$null; try{$l=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$p);$l.Start();$l.Stop();Write-Output $p;exit 0}catch{if($l){try{$l.Stop()}catch{}}}}; exit 1"') do set "PORT=%%P"
if not defined PORT (
  echo No se ha encontrado ningun puerto libre entre 8000 y 8010.
  echo Cierra otros servidores locales e intentalo de nuevo.
  pause
  exit /b 1
)

echo Iniciando servidor en http://127.0.0.1:%PORT%/
echo Deja abierta la ventana del servidor mientras uses la aplicacion.
start "Servidor Organización de Parciales" cmd /k %PYRUN% -m http.server %PORT% --bind 127.0.0.1

rem Espera a que el servidor responda antes de abrir el navegador.
set "READY="
for /l %%I in (1,1,20) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try{$r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:%PORT%/' -TimeoutSec 1;if($r.StatusCode -ge 200 -and $r.StatusCode -lt 500){exit 0}else{exit 1}}catch{exit 1}" >nul 2>&1
  if not errorlevel 1 set "READY=1"
  if defined READY goto :OPEN
  timeout /t 1 /nobreak >nul
)

echo.
echo El servidor no ha respondido. Revisa la ventana ^"Servidor Organización de Parciales^" para ver el error.
echo No cierres esta ventana hasta haber leido el mensaje.
pause
exit /b 1

:OPEN
echo Servidor iniciado correctamente.
start "" "http://127.0.0.1:%PORT%/"
exit /b 0
