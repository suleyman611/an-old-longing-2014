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
