# An Old Longing 2014 — proje durumu

## Bu pakette hazır olanlar
- Mevcut tarayıcı oyun arayüzü ve statik dosyaları `Vercel-Site/` altında korunur.
- Üyelik/giriş arayüzü `account/` altında bulunur; derlemede `/account/` konumuna kopyalanır.
- Windows istemcisi ve bootstrap dosyaları korunur; derleme bunların ikili dosyalarını yeniden adlandırmaz veya değiştirmez.
- Yeni Launcher kaynak projesi `New-Launcher/` altında bulunur. Eski sunucu uç noktaları doğrulanana kadar oyun başlatma ve otomatik güncelleme kapalıdır.
- `START-AN-OLD-LONGING-2014.bat`, Node.js kurulu Windows bilgisayarda yerel önizlemeyi başlatır.

## Derleme ve yerel test
- Gereksinim: Node.js 18 veya üzeri.
- `npm run build`: `Vercel-Site/` ve `account/` içeriğini `dist/` içine üretir.
- `npm run dev`: `http://localhost:4173/` adresinde yerel önizleme açar.
- `/account/` giriş/kayıt ekranı olarak sunulur.

## Henüz tamamlanamayan sunucu entegrasyonları
- Gerçek üretim domaini ve topluluk/haber bağlantıları arşivde doğrulanmış değil; Launcher ayarlarında boş bırakılmıştır.
- Supabase web üyeliği, `account/supabase-config.js` içindeki proje bilgileriyle çalışacak şekilde yazılmıştır; ancak bu paketin içinden gerçek kayıt/giriş akışının uzaktaki Supabase projesinde başarılı olduğu doğrulanamaz. Supabase Auth URL/SMTP ve SQL şeması ayrıca kontrol edilmelidir.
- Web hesabı, eski oyun istemcisi hesabıyla otomatik olarak aynı değildir. Eski istemcinin sunucu bağlantıları ve protokolü kaynak kod olmadan güvenle değiştirilemez.
- Arşivde ayrı bir `game/` web build klasörü yoktur. Tarayıcı oyun arayüzü mevcut `Vercel-Site/` içeriğidir; Windows istemcisi `Windows-Client/` altında korunur.
- Launcher'ın Windows EXE çıktısı bu Linux ortamında üretilmemiştir. `New-Launcher/README-TR.md` içindeki .NET 8 Windows publish komutu kullanılmalıdır.

## Güvenli değişiklik ilkesi
`SeaRetro.exe`, DLL'ler, bootstrap manifestleri, paket kimlikleri, sunucu protokolü ve tarayıcıda kullanılan eski depolama anahtarları körlemesine yeniden adlandırılmamıştır. Bu alanlarda toplu metin değişikliği mevcut istemciyle uyumluluğu bozabilir. Kullanıcıya görünen marka `An Old Longing 2014` olarak korunur.
