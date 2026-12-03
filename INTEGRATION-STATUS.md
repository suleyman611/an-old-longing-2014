# An Old Longing 2014 — Entegrasyon ve doğrulama durumu

## Yeni sayfa akışı
- `/` — Korsan temalı giriş / kayıt / tanıtım ekranı.
- `/home/` — Oturum açmış oyuncunun ana yönetim sayfası.
- `/account/` — Hesap işlemleri ve parola sıfırlama alanı.
- `/play/` — Mevcut oyun SPA'sı; ana sayfadaki başlat düğmesi yeni sekme açar.
- Oyun SPA'sının mutlak `/assets/...` istekleri için derlenmiş oyun dosyaları kök `assets/` altında da korunur.

## Dosya dağılımı
- `GAME-ASSET-PLACEMENT-MAP.md`, eski istemci kaynak gruplarının `assets/`, `ui/`, `map/` ve `atlas/` hedefleriyle eşlemesini açıklar.
- `scripts/build.mjs`, bu dağılım haritasını `dist/GAME-ASSET-PLACEMENT-MAP.md` olarak yayın çıktısına kopyalar.
- Kaynak pakette bulunmayan dosyalar taşınmış gibi gösterilmez; gerçek dosya ve şema doğrulaması beklenir.

## Kaynak kodda bulunan sistemler
- Pixi tabanlı oyun ve harita sahnesi (`map-scene`).
- Gemi görünümü ve güverte/top yuvası çizimi (`ship-view`, `drawDecks`).
- Gemi kataloğu ve donanım verileri (`ship-library`).
- Mühimmat görselleri ve savaş efektleri (`ammo-visuals`, `action-effect-assets`).
- Canavar/gemi varlık yükleyicisi (`captured-ship-assets`).
- HUD, navigasyon, mini harita, görev ve savaş arayüzü.
- Oyun metinlerinde denizde bir noktaya tıklayınca geminin oraya seyretmesi ve hedefe tıklama/ateş akışı anlatılıyor.

## Derleme ve yerel HTTP doğrulaması
- `scripts/build.mjs`, derlemeyi `.dist-staging` dizininde tamamlar; başarılı doğrulamadan sonra `dist/` ile değiştirir. Derleme hata verirse önceki `dist/` korunur.
- `.github/workflows/build.yml`, Node.js 22 ile sözdizimi, derleme ve dört ayrı ekranın yayın dosyalarını otomatik kontrol eder; başarılı çıktıyı Actions artifact olarak saklar.
- 2 Aralık 2026 tarihli son GitHub Actions çalışması başarılı: Node.js sözdizimi kontrolü, `npm run build`, dört ekranın dosya/bağlantı smoke testi ve 179 dosyalık dağıtım artifact yüklemesi tamamlandı. [Çalışma #6](https://github.com/suleyman611/an-old-longing-2014/actions/runs/46841573181).
- Aynı başarılı derleme günlüğü oyun varlıklarının hâlâ eksik olduğunu doğruluyor: 1.361 statik yolun 1.357'si eksik; 26 yerel HTML referansı çözümlenemiyor. Bu eski rapordaki “6 kritik harita/atlas verisinin tamamı eksik” ifadesi güncel kaynak ağacı için geçerli değildir: 3 Aralık 2026 tarihinde `map/maps.json`, `map/islands.json`, `map/maps52/islands.json`, `map/procedural-maps.json` ve `atlas/monster-pixijs-frames.json` mevcut olarak doğrulandı. `atlas/fx-index.json` ve `atlas/ammo-index.json` ise hâlâ eksik.
- `npm run build` başarılı.
- `node --check build.mjs`, `node --check scripts/dev.mjs`, `node --check account/app.js` başarılı.
- Yerel HTTP smoke testinde `/`, `/home/`, `/account/`, `/play/`, `/assets/...` ve `/account/app.js` istekleri HTTP 200 döndü.

## Tamamlanmamış / dış bağımlı parçalar
- JS, CSS, HTML ve XML kaynakları birlikte tarandı: 1.361 benzersiz statik görsel/veri/font yolu bulundu; 1.357'si kaynakta eksik, 4'ü mevcut font dosyası. Dinamik şablon yolları tahmin edilmedi.
- Kritik `/map/maps.json`, `/map/islands.json`, `/map/maps52/islands.json`, `/atlas/fx-index.json`, `/atlas/ammo-index.json`, `/atlas/monster-pixijs-frames.json` dosyaları bulunamadı.
- Dört ana ZIP arşivi karşılaştırıldı: iki FINAL arşivi aynı; FINAL, UPDATED sürümüne yalnızca mevcut `dist/` derleme çıktısını ekliyor, oyun kaynak görsellerini/harita verilerini artırmıyor.
- Ek 155 MB `an-old-longing-20142.zip` arşivi de açılıp incelendi: bu, projenin Git deposu ve Windows masaüstü sarmalayıcısıdır. `Windows-Client/bootstrap/app/` web uygulamasının kopyasını içerir; orijinal `client/res`, SWF, gemi/canavar/ada sprite paketi veya gerçek harita atlasları içermez.
- Bu arşivdeki 7 font dosyası, `favicon.ico`, `favicon.png` ve `apple-touch-icon.png` zaten `Vercel-Site/` içinde doğru konumda bulunuyor ve derlemede `dist/` köküne kopyalanıyor. `scripts/build.mjs` artık bu 10 sunum varlığının her derlemede mevcut olmasını zorunlu doğruluyor.
- `Vercel-Site/assets/` içinde 56 dosya (42 JS, 7 CSS, 7 font) var; site kaynak ağacında yalnızca favicon ve apple-touch-icon olmak üzere 2 gerçek raster görsel bulunuyor. Eksik yolların dağılımı: `/ui/` 689, `/assets/` 640, `/map/` 20, `/atlas/` 8. Oyun sprite görselleri ile harita/atlas dosyaları arşivlerde yer almıyor.
- Bu nedenle 1/1–20/1 haritalarının gerçek ada/deniz görselleri, NPC ve canavar sprite atlasları bu paketten tek başına eksiksiz üretilemiyor.
- Gerçek oyun sunucusu adresi/protokolü ve oyun hesabıyla Supabase hesabı arasında doğrulanmış kimlik köprüsü yok. Statik HTTP testi, canlı giriş veya sunucuya bağlanma testi değildir.
- Orijinal oyun ayarları ve ateş etme davranışı değiştirilmedi. Sağ tık hedef seçiminin kaynak kodda gerçekten bağlı olduğu ayrıca doğrulanmadı; mevcut metinler tek tık hedef seçimi ve çift tık/Attack düğmesiyle ateş akışını tarif ediyor.

Eksik görsel/veri dosyaları yerine sahte placeholder koyulmadı; bu, eksiksiz oyunmuş gibi yanlış izlenim vermemek içindir.

## Alternatif varlıklar ve oynanabilirlik durumu — 2 Aralık 2026

Kullanıcı onayıyla, orijinal ikili görseller bulunamayan alanlarda prosedürel alternatifler kullanılabilir. Bu yaklaşım aşağıdaki şekilde sınıflandırılır:

- [x] Gemi kayıt kataloğu (584 kayıt) ve kare metaverisi korunuyor.
- [x] Gemi yönleri için prosedürel SVG animasyon alternatifi kodu eklendi (4 yön, 6 karelik temel döngü).
- [ ] Orijinal 584 gemi görselinin birebir karşılığı — kaynak paketinde bulunamadı; prosedürel çizim orijinal görsel değildir.
- [ ] Gemi dönüş, hasar ve batma animasyonlarının gerçek oyun döngüsünde görsel testi.
- [x] Canavar kimlik/katalog kayıtları korunuyor.
- [x] Canavarlar için çıkma, bekleme, saldırı, ateş etme, dalma ve ölme durumlarına prosedürel animasyon alternatifi kodu eklendi.
- [x] Kraken için gövde/dokunaç prosedürel alternatif kodu ve 23 karelik dokunaç döngüsü eklendi.
- [ ] Canavar ve Kraken animasyonlarının gerçek oyun döngüsünde görsel testi.
- [x] Harita/deniz/ada için kaynak eksikliğinde prosedürel sahne alternatifi kodu eklendi.
- [ ] 52 haritanın gerçek ada koordinatları, harita geçişleri ve her haritanın ada içeriği kaynak verilerle doğrulanmalı.
- [ ] Web ve Windows istemcisinde uçtan uca gerçek oynanış testi.

**Önemli:** [x] işaretleri alternatif uygulama kodunun depoya eklendiğini belirtir; orijinal sanat varlıklarının bulunduğunu veya animasyonların gerçek tarayıcı/Windows oyun oturumunda uçtan uca test edildiğini göstermez. Bu nedenle oyunun tamamen çalışır durumda olduğu henüz onaylanamaz. Derleme/CI başarısı tek başına gerçek oyun sunucusu, giriş, hareket, savaş, market işlemleri veya canlı dağıtımın çalıştığını kanıtlamaz. Sunucu adresi/protokolü ve gerçek istemci testi tamamlanmalıdır.



## Ana sayfa, oyun ekranı, haritalar ve görev akışı — 3 Aralık 2026

### Ayrı ekran mimarisi
- `/` giriş/kayıt ekranıdır; `account/` akışı korunur.
- `/home/` portal/oyuncu merkezidir. Ana sayfa menüleri ve alt sayfaları `home-DL-*.js` içindeki mevcut portal yönlendirme sistemiyle çalışır.
- `/play/` aynı istemcinin ayrı deniz sekmesi girişidir. Ana sayfadaki denize açılma işlemi `seaTab` nonce ve tek kullanımlık sunucu bileti akışını kullanır; oyun HUD'ındaki `Liman` bağlantısı `/home/` adresine döner.
- Ana sayfa panelleri ile deniz HUD pencereleri ayrı kalır; Taverna/Görevler portal paneli ile oyun içi Görevler penceresi aynı sunucu görev durumunu ayrı arayüzlerde sunar.

### Harita kataloğu ve geçiş
- `map/maps.json` 52 normal harita kaydı içerir; 1-1–20-1 ana haritaları ile 1-2/1-3/1-4 gibi yan haritalar da katalogdadır.
- `map/procedural-maps.json` 52 haritanın her biri için 4096×4096 sahne ölçüsü, harita kimliği, su teması, ada koordinatları ve görsel yerleşim tanımları içerir. Kayıt başına 5–7 ada vardır; 17-1–20-1 gibi üst harita grubunda kutup su teması kullanılır.
- `worldmap-classic52` harita seçicisi oyuncu seviyesine göre erişimi sınırlar. Normal Dünya Haritası düğmesinden açıldığında harita hücresine tıklamak yalnızca seçimi gösterir; bu tek başına harita değiştirme isteği göndermez.
- Gerçek harita değiştirme yolu, mevcut istemcide Işınlanma eşyasının `openWorldMapPicker` penceresini açması ve seçilen harita kimliğini `{t:"bonusMap", action:"teleportItem", mapId}` mesajıyla oyun sunucusuna göndermesidir. Sunucu bu eylemi doğrulayıp yeni harita oturumunu başlatmalıdır.
- `map-scene` önce `/map/{harita-adı}.json` dosyasını yükler; bulunamazsa `procedural-maps.json` içindeki ilgili düzeni kullanır. Su/ada dokuları bulunamadığında SVG tabanlı prosedürel görsel yedeği üretir. Bu, haritaların aynı tek arka planı kullanması yerine harita başına ayrı yerleşim ve su görünümü oluşturur; ancak orijinal ada sprite'larının bulunduğu anlamına gelmez.

### Görev sistemi
- Portal ve oyun HUD görev arayüzleri sunucudan gelen `quests`, `storyOffers`, `questOffers`, `questGeneration`, sınav ve günlük hak verilerini kullanır.
- İstemci görev alma, bırakma ve ödül toplama işlemlerini sırasıyla `{t:"quest", action:"accept"}`, `abandon` ve `complete` mesajlarıyla sunucuya gönderir. İlerleme ve ödül doğrulaması istemcide uydurulmaz; sunucu durumundan gelir.
- Portal açıklamalarında 10 görev vericiden 101 hikâye görevi ve Kral/Esir/Hazine Avı tekrarlanabilir görev kategorileri tanımlanmıştır. Bu açıklamalar görev sisteminin kapsamını belgelese de gerçek görev tekliflerinin ve ilerleme kayıtlarının sunucudan gelmesi gerekir.

### Yeni sunucu bağlantısı — doğrulanmamış
- `scripts/build.mjs` tarafından üretilen `config.js` içinde `gameSocketUrl` şu anda boş bırakılmıştır.
- `supabase/schema.sql` yalnızca oyuncu profili ve Supabase Auth bağlantısını tanımlar; oyun görevleri, harita geçişleri, ekonomi/envanter ve canlı oyun oturumu için sunucu tarafı tabloları/protokol uygulaması bu şemada yoktur.
- Bu nedenle portal/oyun arayüzü, harita kataloğu, prosedürel harita yerleşimleri ve istemci görev mesajları kaynakta mevcuttur; fakat yeni sunucuya gerçek bağlantı, harita geçişinin sunucu tarafından tamamlanması, görevlerin kalıcı kaydı ve canlı çok oyunculu oynanış henüz doğrulanmış değildir. Boş sunucu adresi yerine sahte endpoint eklenmemelidir.
