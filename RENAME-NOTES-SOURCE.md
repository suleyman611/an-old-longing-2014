# SeaRetro -> An Old Longing 2014 (yeniden adlandırma)

Bu zip'teki dosyalar, depodaki aynı yollu dosyaların üzerine yazılır (bootstrap/app/... ve bootstrap/manifest.json).

## Değişenler
- Görünen yazılar: "SeaRetro" -> "An Old Longing 2014" (BÜYÜK harfli olanlar "AN OLD LONGING 2014")
- Kod tanımlayıcıları (CSS sınıfı, font adı, tarayıcı depolama anahtarı): boşluksuz "anoldlonging2014" / "AnOldLonging2014"
- Bağlantılar ve alan adı: searetro.com -> anoldlonging2014.com (tüm sayfalar, sitemap, meta etiketleri, e-postalar)
- Discord ve BuyMeACoffee bağlantıları: .../searetro -> .../anoldlonging2014
- bootstrap/manifest.json: değişen dosyaların sha256 ve boyutları yeniden hesaplandı

## DEĞİŞMEYENLER (bilerek, uygulama bozulmasın diye)
- SeaRetroLauncher, SeaRetroAndroid, SeaRetro.Desktop*: başlatıcı (.exe) ve Android uygulaması bu adla kendini tanıtıyor; istemci bunlara bakarak tanıyor
- com.searetro.prime2014 ve searetro-native-preview-*.apk: Android uygulamasının paket kimliği
- SeaRetro*.deps.json / *.runtimeconfig.json: derlenmiş .exe ile birebir eşleşmeli

## Yapman gerekenler
1. anoldlonging2014.com alan adını kaydet ve sunucuna yönlendir (ya da bana gerçek alan adını söyle, tek komutla değiştiririm).
2. discord.gg/anoldlonging2014 ve buymeacoffee.com/anoldlonging2014 sayfalarını bu adla aç (ya da gerçek bağlantıları söyle).
3. Tarayıcı depolama anahtarları değiştiği için oyuncuların eski yerel ayarları (dil, ses, kısayollar) sıfırlanır.
