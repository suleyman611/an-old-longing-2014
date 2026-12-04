# An Old Longing 2014 — yeni bağımsız Launcher

Bu Launcher eski SeaRetro başlatıcısını veya eski oyun EXE'sini temel almaz ve çalıştırmaz.

- Üretilen tek masaüstü uygulaması: `AnOldLongingLauncher.exe`
- Oyun penceresi: Microsoft Edge WebView2
- Oyun: mevcut web oyununun `/play/` adresi
- Dil seçimi: 15 dil; kullanıcı profiline kaydedilir ve `lang` parametresiyle oyun sayfasına aktarılır
- Eski istemci EXE/DLL/runtime pakete kopyalanmaz.
- Eski updater, manifest veya SeaRetro sunucu uç noktaları kullanılmaz.
- Oyun istemcisi yerel olarak başlatılmaz; mevcut web oyununa bağlanılır.

## Derleme

Windows 10/11 ve .NET 8 SDK ile `BUILD-WINDOWS.bat` dosyasını çalıştırın. Çıktı:

`bin\Release\net8.0-windows\win-x64\publish\AnOldLongingLauncher.exe`

Hedef bilgisayarda Microsoft Edge WebView2 Runtime gerekir. Uygulama ayarlarını Windows kullanıcı profilinde saklar. `launcher.settings.json` içindeki `GameUrl` gerçek sitenin HTTPS /play/ adresini göstermelidir.

## Önemli mimari not

Bu uygulama mevcut web oyununu bir masaüstü penceresinde açan yeni başlatıcıdır. Ayrı bir yerel oyun istemcisi EXE'si değildir. Gerçek oyun oturumu, hesap ve WebSocket bağlantıları web oyun kodu ve sunucu yapılandırması tarafından yürütülür; yeni sunucu adresi doğrulanmadan sahte bir WSS adresi yazılmaz.
