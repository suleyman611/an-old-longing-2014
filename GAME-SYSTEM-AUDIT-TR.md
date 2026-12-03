# An Old Longing 2014 — Tam Sistem Envanteri ve Entegrasyon Denetimi

Bu belge, `main` dalındaki mevcut istemci dosyaları ve paket içi yardım/metaveri kayıtları incelenerek hazırlanmıştır. Kaynakta olmayan oyun kuralları, ödül miktarları veya sanat dosyaları varmış gibi gösterilmez.

## 1. Harita sistemi

### Normal deniz haritaları
- `Vercel-Site/map/maps.json`: 52 kayıt içerir. İlk 20 kayıt `1-1`–`20-1`; kalanlar `1-2`–`19-2` aralığındaki yan haritalardır.
- `worldmap-classic52` kataloğu 52 benzersiz ad/numara/seviye eşleşmesini doğrular.
- Harita sınırına yaklaşınca geçiş onayı çıkar; kabul edilince sonraki haritaya geçilir. Bazı haritalar minimum seviye ister.
- Harita seçici oyuncu seviyesini, mevcut haritayı ve filo adası sahipliğini kullanır.
- `map/procedural-maps.json`: 52 harita için prosedürel yerleşim üretir. Bu veri özgün harita dokusu değildir.
- `map/islands.json` ve `map/maps52/islands.json`: 312 prosedürel ada kenar maskesi içerir. Özgün ada sprite atlası değildir.

### Özel/bonus haritalar
İstemci kodu şu grupları tanır:
- Dört Zodyak haritası: Başak (Virgo), Oğlak (Capricornus), Yay (Sagittarius), Yengeç (Cancer).
- Eski renkli bonus haritalar.
- Beyaz avantaj ve kış bonus haritaları.
- Işık Haritası (`map-light`), Behemoth Haritası (`map-behemoth`) ve Kraken/raid sınıfı.
- Zodyak görsel sınıflandırmasında `map-zodiac-106` ve `map-zodiac-112` kimlikleri kullanılır.

Bonus harita katalog satırları sunucu durumundan gelir: `source`, `mapId`, `scrollPieces`, `waves`, `totalNpcs`, `totalHp`, `totalRewards`, `guaranteedBonuses`. İstemci bu verileri Bonus Haritalar penceresinde gösterir; parça ilerlemesi, mevcut dalga ve haritaya giriş kontrol edilir. Tamamlanmış harita için sahiplik yoksa giriş reddedilir.

### Aruba Kazanı ve parça toplama
Paket içi Türkçe rehber metninde doğrulanan kurallar:
- Her gün 1 ücretsiz Mojo; ek Mojo 100 İnci.
- 1 / 5 / 10 / 50 / 100 adetlik atışlar.
- Aruba Kazanı dört aktif Zodyak haritasının parşömen parçalarını verir.
- Tamamlanmış haritanın mükerrer parçası Joker'e dönüşür.
- 5 Joker biriktiğinde sonraki atışta otomatik kullanılır; 1–5 Joker için ödül çarpanı ×2–×6.
- Bonus Haritalar penceresi parça sayısını, dalga ilerlemesini ve bitiş ödül havuzunu izler.
- Güvenli koşullarda denizdeyken de Bonus Haritalar penceresinden giriş yapılabilir.

Rehberde Aruba atış havuzu için belirtilen oranlar: %49,7 elit cephane, %24,8 destek malzemeleri, %10,5 Zodyak parşömen parçaları, %15 anlık güçlendirmeler. Bunlar istemci rehberindeki oranlardır; canlı sunucu drop tablosunun ayrıca doğrulanması gerekir.

### Zodyak haritaları bitiş ödül havuzları
Aşağıdaki oranlar istemci rehberinde listelenen olasılıklı bitiş ödülleridir; her tamamlamada garanti değildir.

| Harita | Tasarım / özel ödül | Süreli destek ve eşya havuzu |
|---|---|---|
| Başak | Tasarım yok; Kral/Kraliçe Nimeti %0,5 | 7 gün +%5 top hasarı %50; 7 gün +10.000 DP %50 |
| Oğlak | Kara Mojo %5; Venom %5; 7 günlük Kral/Kraliçe Nimeti %0,5 | 14 gün +%5 hasar %34; 14 gün +20.000 DP %34; 14 gün 9. Mojo Güvertesi %7; 15 Sis Bombası %10; 5 Durdurulamaz %5 |
| Yay | Knochenschiff %5; Rackabones %5; 7 günlük Kral/Kraliçe Nimeti %0,5 | 14 gün +%7 hasar %28; 14 gün +30.000 DP %28; 14 gün 9. Mojo Güvertesi %14; 20 Kana Susamışlık %13; 8 Durdurulamaz %7 |
| Yengeç | Coronis %15; 7 günlük Kral/Kraliçe/Kristal Nimeti %1 | 14 gün 9. Mojo Güvertesi %35; 14 gün +%7 hasar %20; 14 gün +40.000 DP %15; 25 Işınlanma %10; 10 Durdurulamaz %5 |

Sunucu katalog verisi ayrıca her haritanın toplam dalga ödüllerini, NPC sayısını ve toplam DP'sini sağlar. Bu dinamik sayılar bu depo kopyasında sabitlenmiş değildir; canlı katalogdan alınmalıdır.

## 2. Casus sistemi

Casus arayüzü gerçek oyun HUD'unda `#sea-spy` / `#win-spy` olarak oluşturulur; üst çubuğa düğme eklenir. Taverna yardım/portal kataloğunda da `Casus (Taverna)` olarak listelenir.

İstemci eylemleri:
- Oyuncu adı veya ID ile arama (`search`) — ücretsiz.
- Denizdeki oyuncuyu konumlandırma (`locate`).
- Gemi profilini inceleme (`profile`).
- Takip edilen oyuncular listesi (`wanted`) ve listeden çıkarma.
- Hedef denizde değilse ücret alınmadığına dair durum.
- İstek kimliği ile yinelenen ücret kesintisini önleme; 15 saniyelik yanıt zaman aşımı.

Konum raporu: rapor zamanı, harita adı/ID ve koordinatlar.
Gemi profili: seviye, rütbe, filo, gövde, HP, VP, toplar, menzil, dolum süresi, mürettebat, hız, bordalama saldırı/savunma, güverteler, elit sınıf ve BP. Bakiye ve cephane adetleri gizli tutulur.

Konumlandırma ve profil için İnci ücretleri yapılandırılabilir `Tt.locate` / `Tt.profile` değerlerinden alınır; bu dosya kopyasında ücret sayıları sabit metin olarak bulunmadığından tahmin edilmemelidir. Gerçek sonuç için sunucunun `t: "spy"` yanıtı gereklidir.

## 3. Raid / özel seferler

- Işık Tılsımı: 1–10 seviye aralığı için ortak Işık Haritası; her yeni giriş 1 tılsım, 60 dakika ziyaret.
- Behemoth Madalyonu: 11+ seviye için ortak Behemoth haritası; her yeni giriş 1 madalyon, günde toplam 4 saat.
- Raid girişinde seviye ve madalyon kontrolü bulunur.
- Raid dalgaları tamamlandıkça dalga ödülleri bildirilir; son dalgada tamamlanma bildirimiyle normal deniz haritasına dönüş yapılır.
- Raid enkazından gemi tasarımı veya Hazine Sandığı Anahtarı kazanma mesajları tanımlıdır.
- İstemci metinlerinde bazı raidlerin henüz oynanabilir olmadığı açıkça belirtilir; bu durum sunucu tarafı doğrulama olmadan tamamlandı sayılmaz.

## 4. Görevler, sınavlar ve diğer oyun sistemleri

İstemci/portal metinleri ve eylem akışlarında görülen sistemler:
- Meyhane görevleri: görev alma, hedef/koordinat takibi, tamamlanma ve ödül alma.
- Korsan sınavları: 1–20 seviye; TP, korsan sayısı, ateş eden top, cephane ve altın gereksinimleri.
- Korsanlar ve bordalama: korsan ekipmanı, saldırı/savunma, yakalama ve ganimet.
- Şeref Salonu ve BP rütbeleri.
- Filo yönetimi, üyeler, başvurular, diplomasi, kasa/vergi, filo adaları ve kuleler.
- Pırıltılar, sandıklar, enkazlar ve deniz canavarları.
- Kraken: gövde ve dokunaç ayrı kaynaklar; dokunaç için 23 karelik fallback tanımı.
- Savaş HUD'u: hedef seçimi, ateş, zıpkın, tamir, buff/aksiyon eşyaları, mini harita ve sohbet.

Bunların gerçek ödül/hasar/HP miktarları ilgili sunucu yanıtı ve dinamik katalogla doğrulanmalıdır; istemci metnindeki örnek olay kayıtları canlı ödül kanıtı değildir.

## 5. Gemi tasarımları ve çizimleri

- `ship-unverified.json`: 584 gemi sprite kaydı.
- Bu kayıtlardan 583'ü `playable: false` ve `unverified`; yalnızca 1 kayıt oynanabilir olarak işaretli.
- Birçok kayıtta yön bilgisi ve doğrulanmış tasarım kimliği yoktur. Kare sayısı tek başına 4/8 yön animasyonu kanıtı değildir.
- `ship-library` ve `captured-ship-assets` özgün atlasları yüklemeye çalışır: `/assets/har-light/ships/ship_{id}.json`, `har_ship_{id}`.
- `animation-source-manifest.json` özgün gemi karelerinin gerektiğini açıkça belirtir.
- `ship-view` HP/VP, hasarlı/yanan durum, yön, yelken ve efekt gösterimini destekler; bunların çalışması gerekli özgün kare dosyalarının mevcut olduğu anlamına gelmez.

Gemi çizimleri ve animasyonları için bu depoda tam, doğrulanmış özgün kaynak paketi bulunmuş değildir. Prosedürel çizim/fallback, orijinal gemi tasarımı olarak sunulmayacaktır.

## 6. Canavar ve NPC kaynakları

- Canavar manifesti `npc_tiamat` ve `monster_1`–`monster_19` kimliklerini listeler.
- Desteklenen animasyon durumları: emerge, idle, attack, shoot, dive, die; yalnızca kaynak klip aralıkları mevcutsa.
- Kraken gövde (`boss_600`) ve dokunaç (`boss_602`) ayrı kaynaklardır.
- `monster-pixijs-frames.json` içinde gerçek sprite sheet kaydı yok; prosedürel fallback tanımları var.
- `monster-sheets/index.json` boş.
- Gerçek canavar atlasları/animasyonları eksik olduğu için tüm NPC'lerin özgün çizimleri doğrulanmış değildir.

## 7. Görsel ve varlık envanteri

- Opsiyonel efekt manifesti 680 yol / 13 bundle kaydı içerir; bu, tüm dosyaların fiziksel olarak depoda bulunduğunu tek başına kanıtlamaz.
- Önceki entegrasyon denetiminde 1.361 statik yolun 1.357'si eksik raporlanmıştı. Kaynak arşivlerinde özgün `client/res`, SWF, gemi/canavar/ada atlasları bulunmadığı kayıt altına alınmıştır.
- Normal harita düzeni ve ada maskeleri prosedürel yedektir; özgün ada ve deniz dokuları değildir.
- Orijinal varlıklar geldiğinde `npm run import:game-assets` ve `npm run verify:game-assets -- --strict` akışıyla web ve Windows istemcisine aynı göreli yollar korunarak aktarılmalıdır.

## 8. Entegrasyon ve doğrulama sınırı

- Ana portal `/home/` ve deniz istemcisi `/play/` ayrı tutulur.
- Casus, görev, bonus harita ve raid eylemleri istemci tarafından oyun sunucusuna mesaj gönderir.
- Gerçek WebSocket oyun sunucusu adresi/protokolü bu depoda doğrulanmış değildir. Bu nedenle canlı oyuncu konumu, gerçek inci tahsilatı, görev ödülü, harita transferi, NPC spawn/loot ve raid sonuçları uçtan uca doğrulanmış sayılamaz.
- UI/menü bağlantıları ve istemci mesaj üretimi, çalışan sunucu davranışıyla aynı şey değildir.

## İlgili kaynaklar
- `Vercel-Site/assets/index-rjvsJT9h-r3.js`
- `Vercel-Site/assets/home-DL-p9wh--r3.js`
- `Vercel-Site/assets/protocol-Dd3CLS-O-r3.js`
- `Vercel-Site/assets/ship-library-CFTnIAT2-r3.js`
- `Vercel-Site/assets/captured-ship-assets-L7mZEfzV-r3.js`
- `Vercel-Site/assets/ship-view-rXQFjYk6-r3.js`
- `Vercel-Site/assets/worldmap-classic52-BxrZSVd7-r3.js`
- `Vercel-Site/assets/worldmap-classic52-bridge-CVQjGXG9-r3.js`
- `Vercel-Site/map/maps.json`
- `Vercel-Site/map/procedural-maps.json`
- `Vercel-Site/ship-unverified.json`
- `Vercel-Site/atlas/animation-source-manifest.json`
- `Vercel-Site/atlas/monster-pixijs-frames.json`
- `Vercel-Site/atlas/monster-sheets/index.json`
- `INTEGRATION-STATUS.md`
- `NEW-SERVER-CONNECTION-TEMPLATE.md`


## 9. Önceden yüklenmiş arşiv ve video dosyalarının kontrolü

Library'deki `bootstrap.zip`, `an-old-longing-portal-menu-demo.zip` ve üç Lens ekran kaydı açılıp incelendi.
- `bootstrap.zip`: 471 arşiv girdisi; ağırlıklı olarak derlenmiş JS/CSS, HTML ve .NET çalışma zamanı dosyaları. Arşivde yalnızca 2 PNG bulundu (favicon/uygulama ikonu); `har-light/ships`, özgün gemi sprite atlası, canavar sheet'i, ada sprite'ı, bonus harita arka planı veya SWF kaynakları yok.
- `an-old-longing-portal-menu-demo.zip`: derlenmiş istemci ve portal örneği; özgün oyun sprite arşivi değil.
- Üç Lens MP4 dosyası ekran kaydıdır; özgün sprite/atlas kaynakları değildir. Kayıtlarda eski portalın Taverna > Casus sayfası, görev panosu, market ve deniz HUD'u görülür.
- Casus ekran kaydındaki fiyat kartı şu değerleri doğrular: oyuncu adı/ID araması ücretsiz; denizde konumlandırma 200 İnci; gemi profili 1.000 İnci. Gemi profili bakiye ve cephane adetlerini göstermez.
- Kayıt, Casus sayfasının Taverna sol menüsünde ve üst sekmelerinde bulunduğunu; görev panosunun aktif/alınabilir görevleri ve altın/TP maliyetlerini listelediğini gösterir.

Bu nedenle önceki denetimdeki 583 doğrulanmamış gemi ve eksik özgün çizim sonucu değişmemiştir. Video ekran görüntüleri arayüz referansı olarak kullanılabilir; bunlar oyun içinde kullanılabilecek yüksek çözünürlüklü şeffaf gemi sprite'larının yerine konulamaz.
