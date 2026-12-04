; Inno Setup 6 installer for the branded WebView2 launcher.
#define AppName "An Old Longing 2014"
#define AppVersion "1.0.1"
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
Filename: "{app}\MicrosoftEdgeWebView2Setup.exe"; Parameters: "/silent /install"; StatusMsg: "WebView2 Runtime kuruluyor..."; Flags: runhidden waituntilterminated; Check: not IsWebView2Installed
Filename: "{app}\AnOldLongingLauncher.exe"; Description: "An Old Longing 2014 Launcher'ı başlat"; Flags: postinstall nowait skipifsilent


[Code]
function IsWebView2Installed(): Boolean;
var
  Version: String;
begin
  Result :=
    RegQueryStringValue(HKLM, 'SOFTWARE\Microsoft\EdgeUpdate\Clients\{F1E7E8A4-7B8B-4B8D-9C5A-7A7D9E5B8C2A}', 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
  if not Result then
    Result :=
      RegQueryStringValue(HKLM64, 'SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\{F1E7E8A4-7B8B-4B8D-9C5A-7A7D9E5B8C2A}', 'pv', Version) and (Version <> '') and (Version <> '0.0.0.0');
end;
