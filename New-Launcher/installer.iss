#define AppName "An Old Longing 2014"
#define AppVersion "1.0.0"
#define LauncherExe "AnOldLongingLauncher.exe"

[Setup]
AppId={{C1A6C4A2-2014-4A0A-9E14-2014A0100001}
AppName={#AppName}
AppVersion={#AppVersion}
AppPublisher=An Old Longing 2014
DefaultDirName={localappdata}\Programs\An Old Longing 2014
DefaultGroupName=An Old Longing 2014
PrivilegesRequired=lowest
ArchitecturesInstallIn64BitMode=x64
OutputDir=dist
OutputBaseFilename=YeniKurulum
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
UninstallDisplayIcon={app}\{#LauncherExe}

[Files]
Source: "bin\Release\net8.0-windows\win-x64\publish\{#LauncherExe}"; DestDir: "{app}"; Flags: ignoreversion
Source: "launcher.settings.json"; DestDir: "{app}"; Flags: onlyifdoesntexist

[Icons]
Name: "{group}\An Old Longing 2014"; Filename: "{app}\{#LauncherExe}"
Name: "{autodesktop}\An Old Longing 2014"; Filename: "{app}\{#LauncherExe}"; Tasks: desktopicon

[Tasks]
Name: "desktopicon"; Description: "Masaüstü kısayolu oluştur"; GroupDescription: "Ek seçenekler:"

[Run]
Filename: "{app}\{#LauncherExe}"; Description: "Launcher'ı başlat"; Flags: postinstall nowait skipifsilent
