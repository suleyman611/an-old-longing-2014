@echo off
setlocal
cd /d "%~dp0"
where dotnet >nul 2>nul
if errorlevel 1 (
  echo .NET 8 SDK bulunamadi. https://dotnet.microsoft.com/download/dotnet/8.0
  pause
  exit /b 1
)
dotnet publish AnOldLonging.Launcher.csproj -c Release -r win-x64 --self-contained true /p:PublishSingleFile=true
if errorlevel 1 (
  echo Yeni Launcher derlemesi basarisiz.
  pause
  exit /b 1
)
set "PUBLISH=%~dp0bin\Release\net8.0-windows\win-x64\publish"
copy /Y "%~dp0launcher.settings.json" "%PUBLISH%\launcher.settings.json" >nul
echo.
echo EXE: %PUBLISH%\AnOldLongingLauncher.exe
echo Bu paket eski oyun EXE'si veya eski oyun klasoru gerektirmez.
echo Microsoft Edge WebView2 Runtime hedef bilgisayarda kurulu olmalidir.
pause