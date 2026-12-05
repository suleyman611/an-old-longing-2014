# Özel yönetici paneli (Türkçe)

## Dosyalar
- `admin-panel/index.html`: Yönetici bilgisayarında açılan bağımsız arayüz.
- `game-server/src/admin.mjs`: Token doğrulamalı, salt-okunur yönetici API'si.

## Sunucu kurulumu
1. `game-server/src/admin.mjs` dosyası sunucu paketinde bulunmalı.
2. Sunucu ortam değişkenlerine güçlü, rastgele bir `ADMIN_TOKEN` ekleyin. Değeri repoya veya HTML dosyasına yazmayın.
3. Sunucuyu yeniden başlatın.
4. `admin-panel/index.html` dosyasını oyuncuların kullandığı web sitesinin `public` klasörüne koymayın. Yönetici bilgisayarında yerel dosya olarak açın veya VPN/erişim listesi arkasındaki ayrı bir yönetici alanında barındırın.
5. Panel API için sunucu adresini aynı-origin özel proxy üzerinden verin. Farklı origin kullanılacaksa CORS'u yalnızca yönetici origin'ine sınırlandırın; `*` kullanmayın.

## Güvenlik
- Panelin API'si `Authorization: Bearer ADMIN_TOKEN` ister.
- Token yalnızca sunucu ortam değişkeninde tutulur; istemci koduna gömülmez.
- Uç nokta salt-okunurdur; oyuncu verisi, hesap, envanter veya ödeme üzerinde işlem yapmaz.
- Panelin gizli URL'si güvenlik önlemi değildir. Gerçek koruma token, HTTPS ve mümkünse VPN/IP erişim kısıtıdır.
- Sunucunun mevcut CORS ayarını `ALLOWED_ORIGIN` ile gerçek oyuncu web origin'ine sınırlandırın; admin API'yi aynı-origin/VPN arkasında tutun.

## Not
Panel şu an sunucu durumunu ve kapalı özellik bayraklarını gösterir. Oyuncu sayısı mevcut sunucu implementasyonunda sabit 0 raporlandığı için gerçek oyuncu sayısı olarak yorumlanmamalıdır. Oyun protokolü ve oyuncu oturumu entegrasyonu tamamlanınca gerçek metrikler bağlanacaktır.
