# An Old Longing 2014 — Windows Launcher

Bu proje oyuna özel Windows başlatıcısını ve kurulum paketini içerir.

- Başlatıcı: `AnOldLongingLauncher.exe`
- Kurulum: Inno Setup 6 ile oluşturulan `YeniKurulum.exe`
- Oyun: mevcut web oyununun HTTPS `/play/` adresi, başlatıcı içindeki WebView2 penceresinde açılır.
- Dil seçimi 15 dil arasında yapılır ve kullanıcı ayarlarında saklanır.
- Mevcut oyun, hesap ve web içerikleri korunur; ayrı bir oyun EXE'si başlatılmaz.

Windows 10/11 üzerinde .NET 8 SDK ile `BUILD-WINDOWS.bat` çalıştırılır. Hedef bilgisayarda Microsoft Edge WebView2 Runtime gerekir. Inno Setup 6 kuruluysa `installer.iss` ile `dist/YeniKurulum.exe` oluşturulur.

Oyun sunucusunun gerçek WSS/API adresi web oyununun yapılandırmasında ayrıca tanımlanmalıdır. Gerçek adres bilinmeden sunucu adresi uydurulmaz.
