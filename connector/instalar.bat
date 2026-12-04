@echo off
setlocal
title Tarja Conector - instalacao
echo.
echo  ===== Tarja Conector =====
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo  O Node.js nao esta instalado neste computador.
  echo  Vou abrir o site: baixe a versao "LTS", instale e rode este arquivo de novo.
  start "" https://nodejs.org/pt
  pause
  exit /b 1
)
set "DEST=%LOCALAPPDATA%\TarjaConector"
set "STARTUP=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup"
if not exist "%DEST%" mkdir "%DEST%"

rem fecha uma versao que ja esteja rodando
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":9123" ^| findstr LISTENING') do taskkill /f /pid %%p >nul 2>nul

copy /y "%~dp0tarja-conector.js" "%DEST%\" >nul
copy /y "%~dp0raw-print.ps1" "%DEST%\" >nul
copy /y "%~dp0print-image.ps1" "%DEST%\" >nul
copy /y "%~dp0iniciar-oculto.vbs" "%DEST%\" >nul
if not exist "%DEST%\config.json" copy /y "%~dp0config.json" "%DEST%\" >nul
copy /y "%~dp0iniciar-oculto.vbs" "%STARTUP%\TarjaConector.vbs" >nul

wscript "%STARTUP%\TarjaConector.vbs"
timeout /t 3 /nobreak >nul
start "" http://127.0.0.1:9123
echo.
echo  Pronto! O Tarja Conector foi instalado em:
echo    %DEST%
echo  Ele abre sozinho sempre que o Windows ligar.
echo  Para liberar outro endereco do site, edite config.json nessa pasta e rode este instalador de novo.
echo.
pause
