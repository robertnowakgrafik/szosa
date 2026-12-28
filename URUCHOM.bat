@echo off
title Szosa
cd /d "%~dp0"
py -3 -c "" >nul 2>nul && (py -3 serwer.py & goto koniec)
python -c "" >nul 2>nul && (python serwer.py & goto koniec)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serwer.ps1"
:koniec
pause
