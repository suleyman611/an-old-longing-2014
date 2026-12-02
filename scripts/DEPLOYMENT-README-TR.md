# An Old Longing 2014 — Render / Vercel dağıtım paketi

## Üç ekranın adresi

- `/account/` — Giriş / Kayıt. Başarılı girişten sonra `/` adresindeki ana sayfaya geçer.
- `/` — Ana Sayfa / Oyuncu Merkezi. Bu sekme açık kalır.
- `/play/` — Oyun istemcisi. Ana sayfadaki "Oyunu Başlat" bağlantısı bunu yeni tarayıcı sekmesinde açar.

## Render ayarları

- Root Directory: boş
- Build Command: `npm run build`
- Publish Directory: `dist`
- Environment Variables: mevcut Supabase URL ve anon/publishable key kaynak dosyada yapılandırılmışsa boş bırakın; örnek değişken eklemeyin.

## GitHub'a aktarım

Bu ZIP'in içindeki dosya ve klasörleri GitHub deposunun köküne yükleyin; `package.json` ve `scripts/build.mjs` depo kökünde bulunmalıdır. Mevcut proje dosyalarının üzerine yazın. Ardından `main` dalına commit/push yapın. Render otomatik dağıtımı başlatır.

## Bilinen sınırlar

- Derleme, `/`, `/account/` ve `/play/` giriş dosyalarını oluşturur ve kontrol eder.
- Kaynak arşivinde oyun HTML'inin işaret ettiği 26 görsel/UI dosyası yoktur; derleme bunları uydurmaz. Bu görseller tamamlanana kadar bazı oyun arayüzü ikonları eksik görünebilir.
- Bu paket web istemcisini yayınlar. Gerçek zamanlı oyun dünyası, oyuncu hareketi, savaş ve kalıcı oyun verileri için uyumlu bir oyun sunucusu gerekir. ZIP'te çalışan oyun sunucusu kaynak kodu/uygulaması doğrulanmamıştır.
