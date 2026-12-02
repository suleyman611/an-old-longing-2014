# Yeni An Old Longing 2014 Launcher — ilk altyapı

Bu klasör eski `SeaRetroLauncher.exe` dosyasını kullanmaz. Yeni Launcher kendi `launcher.settings.json` ayarını okur ve **otomatik güncelleme kapalı** gelir. Eski EXE/DLL dosyaları değiştirilmez veya silinmez.

## Önemli tespit

Eski `SeaRetroLauncher.dll` ve `SeaRetro.dll` içinde gömülü yapılandırma metni şu değerleri içeriyor:

- `serverUrl`: `https://searetro.com`
- `liveServerPatch`: `true`

Bu yüzden yalnızca Launcher'ı değiştirmek eski oyun istemcisinin bütün eski bağlantılarını kaldırmaz. Eski istemcinin içindeki bağlantılar, kaynak kod veya sunucu protokolü olmadan güvenli biçimde değiştirilemez. Bu ilk sürüm, eski Launcher'ı ve onun güncelleme akışını devreden çıkarır; oyunu başlatma seçeneği, eski istemci bağlantıları doğrulanana kadar bilerek kapalıdır.

## Yeni bağlantıların girileceği yer

`launcher.settings.json` içindeki örnek/boş alanlar:

- `WebsiteUrl`: yeni ana site
- `AccountUrl`: yeni kayıt/giriş sayfası
- `CommunityUrl`: Discord/topluluk adresi
- `NewsUrl`: haberler sayfası
- `ServerStatusUrl`: sunucu durumunu JSON/HTTP ile döndüren endpoint
- `GameExecutable`: paket içindeki `Windows-Client/SeaRetro.exe` yolu
- `EnableAutoUpdate`: daima `false` bırakılmalı; yeni updater ayrıca tasarlanacak

Şu iki güvenlik bayrağını, istemci gerçekten yeni sunucuya bağlanıp test edilmeden `true` yapmayın:

- `LegacyEndpointsReplaced`
- `EnableGameLaunch`

## Windows'ta EXE üretme

Windows 10/11 ve .NET 8 SDK kurulu bir bilgisayarda bu klasörde terminal açın:

```powershell
dotnet publish .\AnOldLonging.Launcher.csproj -c Release -r win-x64 --self-contained true /p:PublishSingleFile=true
```

EXE şu klasörde oluşur:

`bin\Release\net8.0-windows\win-x64\publish\AnOldLongingLauncher.exe`

`BUILD-WINDOWS.bat` ayar dosyasını ve `Windows-Client` klasörünü publish klasörüne kopyalar. Dağıtırken EXE ile birlikte publish klasörünün tamamını verin; yalnızca EXE dosyasını taşımayın.

## Yeni sunucu için gerekenler

1. Oyun istemcisinin kaynak kodu veya en azından sunucu bağlantı/istemci yapılandırma dosyaları.
2. Yeni oyun sunucusunun gerçek API ve WebSocket adresleri, portları ve TLS/sertifika bilgileri.
3. Giriş/oturum açma ve hesap doğrulama API sözleşmesi.
4. Oyun sürümü, dosya manifesti ve güncelleme paketi barındırma adresi.
5. Sunucu durum endpoint'i ve döndüreceği JSON şeması.
6. Yeni web sitesi domaini ve hesap portalı yönlendirmeleri.

IP, port, API ve protokol bilinmeden rastgele adres yazmak oyunu bozabilir; bu nedenle yeni uç noktalar bilerek boş bırakıldı.
