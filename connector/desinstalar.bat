@echo off
title Tarja Conector - remover
for /f "tokens=5" %%p in ('netstat -ano ^| findstr ":9123" ^| findstr LISTENING') do taskkill /f /pid %%p >nul 2>nul
del /q "%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\TarjaConector.vbs" 2>nul
rmdir /s /q "%LOCALAPPDATA%\TarjaConector" 2>nul
echo Tarja Conector removido.
pause
