@echo off
setlocal
cd /d "%~dp0"
title CORE BREACH - Servidor LAN
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao foi encontrado. Instala a versao LTS em https://nodejs.org/ e volta a executar este ficheiro.
  pause
  exit /b 1
)
if not exist node_modules\socket.io (
  echo A instalar o motor de rede (necessario apenas na primeira vez)...
  call npm install
  if errorlevel 1 (echo Falha ao instalar dependencias. Verifica a Internet e tenta novamente.& pause & exit /b 1)
)
start "CORE BREACH" http://localhost:8080
node server.js
pause
