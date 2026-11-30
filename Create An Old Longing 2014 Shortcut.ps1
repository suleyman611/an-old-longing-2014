$ErrorActionPreference = "Stop"

$folder = Split-Path -Parent $MyInvocation.MyCommand.Path
$target = Join-Path $folder "SeaRetroLauncher.exe"
$icon = Join-Path $folder "AnOldLonging2014.ico"
$shortcutPath = Join-Path ([Environment]::GetFolderPath("Desktop")) "An Old Longing 2014.lnk"

if (-not (Test-Path -LiteralPath $target)) {
    Write-Host "Launcher file not found: $target" -ForegroundColor Red
    Write-Host "Do not rename or separate the original SeaRetroLauncher files."
    Read-Host "Press Enter to close"
    exit 1
}

$shell = New-Object -ComObject WScript.Shell
$shortcut = $shell.CreateShortcut($shortcutPath)
$shortcut.TargetPath = $target
$shortcut.WorkingDirectory = $folder
$shortcut.IconLocation = if (Test-Path -LiteralPath $icon) { "$icon,0" } else { "$target,0" }
$shortcut.Description = "An Old Longing 2014"
$shortcut.Save()

Write-Host "Desktop shortcut created: $shortcutPath" -ForegroundColor Green
Write-Host "The original launcher files and internal .NET names were preserved."
Read-Host "Press Enter to close"
