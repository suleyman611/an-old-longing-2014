; Inno Setup 6 installer for the existing game client and branded launcher.
#define AppName "An Old Longing 2014"
#define AppVersion "1.0.0"
#define PublishDir "..\publish"
[Setup]
AppId={{AOL2014-NEW-LAUNCHER-2026}}
AppName={#AppName}
AppVersion={#AppVersion}
DefaultDirName={autopf}\An Old Longing 2014
DefaultGroupName={#AppName}
OutputDir=..\installer-output
OutputBaseFilename=AnOldLonging2014-Setup
Compression=lzma2
SolidCompression=yes
WizardStyle=modern
ArchitecturesInstallIn64BitMode=x64
PrivilegesRequired=admin
UninstallDisplayIcon={app}\AnOldLongingLauncher.exe
[Files]
Source: "{#PublishDir}\*"; DestDir: "{app}"; Flags: recursesubdirs ignoreversion
[Icons]
Name: "{group}\An Old Longing 2014"; Filename: "{app}\AnOldLongingLauncher.exe"; WorkingDir: "{app}"
Name: "{autodesktop}\An Old Longing 2014"; Filename: "{app}\AnOldLongingLauncher.exe"; WorkingDir: "{app}"; Tasks: desktopicon
[Tasks]
Name: "desktopicon"; Description: "Masaüstü kısayolu oluştur"; GroupDescription: "Ek görevler:"
[Run]
Filename: "{app}\AnOldLongingLauncher.exe"; Description: "An Old Longing 2014 Launcher'ı başlat"; Flags: postinstall nowait skipifsilent
