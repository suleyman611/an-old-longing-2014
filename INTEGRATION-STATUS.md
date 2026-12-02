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
- Aynı başarılı derleme günlüğü oyun varlıklarının hâlâ eksik olduğunu da doğruluyor: 1.361 statik yolun 1.357'si eksik; 26 yerel HTML referansı çözümlenemiyor ve 6 kritik harita/atlas verisinin tamamı eksik. Bu nedenle yeşil CI sonucu paketleme ve ekran rotalarını doğrular; tam oynanabilir oyunu doğrulamaz.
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
