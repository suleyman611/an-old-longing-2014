@echo off
setlocal
where dotnet >nul 2>nul
if errorlevel 1 (
  echo .NET 8 SDK bulunamadi. https://dotnet.microsoft.com/download/dotnet/8.0 adresinden kurun.
  pause
  exit /b 1
)
dotnet publish "%~dp0AnOldLonging.Launcher.csproj" -c Release -r win-x64 --self-contained true /p:PublishSingleFile=true
if errorlevel 1 (
  echo Launcher derlemesi basarisiz.
  pause
  exit /b 1
)
set "PUBLISH=%~dp0bin\Release\net8.0-windows\win-x64\publish"
copy /Y "%~dp0launcher.settings.json" "%PUBLISH%\launcher.settings.json" >nul
if exist "%~dp0..\Windows-Client" (
  if exist "%PUBLISH%\Windows-Client" rmdir /S /Q "%PUBLISH%\Windows-Client"
  xcopy "%~dp0..\Windows-Client" "%PUBLISH%\Windows-Client\" /E /I /H /Y >nul
) else (
  echo Windows-Client klasoru bulunamadi; oyun istemcisi pakete eklenmedi.
)
echo EXE hazir: %PUBLISH%\AnOldLongingLauncher.exe
echo Launcher klasorunun tamamini dagitin; Windows-Client klasoru da gerekli.
pause
