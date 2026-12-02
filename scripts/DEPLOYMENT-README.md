# An Old Longing 2014 — kaynak ve yayın projesi

Bu proje, sağlanan ZIP içindeki mevcut derlenmiş web sitesini korur ve yanına yeni bir `/account/` üyelik portalı ekler. `Windows-Client/` içindeki mevcut oyun istemcisi değiştirilmeden saklanmıştır.

## Yerel önizleme
- Node.js 18 veya üzeri gerekir.
- `npm run dev` komutu ile `http://localhost:4173` adresini aç.
- `npm run build` komutu dağıtım dosyalarını `dist/` klasörüne hazırlar.

## GitHub ve Vercel
1. Bu projenin tüm içeriğini yeni GitHub deposunun köküne yükle.
2. Vercel'de depoyu import et.
3. Framework Preset: **Other**.
4. Build Command: `npm run build`.
5. Output Directory: `dist`.
6. Yayınlandıktan sonra ana site `/`, hesap ekranı `/account/` adresindedir.

## Supabase bağlantısı (üyelik ekranı için)

Bu ZIP içindeki `account/supabase-config.js` dosyasında Supabase Project URL ve publishable key alanları tanımlıdır; canlı erişim bu pakette doğrulanamamıştır. Publishable key tarayıcıda kullanılmak üzere tasarlanır; gizli anahtar değildir.
1. Supabase bağlantı bilgileri `account/supabase-config.js` dosyasına girilmiştir.
2. Supabase SQL Editor'de `supabase/schema.sql` dosyasını bir kez çalıştırarak oyuncu profili tablosunu ve yeni kullanıcı tetikleyicisini oluştur.
4. Supabase Authentication > URL Configuration bölümünde Site URL değerini yayınlanan Vercel domainine ayarla. Redirect URL listesine `https://an-old-longing-2014.vercel.app/account/` ve `https://an-old-longing-2014.vercel.app/account/reset-password.html` adreslerini ekle.
5. E-posta doğrulama ve SMTP ayarlarını Supabase Auth bölümünden yapılandır.

**Güvenlik:** Tarayıcıya yalnızca publishable/anon key konur. `service_role` veya secret key asla `account/supabase-config.js`, GitHub ya da frontend içine konmamalıdır.

## Önemli sınırlar
- ZIP'te web sitesinin kaynak projesi değil, derlenmiş statik çıktısı bulunuyordu. Bu nedenle ana siteyi olduğu gibi korudum; hesap portalını yeni kaynak kod olarak ekledim. Ana sitenin tüm orijinal bileşenleri React/Vite kaynak koduna dönüştürülmüş değildir.
- Supabase kayıt/giriş ve profil tablosu, Supabase bilgileri girilip SQL ve Auth ayarları yapıldıktan sonra çalışır.
- Bu üyelik sistemi otomatik olarak eski oyun sunucusuna hesap açmaz. ZIP'te gerçek oyun sunucusunun GL1/TEST1 API-WebSocket adresleri ve sunucu tarafı hesap doğrulama entegrasyonu bulunmuyor. Bunlar olmadan web hesabı ile oyun istemcisi hesabının aynı olması garanti edilemez.
- Windows oyun istemcisi mevcut dosyalarıyla korunmuştur. Kaynak kodu bulunmadığı için EXE/DLL iç bağlantıları değiştirilmemiştir.
