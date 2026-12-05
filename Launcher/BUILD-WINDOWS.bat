@echo off
setlocal
cd /d "%~dp0"
where dotnet >nul 2>nul
if errorlevel 1 (
  echo .NET 8 SDK bulunamadi. https://dotnet.microsoft.com/download/dotnet/8.0
  pause
  exit /b 1
)
dotnet publish AnOldLongingLauncher.csproj -c Release -r win-x64 --self-contained true /p:PublishSingleFile=true
if errorlevel 1 (
  echo Derleme basarisiz.
  pause
  exit /b 1
)
echo.
echo EXE: bin\Release\net8.0-windows\win-x64\publish\AnOldLongingLauncher.exe
echo WebView2 Runtime hedef bilgisayarda kurulu olmalidir.
pause