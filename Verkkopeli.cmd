@echo off
cd /d "%~dp0"
echo Tipote - lahiverkkopeli
echo Pida tama ikkuna auki pelin ajan. Lopeta palvelin painamalla Ctrl+C.
node server.cjs --lan --open
if errorlevel 1 pause
