@echo off
setlocal
title An Old Longing 2014
cd /d "%~dp0"
if not exist "%~dp0SeaRetroLauncher.exe" (
  echo Launcher file not found: SeaRetroLauncher.exe
  echo Keep the original launcher files together in this folder.
  pause
  exit /b 1
)
start "" "%~dp0SeaRetroLauncher.exe"
exit /b 0
