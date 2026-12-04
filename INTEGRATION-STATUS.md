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

## 4 Aralık 2026 — entegrasyon kontrolü ve yeni durum

### Portal ile orijinal oyun istemcisi
- [x] Yeni giriş/kayıt akışı, ayrı oyuncu merkezi ve oyun rotaları kaynakta mevcut: `/`, `/account/`, `/home/`, `/play/`.
- [x] Orijinal Pixi oyun istemcisi, portal modülleri ve WebSocket istemci kodu dağıtım ağacında mevcut.
- [x] Oyuncu merkezinden oyun portalına aynı alan adı üzerinden geçiş kodu mevcut.
- [x] `scripts/build.mjs` düzeltildi: `/play/` girişine `game/local-playground.js` eklenmesi kaldırıldı; gerçek oyun rotası artık yerel savaş simülasyonunu yüklememeli.
- [x] Derleme kontrolü, yerel simülasyonun gerçek `/play/` girişinde bulunmasını hata sayacak şekilde değiştirildi.
- [ ] Bu son değişiklikten sonra GitHub Actions derlemesi henüz doğrulanmadı.
- [ ] Tarayıcıda gerçek oyun oturumu, oturum bileti ve WebSocket el sıkışması uçtan uca denenmedi.

### Mevcut kod ile gerçek sunucu arasındaki engel
- `New-Site/config.js` içinde `gameSocketUrl` boş bırakılmış. İstemci yapılandırılmış bir WSS adresi verilmezse bulunduğu alan adında `/ws` yolunu dener.
- İstemci paketinde eski `ws.searetro.com` adresi ve eski alan adı için yedek bağlantı mantığı da bulunuyor. Yeni sunucu adresi/protokolü doğrulanmadan bu adresi tahminî bir adresle değiştirmek güvenli değil.
- `scripts/NEW-SERVER-CONNECTION-TEMPLATE.md` yalnızca örnek bağlantı sözleşmesidir; gerçek sunucu değildir.
- Supabase tarafında yalnızca Auth kullanıcısına bağlı `player_profiles` tablosu ve RLS politikaları mevcut. Oyun sunucusu kimlik doğrulamasıyla token alışverişi yapan doğrulanmış bir köprü yok.
- Ayrı oyun sunucusu, WebSocket gateway, `/api/ws-ticket` bileti üreten backend ve Render dağıtım yapılandırması bu dalda doğrulanmış değil.

### Görsel ve oyun verisi
- Orijinal istemci yükleyicileri/kod paketleri mevcut; bu, görsel dosyalarının da mevcut olduğu anlamına gelmiyor.
- Önceki statik taramada 1.361 görsel/veri/font yolunun 1.357'si eksik görünüyordu. Kritik harita/atlas dosyaları ve orijinal gemi/canavar sprite paketleri hâlâ eksik olarak işaretli.
- Prosedürel gemi/canavar/harita çizimleri orijinal oyun görsellerinin yerine geçmez; gerçek oyun ekranının orijinal varlıklarla doğrulanması bekleniyor.
- Bu eksikler için sahte dosya veya uydurma sunucu yanıtı eklenmedi.

### Güncel ilerleme tablosu
| İş paketi | Durum | Kanıt / sonraki doğrulama |
|---|---|---|
| Giriş/kayıt ve web hesabı | Kod mevcut; canlı servis testi bekliyor | Supabase gerçek kayıt, doğrulama, giriş/çıkış |
| Yeni ana sayfa ve portal menüleri | Kaynakta mevcut | Her menü hedefi ve oturum davranışı tarayıcıda test edilmeli |
| Orijinal oyun istemcisinin bağlanması | Kod ve derleme rotası mevcut | Gerçek tarayıcıda Pixi sahnesi açılışı |
| Yerel simülasyonun gerçek oyundan ayrılması | Derleme betiğinde düzeltildi | Yeni CI ve `/play/` çıktısı kontrolü |
| Orijinal oyun görsel/harita dosyaları | Eksik | Kaynak oyun varlık paketleri gerekli |
| Gerçek oyun sunucusu ve WebSocket | Bloke | Gerçek host, port, TLS, protokol ve ticket API gerekli |
| Web hesabı–oyun hesabı köprüsü | Bloke | Sunucu tarafı kimlik doğrulama sözleşmesi gerekli |
| Görev, filo, pazar, savaş ve ödül işlemleri | İstemci arayüz/kodları mevcut; canlı işlemler kanıtlanmadı | Gerçek sunucu yanıtlarıyla uçtan uca doğrulama |
| Canlı oyuncu testi | Kullanıcı tarafından sonraki aşamaya bırakıldı | Entegrasyon ve otomatik kontroller bittikten sonra |

**Tamamlanma ölçütü:** Yalnızca kodun veya menünün bulunması yeterli değildir. Gerçek oyun sunucusuna bağlanma, orijinal oyun sahnesinin açılması, hareket/savaş/harita geçişi, hesap eşleşmesi ve portal işlemlerinin sunucu yanıtlarıyla doğrulanması gerekir. Canlı oyuncu denemesi, bu teknik kontrollerin ardından kullanıcı tarafından yapılacaktır.

## 4 Aralık 2026 — ek kontrol: menü, hesap ve CI

- [x] Ana sayfanın üst menüsünde Ana Sayfa, Kamara, Tersane, Tüccar, Pazar Yeri, Taverna, Barınak ve Donanma alt menüleri kodda mevcut.
- [x] Ana sayfa kartları aynı alan adındaki `/play/?portal=...` hedeflerine bağlı; `scripts/build.mjs` izin verilen portal bölüm kimliklerini oyun portalı modülüne bağlıyor.
- [ ] Bu bağlantıların her biri gerçek oyun oturumunda açılarak kontrol edilmiş değil. Kodda rota eşleşmesi olması sunucu işlemlerinin çalıştığını kanıtlamaz.
- [x] Supabase kayıt/giriş/şifre sıfırlama ve profil oluşturma tetikleyicisi kaynakta mevcut.
- [ ] `account/app.js` oturum mesajı açıkça web hesabının oyun sunucusu kimlik doğrulamasına henüz bağlı olmadığını söylüyor. Profil tablosu oyun hesabı değildir.
- [ ] `New-Site/config.js` ve derleme çıktısındaki `gameSocketUrl` boş. İstemcinin beklediği WebSocket sunucusu ve bilet API'si yok; gerçek bağlantı kurulamaz.
- [ ] Depoda gerçek Render sunucu projesi, Docker/Render yapılandırması veya oyun protokolünü uygulayan sunucu servisi doğrulanmadı.
- [ ] Orijinal gemi/ada/deniz sprite dosyaları kaynak ağaçta yok. Statik varlık denetiminde 1.361 referansın 1.357'si eksik; prosedürel çizimler orijinal görseller değildir.

### CI ve oyun girişindeki son düzeltmeler
- [x] `/play/` girişinden `game/local-playground.js` yüklemesi kaldırıldı.
- [x] Derleme betiği artık yerel simülasyonun gerçek oyun girişine eklenmesini hata sayıyor.
- [x] GitHub Actions rota smoke testindeki eski “/play/ içinde local-playground bulunmalı” şartı kaldırıldı; gerçek oyun girişinin simülasyonsuz olması şartına çevrildi.
- [x] Actions iş akışının push dal listesine `integration/all-game-systems-work` eklendi.
- [ ] Bu son commit dizisi için yeni CI sonucu henüz tamamlanmış olarak doğrulanmadı. Önceki yeşil CI sonuçları yeni değişikliklerin testi yerine geçmez.

### İlerleme değerlendirmesi — kod entegrasyonu / canlı çalışma ayrımı
| Alan | Kod entegrasyonu | Canlı çalışma |
|---|---|---|
| Yeni ana sayfa ve portal | 90% — mevcut sayfa ve oturum kontrolü | Gerçek hesapla tarayıcı doğrulaması bekliyor |
| Eski ana menülerin aktarımı | 95% — üst/yan menü, alt menü ve kartlar mevcut | Her hedefin oyun içinde açılması bekliyor |
| Menülerin oyun portalına yönlendirilmesi | 90% — `portal=...` köprüsü ve izinli rota listesi mevcut | Oyun oturumunda bütün hedefler test edilmedi |
| Orijinal oyun ekranı | 70% — orijinal Pixi istemci paketi ve boot zinciri korunuyor | Eksik varlıklar ve sunucu nedeniyle tam açılış kanıtlanmadı |
| Gemi/harita/orijinal görseller | 20% — yükleyiciler ve metadata var, orijinal ikili dosyalar eksik | Gerçek görsel bütünlüğü sağlanmadı |
| Görev/filo/pazar/savaş | 35% — istemci arayüzü ve bazı akışlar mevcut | Gerçek sunucu işlemleri kanıtlanmadı |
| Web hesabı–oyun hesabı | 15% — Supabase web hesabı/profil var | Oyun sunucusu token köprüsü yok |
| Gerçek sunucu/WebSocket | 0% — yalnızca istemci bağlantı noktaları/şablon var | Sunucu servisi ve endpoint yok |
| Canlı oyuncu testi | Başlatılmadı | Kullanıcının son aşama doğrulaması |

**Bu oranlar canlı oynanabilirlik yüzdesi değildir; kaynak koddaki entegrasyon seviyesinin tahminidir.** Orijinal oyun görselleri ve sunucu protokolü bulunmadan görev/market/filo/savaş işlemlerini tamamlandı olarak işaretlemek doğru olmaz.

## 4 Aralık 2026 — gemi/harita ve mevcut oyun sistemleri yeniden denetimi

Bu denetimde “özellik yok” ile “özellik kodda var ama sunucuya/varlığa bağlanması tamamlanmamış” ayrımı yapıldı.

### Orijinal oyun sistemleri: kodda zaten mevcut
- [x] Orijinal oyun giriş paketi `/assets/index-rjvsJT9h-r3.js`, Pixi istemciyi ve oyun arayüzünü başlatıyor.
- [x] `portal-entry-Cw_I3ckv-r3.js`, orijinal oyun arayüzü ve portal oturum/bağlantı modüllerini yüklüyor.
- [x] `winter-interface-Bcyw_pT1-r3.js` içinde gerçek istemci protokolü, WebSocket/MessagePort taşıması, hareket (`move`), saldırı (`attack`), top/zıpkın, onarım, görev ve portal işlem mesajları mevcut.
- [x] Görev kabul/ödül akışları `acceptQuest` ve `claimQuestReward` isteklerini ve sunucu yanıtı/questGeneration doğrulamasını kullanıyor.
- [x] Filo, filo adaları/kuleleri, pazar, açık artırma, tüccar, top/cephane, yetenek ve gemi geliştirme bölümleri orijinal portal paketinde mevcut.
- [x] Yeni ana sayfa menüleri `/play/?portal=...` adresleriyle bu mevcut bölümlere yönlendiriliyor. Derleme betiği izinli rota listesini oyun portalı modülüne ekliyor.
- [ ] Menü rotalarının hepsi tarayıcıda açılarak uçtan uca test edilmedi.
- [ ] İşlemlerin gerçek sunucudan yanıt aldığı doğrulanmadı. Arayüz ve istemci protokolünün bulunması, sunucu tarafı hizmetin çalıştığı anlamına gelmez.

**Sonuç:** Görev/filo/pazar/savaş sistemlerini sıfırdan yazmak gerekmiyor. Ana iş mevcut orijinal oyun modüllerini koruyarak portal menülerine bağlamak ve gerçek sunucu bağlantısı üzerinden doğrulamak.

### Gemi, harita ve orijinal görseller: kod ile dosyalar ayrı
- [x] Gemi yükleyicisi mevcut: `captured-ship-assets-L7mZEfzV-r3.js` ve `ship-library-CFTnIAT2-r3.js`.
- [x] Gemi animasyonları için gerçek dosya yolu sözleşmesi mevcut: `/assets/har-light/ships/ship_{id}.json`, animasyon anahtarı `har_ship_{id}`.
- [x] Gemi/nesne envanter manifesti 584 kayıt ve 21.942 kaynak kare metaverisi bekliyor.
- [x] Harita yükleyicisi `map-scene-DBS7AyKl-r3.js`, harita/ada verilerini ağ üzerinden yüklemeye çalışıyor; klasik dünya haritası modülü de mevcut.
- [ ] Depoda gemi animasyon JSON/atlas ikilileri ve 13 deniz texture paketi bulunmuyor.
- [ ] `monster-sheets/index.json` boş (3 bayt); özgün Kraken/canavar atlas ikilileri yok.
- [ ] `map/islands.json` ve `map/maps52/islands.json` dosyaları özgün ada görselleri değil, açıkça `procedural-island-fallback-masks` kaynağını belirten maske verileri.
- [ ] `map/procedural-maps.json` da prosedürel harita yerleşimleri içeriyor; orijinal deniz/ada çizimleri yerine geçmez.
- [ ] `optional-artwork-manifest.json` 680 dosya yolunu listeliyor ancak bu yolların hedefindeki 13 `sea-textures-*.json` paketi repoda bulunmuyor.
- [ ] Bu nedenle kod ve yükleyiciler entegre olsa da orijinal görsel bütünlüğü henüz tamamlanmış sayılamaz.

### Öncelikli, düzeltilmiş ilerleme
| Öncelik | Alan | Kod/entegrasyon seviyesi | Açıklama |
|---|---|---:|---|
| 1 | Gemi, harita ve orijinal görseller | 30% | Yükleyici, atlas sözleşmesi, harita modülü ve manifestler var; asıl atlas/texture/animasyon dosyaları eksik |
| 2 | Görev, filo, pazar, savaş ve diğer sistemler | 75% | Orijinal istemci ve portal bölümleri mevcut; yeni menü rota köprüsü var; tüm rotalar ve sunucu işlemleri canlı test edilmedi |
| 3 | Orijinal oyun ekranı | 75% | Orijinal Pixi istemci ve portal modülleri korunmuş; eksik kaynak görselleri ve sunucu yüzünden tam açılış kanıtlanmadı |
| 4 | Gerçek oyun sunucusu/WebSocket | 0% | Gerçek sunucu servisi ve doğrulanmış WSS endpoint bulunmuyor |
| 5 | Web hesabı–oyun hesabı | 15% | Supabase web hesabı mevcut; oyun sunucusuna güvenli token köprüsü yok |

**Öncelik kararı:** Yeni görev/filo/pazar/savaş motoru yazılmayacak. İlk olarak orijinal oyun paketinin eksik görsel/atlas/texture kaynakları bulunup mevcut yükleyicilerin beklediği tam yollara aktarılacak; aynı anda mevcut portal menülerinin oyun içindeki doğru bölümlere bağlanması korunacak. Ardından gerçek sunucu adresi ve kimlik doğrulama köprüsüyle işlemler doğrulanacak.

## 4 Aralık 2026 — kullanıcı talimatı: varlık yükleme yok, eski ana sayfa verisini bağla; hesap köprüsünü denetle

### Gemi/harita/görseller için doğru yaklaşım
- [x] Kullanıcı yeni gemi/harita/görsel dosyası yüklenmesini istemiyor; bu iş için yeni varlık üretimi veya yüklemesi yapılmayacak.
- [x] Yeni ana sayfanın mevcut HTML/CSS'i kendi deniz haritası görsel alanını (SVG tabanlı dekoratif map-art) çiziyor; bu, oyunun gerçek harita sahnesi değildir.
- [x] Orijinal oyun sahnesinin yükleyicileri zaten `portal-entry` tarafından çağrılıyor: `game-assets`, `map-scene`, `ship-view`, `worldmap-classic52-bridge`, `ship-library` ve HUD modülleri.
- [x] Eski oyun portal paketi `home-DL-p9wh--r3.js` içinde gemi yönetimi, tersane, depo, top/cephane, harita ve görev/filo/pazar bölümleri ile bunlara ait durum/route tanımları mevcut.
- [ ] Yeni ana sayfa görsel alanındaki SVG dekoru gerçek oyun haritasına bağlanmış değil. Bu alan gerçek harita gibi sunulmamalı; doğru entegrasyon, ilgili menünün mevcut orijinal oyun ekranındaki harita/oyun bölümüne yönlendirilmesidir.
- [ ] Eski portal kodundaki bazı yerel oyuncu verileri `searetro.portal2009.v2:<player>` localStorage anahtarı altında tutuluyor. Bunlar eski portalın istemci tarafı verileridir; Supabase profili veya doğrulanmış sunucu envanteri değildir. Yeni markalı portalda eski marka varlıkları kopyalanmadan yalnızca gereken ekran/route işlevleri kullanılmalıdır.
- [ ] Yeni ana sayfaya mevcut oyunun gemi/harita verileri için ayrıca dosya yükleme veya yeni atlas üretimi yapılmayacak. Var olan orijinal oyun yükleyicileri ve aynı origin altındaki dosyalar korunacak.

### Hesap sistemi ile oyun hesabı — kesin kontrol
- [x] Yeni web kayıt/giriş Supabase Auth kullanıyor; kayıt sırasında `user_metadata.player_name` gönderiliyor.
- [x] `supabase/schema.sql` yeni Auth kullanıcısı için `player_profiles` satırı oluşturacak trigger tanımlıyor; oyuncu adı benzersiz ve 3–20 karakter.
- [x] `/home/` oturum kontrolü Supabase `getSession()` ve `onAuthStateChange()` ile yapılıyor.
- [x] Orijinal oyun istemcisinin ayrı oyun girişi hâlâ `login` mesajıyla `name` ve `password` gönderiyor; `searetro.name` yalnızca son kullanılan oyun kullanıcı adını hatırlıyor.
- [x] Orijinal oyun WebSocket istemcisi kendi oyun sunucusu bağlantısını kuruyor. Supabase access token'ı oyun sunucusuna aktaran doğrulanmış bir ticket/token exchange akışı bulunmadı.
- [x] `account/app.js` oturum mesajı açıkça “Bu web hesabı, oyun sunucusu kimlik doğrulamasına henüz bağlanmış değildir.” diyor.
- [ ] Dolayısıyla mevcut durumda yeni sitede kayıt olmak, orijinal oyun sunucusunda aynı hesapla otomatik oturum açtırmıyor. İki hesap sistemi henüz birleşmiş değil.
- [ ] Bunu güvenli biçimde birleştirmek için sunucu tarafında Supabase JWT doğrulayan bir ticket endpoint'i ve oyun sunucusunda bu bileti kabul eden doğrulanmış bir auth adapter gerekir. Tarayıcıya oyun şifresi, Supabase service-role anahtarı veya taklit token yazılmamalı.
- [ ] Gerçek oyun sunucusu ve auth protokolü olmadan istemci tarafında sahte “tek hesap” bağlantısı eklenmeyecek. Mevcut oyun giriş ekranını korumak gerekiyor.

### Güncellenen yaklaşım
1. Orijinal oyun ekranı ve yükleyiciler korunacak; yeni ana sayfadaki menüler uygun mevcut oyun bölümlerine yönlendirilecek.
2. Eski portalın menü/route/state davranışları incelenecek; eski marka, logo, metin ve site görünümü taşınmayacak.
3. Görsel/harita için yeni dosya yüklenmeyecek; zaten mevcut orijinal oyun varlıkları ve yolları kullanılacak.
4. Hesap birleştirme, gerçek sunucuya Supabase JWT -> kısa ömürlü oyun bileti -> oyun oturumu akışı eklenmeden tamamlandı sayılmayacak.


## 4 Aralık 2026 — son entegrasyon işi (integration dalı)

- [x] Derleme betiğine yeni oyuncu merkezindeki `/play/?portal=...` bağlantılarını tarayan kontrol eklendi. Her bağlantının izinli portal rotası olması ve özgün portal modülünde karşılığının bulunması bekleniyor.
- [x] Derleme, özgün portal girişinin Pixi oyun varlıkları, harita sahnesi, gemi görünümü, dünya haritası köprüsü ve gemi kütüphanesi modüllerini yüklediğini doğruluyor.
- [x] Oyun sunucusu adresi için `GAME_SOCKET_URL` ve durum servisi için `GAME_SERVER_STATUS_URL` derleme ortamı değişkenleri eklendi. WSS/HTTPS biçimleri doğrulanıyor; canlı derlemede düz `ws://` reddediliyor. Değerler verilmezse boş kalır; hiçbir sunucu adresi uydurulmadı.
- [ ] Bu yeni derleme kontrollerinin GitHub Actions üzerinde başarılı çalıştığı henüz doğrulanmadı.
- [ ] Yeni ana sayfa bağlantılarının tarayıcıda tek tek açılması ve oyun sunucusu yanıtlarıyla doğrulanması henüz yapılmadı.
- [ ] Yeni web hesabı ile oyun hesabı hâlâ birleştirilmedi. Supabase Auth oturumu var; oyun istemcisi ayrı oyun sunucusu `login` mesajıyla ad/parola bekliyor. Supabase oturumunu oyun sunucusunun kabul ettiği süreli bilete dönüştüren backend endpoint'i ve sunucu tarafı JWT doğrulaması bu depoda bulunmuyor.
- [ ] Gerçek oyun sunucusu bağlantısı hâlâ tamamlanmadı. `GAME_SOCKET_URL` için gerçek WSS adresi ve protokol uyumlu sunucu gerekiyor; `/api/ws-ticket` endpoint'i de mevcut backend'de doğrulanmadı.
- [ ] Gemi/harita ekranına erişim orijinal Pixi oyun istemcisi ve onun mevcut modülleri üzerinden korunuyor; ancak oyuncu oturumu açılarak deniz haritasına geçiş, gemi hareketi ve harita geçişleri canlı sunucuda test edilmedi.
- [ ] Tersane, filo, pazar, görev ve savaş işlemlerinin her biri için gerçek sunucu yanıtı/işlem sonucu testi tamamlanmadı. Portalda mevcut arayüz ve protokol çağrılarının bulunması tek başına işlemlerin sunucuda çalıştığını kanıtlamaz.

**Dal güvenliği:** Bu değişiklikler yalnızca `integration/all-game-systems-work` dalındadır. `main` dalına aktarılmadı ve canlıya dağıtılmadı. Orijinal oyun ekranı ve mevcut oyun varlıkları korunmuştur; yeni gemi/harita görseli yüklenmedi, yerel savaş simülasyonu gerçek oyun olarak kullanılmadı.
