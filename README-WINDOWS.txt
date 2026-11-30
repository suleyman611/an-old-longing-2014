AN OLD LONGING 2014 — LAUNCHER / CLIENT PREPARATION
==================================================

1. Extract the complete folder. Do not move individual DLL, EXE, deps.json,
   runtimeconfig.json, or bootstrap files away from their original folders.
2. Start using: An Old Longing 2014 - Launcher.bat
3. Optional: run Create An Old Longing 2014 Shortcut.ps1 in Windows PowerShell.

WHAT WAS PREPARED
- Branded launcher BAT and desktop shortcut helper.
- Client display/branding assets and refreshed bootstrap manifest hashes.
- Original .NET executable, assembly, dependency and runtime configuration
  filenames are retained to preserve their startup relationships.
- Original service/domain/social URLs are left unchanged for now. Set the real
  website and server address only after you provide those details.
- The sample server.js is intentionally not wired into the client in this stage.

IMPORTANT LIMITS
- The executable's embedded icon and native window/version metadata were not
  rebuilt; the branded shortcut uses AnOldLonging2014.ico.
- This package has not been launched on Windows in this environment. Static
  package checks do not prove that the application runs on your PC.
- Do not overwrite a live installation until you keep a backup of the original.
