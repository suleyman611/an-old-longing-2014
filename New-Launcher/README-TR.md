# An Old Longing 2014 — yeni Launcher

Bu sürüm eski tarayıcıya yönlendiren BAT başlatıcısını ve GitHub Releases güncelleme akışını kullanmaz. Windows masaüstü Launcher, paket içindeki mevcut oyun istemcisini doğrudan başlatır. Orijinal oyun motoru, gemiler, haritalar, DLL ve oyun varlıkları korunur.

## Site ve hesap portalı

Varsayılan site: https://an-old-longing-2014.vercel.app/

Varsayılan hesap sayfası: https://an-old-longing-2014.vercel.app/account/

Bu adresler launcher ayarlarından değiştirilebilir. Topluluk, haber ve durum API alanları boş bırakılmıştır; gerçek adresleri sağlandığında girilmelidir.

## Özel oyun sunucusu

Launcher ayarlarında `GameSocketUrl` alanına gerçek oyun gateway adresi girilmelidir (`wss://...`). Bu alan boşsa oyun başlatılmaz; web sitesi adresi oyun sunucusu yerine kullanılmaz. Launcher yalnızca `Windows-Client/bootstrap/app/config.js` içindeki `gameSocketUrl` alanını günceller.

**Önemli:** Eski istemcide gömülü başka SeaRetro servis adresleri bulunabilir. Tek bir WSS adresini ayarlamak tüm eski auth, patch, CDN veya oyun protokolü uçlarının değiştirildiğini kanıtlamaz. Gerçek sunucu protokolü, hesap oturumu ve oyun içi bağlantı test edilmeden tam uyumluluk iddiası verilmez.

## Güncelleme

GitHub Releases üzerinden harici otomatik güncelleme kapatılmıştır. Kendi sunucu/CDN manifesti ve hash doğrulama sözleşmesi sağlanana kadar Launcher otomatik dosya güncellemesi yapmaz.

## Android

Android paketi WebView sarmalayıcıdır; Windows oyun istemcisini çalıştırmaz ve native Android oyun portu değildir. Android oyun oturumu ayrıca doğrulanmalıdır.
