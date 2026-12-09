@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo Запуск сервера Гильдии Ведьмаков (SQLite)...
start "" "http://localhost:8080/"
"%~dp0server.exe" --port 8080
pause
