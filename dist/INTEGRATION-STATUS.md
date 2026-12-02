# An Old Longing 2014 — Entegrasyon ve doğrulama durumu

## Yeni sayfa akışı
- `/` — Korsan temalı giriş / kayıt / tanıtım ekranı.
- `/home/` — Oturum açmış oyuncunun ana yönetim sayfası.
- `/account/` — Hesap işlemleri ve parola sıfırlama alanı.
- `/play/` — Mevcut oyun SPA'sı; ana sayfadaki başlat düğmesi yeni sekme açar.
- Oyun SPA'sının mutlak `/assets/...` istekleri için derlenmiş oyun dosyaları kök `assets/` altında da korunur.

## Kaynak kodda bulunan sistemler
- Pixi tabanlı oyun ve harita sahnesi (`map-scene`).
- Gemi görünümü ve güverte/top yuvası çizimi (`ship-view`, `drawDecks`).
- Gemi kataloğu ve donanım verileri (`ship-library`).
- Mühimmat görselleri ve savaş efektleri (`ammo-visuals`, `action-effect-assets`).
- Canavar/gemi varlık yükleyicisi (`captured-ship-assets`).
- HUD, navigasyon, mini harita, görev ve savaş arayüzü.
- Oyun metinlerinde denizde bir noktaya tıklayınca geminin oraya seyretmesi ve hedefe tıklama/ateş akışı anlatılıyor.

## Derleme ve yerel HTTP doğrulaması
- `npm run build` başarılı.
- `node --check build.mjs`, `node --check scripts/dev.mjs`, `node --check account/app.js` başarılı.
- Yerel HTTP smoke testinde `/`, `/home/`, `/account/`, `/play/`, `/assets/...` ve `/account/app.js` istekleri HTTP 200 döndü.

## Tamamlanmamış / dış bağımlı parçalar
- Kodda referans verilen 608 statik resim/veri dosyası kaynak klasörde bulunamadı.
- Kritik `/map/maps.json`, `/map/islands.json`, `/map/maps52/islands.json`, `/atlas/fx-index.json`, `/atlas/ammo-index.json`, `/atlas/monster-pixijs-frames.json` dosyaları bulunamadı.
- Bu nedenle 1/1–20/1 haritalarının gerçek ada/deniz görselleri, NPC ve canavar sprite atlasları bu paketten tek başına eksiksiz üretilemiyor.
- Gerçek oyun sunucusu adresi/protokolü ve oyun hesabıyla Supabase hesabı arasında doğrulanmış kimlik köprüsü yok. Statik HTTP testi, canlı giriş veya sunucuya bağlanma testi değildir.
- Orijinal oyun ayarları ve ateş etme davranışı değiştirilmedi. Sağ tık hedef seçiminin kaynak kodda gerçekten bağlı olduğu ayrıca doğrulanmadı; mevcut metinler tek tık hedef seçimi ve çift tık/Attack düğmesiyle ateş akışını tarif ediyor.

Eksik görsel/veri dosyaları yerine sahte placeholder koyulmadı; bu, eksiksiz oyunmuş gibi yanlış izlenim vermemek içindir.
