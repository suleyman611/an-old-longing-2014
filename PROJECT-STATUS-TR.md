# An Old Longing 2014 — proje durumu

## Bu pakette hazır olanlar
- Mevcut tarayıcı oyun arayüzü ve statik dosyaları `Vercel-Site/` altında korunur.
- Ana sayfaya `/account/` adresine giden görünür hesap bağlantısı eklendi. Üyelik/giriş arayüzü derlemede `/account/` konumuna kopyalanır.
- Kayıt formuna oyuncu adı doğrulaması ve şifre tekrarı; oturum gösterimi, oturum kapatma ve şifre yenileme oturum kontrolü eklendi.
- Windows istemcisi ve bootstrap dosyaları korunur; derleme bunların ikili dosyalarını yeniden adlandırmaz veya değiştirmez. Yeni Launcher için Windows derleme betiği `New-Launcher/BUILD-WINDOWS.bat` eklendi.
- Yeni Launcher kaynak projesi `New-Launcher/` altında bulunur. Eski sunucu uç noktaları doğrulanana kadar oyun başlatma ve otomatik güncelleme kapalıdır.
- `START-AN-OLD-LONGING-2014.bat`, Node.js kurulu Windows bilgisayarda yerel önizlemeyi başlatır.

## Derleme ve yerel test
- Gereksinim: Node.js 18 veya üzeri.
- `npm run build`: `Vercel-Site/` ve `account/` içeriğini `dist/` içine üretir.
- `npm run dev`: `http://localhost:4173/` adresinde yerel önizleme açar.
- `/account/` giriş/kayıt ekranı olarak sunulur.

## Henüz tamamlanamayan sunucu entegrasyonları
- Gerçek üretim domaini ve topluluk/haber bağlantıları arşivde doğrulanmış değil; Launcher ayarlarında boş bırakılmıştır.
- Supabase web üyeliği `account/supabase-config.js` içindeki proje bilgileriyle yapılandırılmıştır; kayıt/giriş kodu hazırdır. Ancak bu çalışma ortamında DNS/ağ erişimi olmadığı için uzaktaki Supabase Auth sağlık kontrolü ve gerçek kayıt/giriş testi yapılamadı. Supabase Auth URL/SMTP ve SQL şeması ayrıca kontrol edilmelidir.
- Web hesabı, eski oyun istemcisi hesabıyla otomatik olarak aynı değildir. Eski istemcinin sunucu bağlantıları ve protokolü kaynak kod olmadan güvenle değiştirilemez.
- Arşivde ayrı bir `game/` web build klasörü yoktur. Tarayıcı oyun arayüzü mevcut `Vercel-Site/` içeriğidir; Windows istemcisi `Windows-Client/` altında korunur.
- Launcher'ın Windows EXE çıktısı bu Linux ortamında üretilmemiştir; bu nedenle `New-Launcher/BUILD-WINDOWS.bat` Windows ve .NET 8 SDK ile çalıştırılmalıdır. `New-Launcher/README-TR.md` içindeki .NET 8 Windows publish komutu kullanılmalıdır.

## Güvenli değişiklik ilkesi
`SeaRetro.exe`, DLL'ler, bootstrap manifestleri, paket kimlikleri, sunucu protokolü ve tarayıcıda kullanılan eski depolama anahtarları körlemesine yeniden adlandırılmamıştır. Bu alanlarda toplu metin değişikliği mevcut istemciyle uyumluluğu bozabilir. Kullanıcıya görünen marka `An Old Longing 2014` olarak korunur.

## Bu oturumda doğrulanamayan ve dış bağımlılık gerektirenler
- Supabase projesine DNS/ağ erişimi sağlanınca gerçek bir test hesabıyla kayıt, e-posta doğrulama, giriş, çıkış ve şifre yenileme denenmelidir.
- Oyun sunucusunun gerçek host/port, WebSocket/API adresi, TLS ve protokol sözleşmesi sağlanmadan istemciyi yeni sunucuya yönlendirmek mümkün değildir.
- Windows Launcher EXE'si Windows makinede derlenip çalıştırılmalıdır.
- `SeaRetro.exe` ve ona ait DLL içindeki eski sunucu adresleri, kaynak kod/protokol ve yeni sunucu bilgileri olmadan güvenli biçimde değiştirilemez.

## 2 Aralık 2026 güncellemesi
- Ana sayfa ve oyun üst menüsüne `/account/` hesabı bağlantısı eklendi; hesap portalı Windows istemcisinin `bootstrap/app/account/` dizinine de kopyalandı.
- Kayıt doğrulamaları, kalıcı oturum, oturum kapatma ve parola kurtarma oturumu kontrolü eklendi.
- Bootstrap manifesti yeni dosyalar için SHA-256 değerleriyle yenilendi.
- `npm run build`, JavaScript sözdizimi kontrolleri, yerel `/` ve `/account/` HTTP kontrolleri ve manifest doğrulaması başarılı.
- Canlı Supabase testi ağ/DNS erişimi olmadığı için; Windows EXE derlemesi .NET SDK bulunmadığı için; gerçek oyun sunucusu entegrasyonu sunucu adresi/protokol bilgileri olmadığı için tamamlanmış sayılmaz. Ayrıntı `BUILD-REPORT-TR.md` içindedir.

## Alternatif oyun varlıkları — 2 Aralık 2026

Orijinal görsel paketleri kaynak arşivinde bulunmadığı için, eksik görsellerin yerine prosedürel alternatifler eklendi:
- Gemi yönleri için 4 yönlü, 6 karelik SVG animasyon alternatifi.
- Canavarlar için çıkma, bekleme, saldırı, ateş etme, dalma ve ölme durumları.
- Kraken için gövde/dokunaç alternatifi ve 23 karelik dokunaç döngüsü.
- Harita sahnesi için prosedürel deniz/ada alternatifi.

Bu maddeler **alternatif kodun eklenmesi** bakımından tamamlandı; orijinal sanat dosyaları bulunmuş sayılmaz. Gerçek tarayıcı ve Windows istemcisinde animasyonların görsel/etkileşim testi, 52 haritanın gerçek ada/koordinat doğrulaması, sunucu bağlantısı ve uçtan uca oynanış testi tamamlanmadan proje "tam oynanabilir" olarak işaretlenemez.

