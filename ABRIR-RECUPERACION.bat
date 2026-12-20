@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title Organización de Parciales - Recuperación
set "PYRUN="
where py >nul 2>&1
if not errorlevel 1 set "PYRUN=py -3"
if not defined PYRUN (
  where python >nul 2>&1
  if not errorlevel 1 set "PYRUN=python"
)
if not defined PYRUN (
  echo No se ha encontrado Python 3. Instálalo desde https://www.python.org/downloads/windows/
  echo Activa ^"Add python.exe to PATH^" y vuelve a ejecutar este archivo.
  pause
  exit /b 1
)
set "PORT="
for /f "delims=" %%P in ('powershell -NoProfile -ExecutionPolicy Bypass -Command "$ports=8000..8010; foreach($p in $ports){$l=$null; try{$l=[Net.Sockets.TcpListener]::new([Net.IPAddress]::Loopback,$p);$l.Start();$l.Stop();Write-Output $p;exit 0}catch{if($l){try{$l.Stop()}catch{}}}}; exit 1"') do set "PORT=%%P"
if not defined PORT (
  echo No hay puertos libres entre 8000 y 8010.
  pause
  exit /b 1
)
echo Iniciando recuperacion en http://127.0.0.1:%PORT%/recovery.html
start "Servidor Organización de Parciales" cmd /k %PYRUN% -m http.server %PORT% --bind 127.0.0.1
set "READY="
for /l %%I in (1,1,20) do (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try{$r=Invoke-WebRequest -UseBasicParsing -Uri 'http://127.0.0.1:%PORT%/recovery.html' -TimeoutSec 1;if($r.StatusCode -ge 200 -and $r.StatusCode -lt 500){exit 0}else{exit 1}}catch{exit 1}" >nul 2>&1
  if not errorlevel 1 set "READY=1"
  if defined READY goto :OPEN
  timeout /t 1 /nobreak >nul
)
echo El servidor no responde. Revisa la ventana del servidor.
pause
exit /b 1
:OPEN
start "" "http://127.0.0.1:%PORT%/recovery.html"
exit /b 0
