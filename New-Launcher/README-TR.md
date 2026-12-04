# An Old Longing 2014 Launcher

Launcher, mevcut Windows oyun istemcisini tarayıcıya veya web sitesine yönlendirmeden doğrudan açar. Orijinal oyun EXE/DLL dosyaları ve oyun varlıkları korunur.

## Sunucu bağlantısı

`launcher.settings.json` içindeki `GameSocketUrl` alanına gerçek oyun sunucusunun `wss://` adresi girilmelidir. Site adresi veya yalnızca HTTP sağlık kontrolü oyun sunucusu yerine geçmez. Ayarlardaki WSS alanı da aynı amaçla kullanılabilir.

Başlat düğmesi, mevcut istemci EXE'si bulunduğunda ve geçerli bir WSS adresi tanımlandığında etkinleşir. Başlatma sırasında yalnızca `Windows-Client/bootstrap/app/config.js` dosyasındaki açık `gameSocketUrl` değeri güncellenir; istemci ikilileri, imzaları, DLL adları, hesap verileri ve diğer ayarlar değiştirilmez.

**Önemli:** Mevcut istemci kodunda eski sunucu adresleri veya başka servis uçları gömülü olabilir. Bu değişiklik, istemcinin yalnızca bu `gameSocketUrl` alanını kullandığını kanıtlamaz ve eski tüm servisleri otomatik olarak değiştirmez. Gerçek sunucu protokolü, oturum açma ve oyun içi bağlantı testleri tamamlanmadan uyumluluk garantisi verilmez. WSS adresi henüz sağlanmadığı için varsayılan değer boş bırakılmıştır.

## Windows paketi

Kurulum EXE'si, Launcher ve mevcut `Windows-Client` klasörünü birlikte yükler. Launcher EXE'sini tek başına taşımayın. Otomatik Launcher güncellemesi, yayımlanmış ve SHA-256 özeti bulunan GitHub Release gerektirir.

## Android

Android uygulaması ayrı bir WebView sarmalayıcıdır; Windows istemcisini çalıştırmaz ve yerel Android oyun motoru değildir. Android cihazlarda gerçek oyun oturumu ayrıca doğrulanmalıdır.
