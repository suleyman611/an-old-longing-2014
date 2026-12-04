# An Old Longing 2014 — Yeni Windows Launcher

Bu, eski SeaRetro Launcher projesinden bağımsız yeni Windows başlatıcısıdır.

- EXE adı: `AnOldLongingLauncher.exe`
- Arayüz: Microsoft Edge WebView2
- Açılış adresi: `launcher.settings.json` içindeki `HomeUrl`
- Varsayılan ekran: mevcut sitenin `/play/` oyun kabuğu
- Dil: URL'deki `lang` parametresi ve ortak site dil tercihi
- Eski `SeaRetroLauncher.exe`, `SeaRetro.exe` veya eski updater bu projeden çağrılmaz.
- Launcher kendi başına oyun dosyası yamalamaz veya eski sunucuya güncelleme isteği göndermez.

## Derleme

Windows 10/11 üzerinde .NET 8 SDK ile `BUILD-WINDOWS.bat` dosyasını çalıştırın. Üretilen EXE:
`bin\Release\net8.0-windows\win-x64\publish\AnOldLongingLauncher.exe`

Hedef bilgisayarda Microsoft Edge WebView2 Runtime gerekir. Yayın öncesi gerçek Windows makinesinde açılış, oturum, oyun bağlantısı ve pencere davranışı test edilmelidir.

## Adres ve dil

`launcher.settings.json` içindeki `HomeUrl` yeni sitenin /play/ adresini göstermelidir. Başka bir domain kullanıldığında yalnızca bu ayarı değiştirin. Web sayfası mevcut ortak dil tercihi sistemini kullanır.
