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
  echo Launcher derlemesi basarisiz.
  pause
  exit /b 1
)
set "PUBLISH=%~dp0bin\Release\net8.0-windows\win-x64\publish"
copy /Y "%~dp0launcher.settings.json" "%PUBLISH%\launcher.settings.json" >nul
echo Launcher EXE: %PUBLISH%\AnOldLongingLauncher.exe
echo Eski SeaRetro oyun EXE'si veya DLL'leri pakete eklenmez.
echo Microsoft Edge WebView2 Runtime gerekir.
where ISCC.exe >nul 2>nul
if not errorlevel 1 (
  ISCC.exe "%~dp0installer.iss"
  if errorlevel 1 echo Kurulum EXE derlemesi basarisiz.
) else (
  if exist "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" (
    "%ProgramFiles(x86)%\Inno Setup 6\ISCC.exe" "%~dp0installer.iss"
    if errorlevel 1 echo Kurulum EXE derlemesi basarisiz.
  ) else (
    echo YeniKurulum.exe icin Inno Setup 6 kurulmalidir.
  )
)
pause