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
