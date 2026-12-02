# Oynanış özellikleri — entegrasyon değerlendirmesi

Bu belge, oyun istemcisinde görülen kod/arayüz izlerini gerçek oynanış doğrulamasından ayırır. Bir özellik için arayüz veya kod bulunması, sunucu ile uçtan uca çalıştığı anlamına gelmez.

## Kapsam ve korunacak alanlar

- Giriş ve kayıt ekranları bu entegrasyon çalışmasının dışında tutulur.
- Mevcut 52 harita kaydı, 584 gemi/nesne kaydı ve 20 canavar kimliği kaynak verisi korunur.
- Eksik orijinal atlaslar veya sunucu protokolü uydurulmaz.
- Sunucu daha sonra Render üzerinde kurulacağı için istemci tarafı ile sunucu bağlantı katmanı birbirinden ayrılır.

## Kaynak kod incelemesinde görülen istemci özellikleri

| Özellik | İstemci kodunda görülen iz | Değerlendirme |
|---|---|---|
| Oyuncu/hedef seçimi | HUD içinde hedef listesi, seçili hedef kimliği ve hedef ayrıntıları | Kod izi var; gerçek oturumda doğrulanmadı |
| PvP | PvP senaryo araç çubuğu, düello/durdurma/yenileme ve bot senaryosu arayüzleri | İstemci arayüzü var; canlı PvP sunucu doğrulaması yok |
| NPC ve canavar | NPC üretme/silme kontrolleri, canavar hedefleme ve animasyon yükleyicisi | İstemci tarafı parçalar var; algılama/takip/saldırı döngüsü uçtan uca doğrulanmadı |
| Hasar ve iyileştirme | Oyuncu hasarı, NPC hasarı, oyuncu iyileştirme ve tamir arayüzü izleri | Kod/arayüz izleri var; sunucu onayı ve gerçek HP değişimi doğrulanmadı |
| Harita geçişi ve ışınlanma | Harita geçişi, haritaya ışınlanma ve oyuncuya ışınlanma arayüzleri | İstemci kontrolleri var; sunucu koordinat/izin doğrulaması yok |
| Ödül ve ganimet | Ödül/ganimet mesajları ve altın, XP, inci, Mojo, kristal, ELP gibi ödül türleri | Gösterim/mesaj kodu var; ödülün sunucuya güvenli yazılması doğrulanmadı |
| Savaş efektleri | Mermi, hasar, kritik vuruş, yıldırım, kamera sarsıntısı ve efekt oynatımı | İstemci efekt kodu var; gerçek hasar hesabı ayrı doğrulanmalı |
| Batma ve yeniden doğma | HUD içinde batma/hasar/onarım efekt katmanları | Görsel/arayüz izleri var; gerçek oyun durumu geçişi doğrulanmadı |

## Mevcut engeller

1. Oyun istemcisi derlenmiş JavaScript paketleri halinde; okunabilir kaynak modülleri bu depoda görünmüyor. Büyük/minify edilmiş oyun paketlerine körlemesine yama yapmak kırılma riski taşır.
2. Gerçek oyun sunucusunun adresi, WebSocket/API sözleşmesi, mesaj şeması ve yetkilendirme kuralları henüz sağlanmış/doğrulanmış değil.
3. Katı oyun varlığı doğrulayıcısı; gemi, canavar, Kraken, harita ve efekt atlaslarının orijinal dosyalarını arıyor. Prosedürel SVG yedekleri orijinal atlasın yerini tutmaz.
4. Bu nedenle tarayıcıda gerçek oyuncu hesabıyla hareket, savaş, ödül yazımı, harita geçişi ve yeniden doğma testi tamamlanmış sayılamaz.

## Kabul testleri

Her test, sunucu hazır olduğunda gerçek iki test hesabı ve test NPC/canavarlarıyla yürütülmelidir. Sonuçlar PASS / FAIL / BLOCKED olarak kaydedilmelidir.

- [ ] Oturum açmış oyuncu deniz haritasına girer ve kendi gemisini görür.
- [ ] Deniz noktasına tıklama gemiyi seçilen koordinata götürür; hareket tamamlanınca sunucu durumu ile eşleşir.
- [ ] Oyuncu seçimi/ hedef kilidi hedef kimliğini doğru gösterir; hedef değişince eski hedef temizlenir.
- [ ] PvP saldırısı yalnızca geçerli menzil, hedef ve mühimmat koşullarında kabul edilir.
- [ ] Sunucu oyuncu hasarını hesaplar; istemcide HP/VP ve hasar göstergeleri sunucu cevabıyla güncellenir.
- [ ] NPC/canavar oyuncuyu algılar, menzile girince takip eder ve saldırır; hedef kaybolunca tanımlı davranışa döner.
- [ ] NPC/canavar ölümü, ödül ve ganimet tek sefer yazılır; istemci tekrarlı ödül üretemez.
- [ ] Tamir/iyileştirme, bekleme süresi ve kaynak maliyeti sunucuda doğrulanır.
- [ ] Batma, yeniden doğma, harita geçişi ve ışınlanma sunucu durumuyla tutarlıdır.
- [ ] Gemi/canavar animasyonları hareket, saldırı, hasar, dalma ve batma durumlarıyla senkron kalır.
- [ ] 52 harita, sınır koordinatları ve harita başına ada yerleşimleri doğrulanır.
- [ ] Masaüstü istemcisi ile web istemcisi aynı hesap/oyun durumu sözleşmesini kullanır.

## Çalıştırılabilir depo kontrolleri

Yerel/CI kontrolleri:

```bash
npm run build
npm run verify:game-assets
npm run verify:game-assets -- --strict
```

- `npm run build`: yayın paketi ve rota kopyalarını doğrular.
- `npm run verify:game-assets`: varlık manifestlerini, dosya imzalarını ve istemci yükleyici referanslarını denetler.
- `--strict`: eksik orijinal oyun varlıklarını hata olarak ele alır.

Bu kontroller gerçek oyun sunucusuna bağlanmaz ve uçtan uca oynanış testi yerine geçmez.

## Değerlendirme sonucu

**Durum: KISMEN HAZIR / SUNUCU TESTİ BEKLİYOR.**

İstemci paketinde hedef, PvP arayüzü, NPC yönetimi, iyileştirme/tamir, harita geçişi, ödül ve efektlerle ilişkili kod izleri bulunuyor. Bunları yeniden yazmak yerine önce sunucu mesaj sözleşmesiyle eşleştirmek gerekir. Sunucu bilgileri olmadan bu özelliklere "çalışıyor" etiketi verilmeyecek. Eksik orijinal görseller de gerçek kaynak varlığı gibi sunulmayacak.
