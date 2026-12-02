# An Old Longing 2014 — Oyun varlıkları dosya dağılımı

Bu dosya, oyun kodunun kullandığı gerçek URL köklerini ve eski istemci kaynaklarının hangi gruba ait olduğunu tanımlar. Dosya adı veya içeriği doğrulanmadan bir görsel başka bir klasöre taşınmaz.

## Yayın dizinindeki kesin kökler

```text
Vercel-Site/
├── index.html                 # Oyun uygulamasının SPA kabuğu
├── assets/                    # Derlenmiş JS/CSS, fontlar ve oyun görselleri
│   ├── fonts/
│   ├── ammunition/
│   ├── cannons/
│   ├── har-light/ships/
│   ├── gmk/
│   ├── collectibles-2017/
│   ├── companions/
│   └── ...                    # Kodda referans verilen diğer kategoriler
├── ui/                        # Pencere, düğme, HUD ve dönemsel arayüz görselleri
│   ├── 2014/
│   └── 2017/
├── map/                       # Deniz/ada harita verileri ve su/harita dokuları
│   ├── maps.json
│   ├── islands.json
│   └── maps52/
│       └── islands.json
└── atlas/                     # Sprite atlas indeksleri ve animasyon kare eşlemeleri
    ├── fx-index.json
    ├── ammo-index.json
    ├── monster-pixijs-frames.json
    ├── ships-index.json
    ├── ships-registration.json
    └── monster-index.json
```

## Kaynak paketten tanınabilen eski istemci grupları

Eski istemci paketlerinde görülen `client/res` kaynak grupları içerik türüne göre şöyledir:

| Kaynak klasörü | İçerik | Yayın tarafındaki hedef |
|---|---|---|
| `client/res/ships/` | Oyuncu/NPC gemi görselleri ve tanımları | `Vercel-Site/assets/har-light/ships/` ve gemi atlas kayıtları; dosya şeması doğrulanarak |
| `client/res/monster/` | Canavar görselleri ve animasyon kaynakları | `Vercel-Site/assets/` canavar kaynakları + `Vercel-Site/atlas/monster-*.json` |
| `client/res/maptiles/` | Deniz/harita karo dokuları | `Vercel-Site/map/` |
| `client/res/minimaps/` | Küçük harita görselleri | `Vercel-Site/map/` veya kodun açıkça istediği minimap alt yolu |
| `client/res/effects/`, `client/res/fx/` | Patlama, duman, su ve savaş efektleri | `Vercel-Site/assets/` efekt grupları + `Vercel-Site/atlas/fx-index.json` |
| `client/res/items/` | Eşya ve envanter görselleri | `Vercel-Site/ui/2014/items/` veya kodun referans verdiği `assets` alt yolu |
| `client/res/uiElements/`, `client/res/gui/`, `client/res/uiConfig/` | Pencereler, düğmeler, HUD ve arayüz yapılandırmaları | `Vercel-Site/ui/2014/` veya `Vercel-Site/ui/2017/` |

**Önemli:** Bu tablo içerik sınıflandırmasıdır; her kaynak dosyanın doğrudan kopyalanabileceği anlamına gelmez. Örneğin SWF dosyaları, PixiJS'in beklediği PNG/WebP + JSON atlas biçimine dönüştürülmeden ilgili JSON atlas dosyasının yerine konamaz. Dosyanın gerçek şeması ve oyundaki referansı kontrol edilmeden yeniden adlandırma yapılmaz.

## Kodun kritik olarak istediği veri dosyaları

- `/map/maps.json`
- `/map/islands.json`
- `/map/maps52/islands.json`
- `/atlas/fx-index.json`
- `/atlas/ammo-index.json`
- `/atlas/monster-pixijs-frames.json`
- Ayrıca kodda gemi ve canavar kayıtları için `/atlas/ships-index.json`, `/atlas/ships-registration.json` ve `/atlas/monster-index.json` yolları bulunur.

## Eski istemci kaynakları teslim edildiğinde uygulanacak sıra

1. Arşivi aç; `client/res`, `api` ve varsa DLC/manifest dosyalarını bul.
2. Dosya envanterini çıkar; dosya uzantısı, boyut, başlık ve gerçek içerik türünü kontrol et.
3. Yukarıdaki kaynak gruplarına göre sınıflandır; orijinal dosya adlarını ve göreli yollarını koru.
4. SWF/atlas kaynaklarını oyunun beklediği biçime dönüştür; animasyon kare sırasını ve yön/ölüm/saldırı durumlarını koru.
5. Çıktıları yalnızca kodun doğrulanmış URL yollarına yerleştir.
6. Her referansın HTTP 200 döndüğünü, JSON şemasını ve PixiJS yüklemesini doğrula.
7. Kraken'in özel tentacle animasyonu dahil canavar kare dizilerini ayrı test et.

## Şu anki kaynak paketinin sınırı

İncelenen ZIP arşivlerinde gerçek `client/res`, SWF, gemi/canavar/ada sprite paketi veya harita atlasları yok. Kaynak web uygulamasında iki raster görsel (favicon ve apple-touch-icon) bulunuyor. Bu nedenle eksik oyun görselleri ve harita verileri bu arşivlerden üretilemez; sahte dosya veya boş JSON ile doldurulmaz.


## Kullanıcının sağladığı görsel referansları (2026-12-02)

Bu beş görsel Library'den açılıp görüntülendi. Bunlar ekran/yerleşim referansıdır; kaynak sprite veya animasyon atlası olarak değerlendirilmez.

| Görsel dosyası | Doğrulanan içerik | Uygulama alanı |
|---|---|---|
| `image.png` (1230×1194) | SeaRetro ana sayfası; üst durum çubuğu, altın/inci/kristal/mojo bakiyeleri, ANA SAYFA/KAMARA/TERSANE/TÜCCAR/PAZAR YERİ/TAVERNA/DONANMA menüleri, deniz haritası paneli, sohbet, etkinlik mağazası, oyuncu kartı ve başlangıç görevleri | Ana sayfa bileşen yerleşimi ve 2014 görsel dilinin referansı |
| `image(2).webp` (2048×1053) | Oyun içi deniz sahnesi; oyuncu gemisi ve yardımcı gemi, deniz zemini, mini harita, etkinlik alanı, sohbet, envanter ve alt HUD/kısayol çubuğu | Ayrı oyun ekranının HUD ve sahne yerleşimi |
| `image(1).webp` (1269×1298) | SeaRetro yükleme ekranı, logo ve yükleme aşaması göstergesi | Oyun açılış/yükleme ekranı |
| `image(1).png` (299×275) | ANA SAYFA açılır menüsü: Ana Sayfa, Haberler, Wiki, Başlangıç Rehberi | Ana sayfa gezinme menüsü |
| `image(3).webp` (261×232) | Küçük boyutlu ek görsel; çözünürlük ve içerik nedeniyle tek başına oyun atlası kanıtı değil | Yalnızca görsel referans; kaynak varlık olarak otomatik yerleştirilmez |

### Entegrasyon kuralları

- Üç ana alan ayrı kalır: giriş/kayıt, ana sayfa ve oyun ekranı. Ana sayfa ile oyun ekranı birbirinin yerine geçirilmez.
- Ana sayfa ekranındaki Market, Tersane, Kamara, Taverna ve Donanma gezinmesi ayrı işlev/ekran bağlantılarını korur.
- Oyun ekranında gemi sahnesi, mini harita, sohbet, envanter, kısayol çubuğu ve HUD ayrı katmanlar olarak ele alınır; ekran görüntüsünün tamamı arka plan olarak oyuna basılmaz.
- Referans ekran görüntülerinden kırpılan gemi/canavar pikselleri animasyon sprite'ı veya yön karesi olarak kullanılmaz. Gerçek kare dizileri ve atlas eşlemeleri kaynak dosyadan gelmelidir.
- Bu görsellerin yüklenmiş olması, altı kritik harita/atlas JSON dosyasının veya 584 gemi kaydının işaret ettiği PNG dosyalarının pakette bulunduğunu tek başına kanıtlamaz. Her gerçek dosya ayrıca dosya sistemi ve şema kontrolünden geçmelidir.

## Gerçek oyun yükleyicisinin doğrulanmış özel gereksinimleri

Kod incelemesinde `captured-ship-assets` ve `ship-library` modüllerinin kullandığı yollar ayrıca doğrulandı:

- Gemiler: `/atlas/ships-index.json`, `/atlas/ships-registration.json` ve bunların işaret ettiği `/atlas/<atlas-adı>.json` + atlas görseli. Her gemi için `assets/har-light/ships/ship_<id>.json` varsayımı doğru değildir.
- Canavarlar: `/atlas/monster-index.json`, `/atlas/monster-pixijs-frames.json`, `/atlas/monster-sheets/index.json` ve indeksin gösterdiği atlas görselleri.
- Kraken gövdesi (`boss_600`): `/atlas/monster-sheets/KrakenBoss.json` ve `KrakenBoss.webp`.
- Kraken dokunaçları (`boss_602`): öncelikli `KrakenTentacle.json` + `KrakenTentacle.webp` clip atlası; alternatif olarak 23 kareli `Tentacle.png` dokusu. Alternatif dokuda kareler 133×175 px, 7 sütun düzeninde kesilir (en az 931×700 px).

## Yeniden açılan arşivlerin sonucu (2026-12-02)

Beş yüklenmiş ZIP doğrudan açılarak dosya adları ve gerçek dosya uzantıları tarandı. `an-old-longing-20142.zip` içinde 931 kayıt, diğer arşivlerde 522, 531 ve iki FINAL arşivinde 633'er kayıt bulundu. Bu arşivlerde oyun sprite'ı/atlası veya SWF dosyası yok; PNG dosyaları favicon ve uygulama simgeleriyle sınırlı. DLL/EXE dosyaları .NET/WebView2 istemci çalışma dosyalarıdır; bunlar gemi/harita/canavar görsel atlası olarak doğrulanmadı.

`ship-unverified.json` içinde 584 envanter kaydı ve toplam 21.942 olarak bildirilen `sourceFrameCount` metaverisi var. Ancak bu sayı kare görsellerinin pakette bulunduğunu göstermez: beş arşivdeki 584 `preview` yolunun hiçbiri mevcut değil. `playable:true` olarak işaretli tek kayıt `ship_searetro_7_single` olup onun da `/assets/ships/design/ship_searetro_7_single.png` önizleme dosyası yok. Bu nedenle 584 kaydın tamamı oynanabilir olarak sunulamaz.

Bu bulgular doğrultusunda `scripts/verify-game-assets.mjs` gerçek yükleyici yollarını, Kraken'in alternatif dokunaç yüklemesini, JSON ve görsel dosyası imzalarını denetleyecek şekilde güncellendi. Katı CI kapısı, gerçek kaynaklar gelene kadar başarısız kalır; normal derleme ve ekran rotası testleri ayrı çalışır.


## Derlenmiş paketlerde bulunan animasyon çalışma kodu (ayrı doğrulama)

Güncel `Vercel-Site/assets` derlenmiş JS paketleri ayrıca tarandı. Bu paketlerde gerçek çalışma kodu ve varlık referansları mevcuttur:

- `captured-ship-assets-*.js`: 19 normal canavar adı, dört yön/sütun üzerinden kare toplama, Kraken `boss_600` gövde ve `boss_602` dokunaç clip yükleyicisi; ayrıca 23 kareli `Tentacle.png` yedeği.
- `ship-library-*.js`: gemi atlas kütüphanesi, gemi/enkaz/nesne kare metaverileri.
- `game-assets-*.js`: mermi, savaş, kritik vuruş, Kraken mermisi/etkisi, tamir ve yeniden doldurma animasyonlarının yükleme referansları.
- `optional-effect-assets-*.js`: çok sayıda efekt karesinin `/boot/sea-textures-*.json` atlas paketlerine eşlenmesi.
- `map-scene-*.js`: su dokusu, ada görselleri ve harita JSON yükleme kodu.

Bu bulgu önceki “animasyon sistemi/kodu yok” şeklinde yorumlanmamalıdır: animasyon oynatma ve yükleme kodu derlenmiş paketlerde vardır. Ancak Git ağacında bu kodların çağırdığı `/boot/sea-textures-*.json`, `/atlas/*`, `/map/*` ve tekil sprite görselleri bulunmuyor. Kodun varlığı kaynak karelerin veya atlas paketlerinin varlığı değildir. Bu nedenle animasyon motoru korunur; eksik doku ve harita dosyaları tamamlanmadan gerçek gemi/canavar animasyonunun ekranda oynadığı doğrulanamaz.

CI doğrulayıcısı artık bu derlenmiş çalışma paketlerinin beklenen kod imzalarını da ayrı kontrol eder; “animasyon yükleyici kodu var” ile “animasyon görsel kaynağı var” sonuçlarını birbirine karıştırmaz.
