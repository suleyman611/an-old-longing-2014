# An Old Longing 2014 — Windows Launcher

Yeni Launcher tek giriş noktasıdır. Eski SeaRetro masaüstü başlatıcısı/EXE'si kuruluma veya taşınabilir pakete dahil edilmez ve çalıştırılmaz. Launcher mevcut oyunun yayınlanmış web istemcisini kendi WebView2 penceresinde `/play/` adresinden açar; yeni oyun yapılmaz, mevcut oyun ekranı ve oyun varlıkları korunur.

## Site ve hesap portalı

- Site: https://an-old-longing-2014.vercel.app/
- Hesap: https://an-old-longing-2014.vercel.app/account/
- Oyun: https://an-old-longing-2014.vercel.app/play/

## Oyun sunucusu

Ayarlar bölümünde gerçek `wss://` oyun gateway adresi girilmelidir. Boş veya geçersiz WSS adresiyle oyun başlatılmaz. Launcher, WebView2 belgesi oluşturulmadan önce `window.GAME_CONFIG.gameSocketUrl` değerini uygular. WSS adresi girilmesi, sunucunun oyun protokolüyle uyumlu olduğunu tek başına kanıtlamaz; gerçek giriş ve oyun oturumu testi gerekir.

## Launcher güncellemeleri

Manifest adresi: `https://an-old-longing-2014.vercel.app/launcher/manifest.json`

Manifest biçimi:
```json
{
  "version": "1.0.1",
  "packageUrl": "https://an-old-longing-2014.vercel.app/launcher/AnOldLongingLauncher-win-x64.zip",
  "sha256": "64-karakterlik-kucuk-harf-sha256"
}
```

Windows CI paketi sürümlü ZIP ve SHA-256 manifesti üretir. Launcher HTTPS, aynı host, sürüm, SHA-256 ve ZIP içindeki yolları doğrular; ayar dosyasını koruyarak güncellemeyi uygular. Otomatik güncelleme varsayılan olarak kapalıdır ve ancak manifest ile ZIP dosyaları kendi Vercel projesinde gerçekten yayımlandıktan sonra Ayarlar'dan açılmalıdır. Vercel dağıtımı için GitHub Actions `VERCEL_TOKEN`, `VERCEL_ORG_ID` ve `VERCEL_PROJECT_ID` secrets değerleri gerekir.

## Eski EXE ve mevcut oyun

`SeaRetro.exe` eski masaüstü istemcisidir; yeni Launcher tarafından kullanılmaz ve yeni kurulum paketine konmaz. Web oyun istemcisinin kaynakları `Windows-Client/bootstrap/app` altındaki dosyalardır; bunlar yayın derlemesinde `/play/` olarak kullanılır ve korunur.

## Android

Android paketi WebView sarmalayıcıdır; native Android oyun portu değildir.
