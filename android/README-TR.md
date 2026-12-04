# An Old Longing 2014 Android uygulaması

Bu Android uygulaması yeni bir oyun motoru değildir. Mevcut web oyununu ve portalı Android WebView içinde açan bir uygulama kabuğudur. Oyun ekranı, gemiler, haritalar ve oynanış mevcut sunucudan/istemciden gelir.

- Paket kimliği: `com.anoldlonging.game`
- Başlangıç adresi: `https://an-old-longing-2014.vercel.app/`
- Min SDK: Android 6.0 (API 23)
- Debug APK: CI tarafından test/kurulum için üretilir.

## Yerel derleme
Android Studio ve JDK 17 kurulduktan sonra `android` klasöründe:
```bash
gradle assembleDebug
```
APK: `app/build/outputs/apk/debug/app-debug.apk`

## İmzalama
CI çıktısı debug anahtarıyla imzalanır ve cihazlara test amaçlı kurulabilir. Kullanıcının seçtiği yeni release anahtarı bu repoya konmaz. Mağaza veya kalıcı güncelleme için özel release keystore güvenli biçimde üretilip kullanıcı tarafından saklanmalı; parolalar Git'e veya uygulama kaynak koduna yazılmamalıdır.

## Bilinen sınırlar
Uygulama siteyi WebView ile açar. Gerçek oyun sunucusu, Supabase oturumunun native köprüye aktarılması, WebView üzerinde gerçek cihaz oyun uyumluluğu ve push bildirimleri bu ilk pakette doğrulanmış sayılmaz.
