AN OLD LONGING 2014 — WEB LAUNCHER

Start the game with:
  An Old Longing 2014 Launcher.bat

This launcher opens the current game site directly:
  https://an-old-longing-2014.vercel.app/play/

The original SeaRetroLauncher.exe and its .NET dependency filenames are
preserved as legacy components. Their embedded server address and branding
cannot be safely changed without the original launcher source project and a
new signed build. The web launcher batch file does not start that legacy EXE.

The website build publishes the launcher update package at /bootstrap/.
The Vercel deployment must complete successfully before the launcher update
endpoint can be used. The browser game and account portal are served at /play/
and /account/ respectively.
