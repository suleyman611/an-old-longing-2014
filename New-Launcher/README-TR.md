# An Old Longing 2014 — kendi Windows Launcher'ımız

Bu proje mevcut özel WinForms Launcher arayüzünü korur; eski SeaRetro Launcher veya ayrı eski oyun EXE'si çalıştırılmaz.

- Launcher: `AnOldLongingLauncher.exe`
- Kurulum: Inno Setup 6 ile `YeniKurulum.exe`
- Oyun: mevcut web oyununun HTTPS `/play/` adresi, Launcher içindeki WebView2 penceresinde açılır.
- Eski `SeaRetro.exe`, `SeaRetroLauncher.exe`, eski DLL/runtime ve updater pakete eklenmez.
- Dil seçimi 15 dil arasında yapılır ve kullanıcı ayarlarında saklanır.
- Mevcut oyun, hesap ve web içerikleri korunur.

Windows 10/11 üzerinde .NET 8 SDK ile `BUILD-WINDOWS.bat` çalıştırılır. Hedef bilgisayarda Microsoft Edge WebView2 Runtime gerekir. Inno Setup 6 kuruluysa `installer.iss` ile `dist/YeniKurulum.exe` oluşturulur.

Oyun sunucusunun gerçek WSS/API adresi web oyununun yapılandırmasında ayrıca tanımlanmalıdır. Gerçek adres bilinmeden sahte bir sunucu adresi eklenmez.
