# Eksik oyun varlıklarını güvenli içe aktarma

Bu işlem, orijinal oyun kaynak paketi elinizde olduğunda aynı dosyaları hem web hem Windows istemcisine yerleştirir. Mevcut dosyalar varsayılan olarak ezilmez.

## Kullanım

1. Orijinal oyun varlık ZIP'ini ayrı bir klasöre çıkarın.
2. Çıkarılan klasörün içinde `assets/`, `ui/`, `map/` veya `atlas/` klasörlerinden en az biri bulunmalı.
3. Proje kökünde çalıştırın:

```bash
npm run import:game-assets -- --source "D:/OyunKaynaklari"
```

Var olan hedef dosyaları da orijinal kaynakla değiştirmek için yalnızca kaynak paketin doğru olduğundan emin olduktan sonra:

```bash
npm run import:game-assets -- --source "D:/OyunKaynaklari" --overwrite
```

## Ne yapar?

- `assets/`, `ui/`, `map/`, `atlas/` ağaçlarını göreli yollarını koruyarak aktarır.
- Aynı dosyaları `Vercel-Site/` ve `Windows-Client/bootstrap/app/` içine kopyalar.
- PNG/JPEG/GIF/WebP dosyalarının dosya imzasını kontrol eder.
- JSON dosyalarını ayrıştırarak doğrular.
- Boş/bozuk dosyaları reddeder.
- Sembolik bağlantıları ve hedef dizin dışına çıkan yolları reddeder.
- `--overwrite` verilmedikçe mevcut dosyaları değiştirmez.

## Önemli sınır

Bu araç görsel, animasyon, harita veya atlas üretmez ve SWF dosyalarını PixiJS atlaslarına dönüştürmez. Kaynak pakette bulunmayan dosyalar bu araçla tamamlanamaz. İçe aktarma sonrasında `npm run verify:game-assets -- --strict` çalıştırılmalı; ayrıca oyunun gerçek ekranında yükleme/animasyon testi yapılmalıdır.
