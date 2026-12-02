# An Old Longing 2014 — güncelleme ve test raporu

## Bu sürümde yapılanlar
- Ana oyun sayfasındaki hesap kartı ve oyun üst menüsündeki `Hesap / Kayıt` bağlantısı korunup doğrulandı.
- WebView istemcisinin `Windows-Client/bootstrap/app/account/` dizininde kayıt/giriş portalı ve parola sıfırlama sayfası bulunuyor.
- Supabase istemci kodunda kayıt, giriş, kalıcı oturum, çıkış ve parola sıfırlama akışları mevcut.
- Supabase SQL şeması yeniden çalıştırılabilir hale getirildi; oyuncu adı benzersizliği ve kullanıcıya anlaşılır hata eklendi.
- Yeni web alan adı olarak projede zaten kullanılan `https://an-old-longing-2014.vercel.app/` ana site ve Launcher ayarlarına işlendi.
- Launcher derleme betiği, Windows istemcisini publish klasörüne kopyalayacak şekilde düzeltildi. Launcher oyun başlatma ve otomatik güncelleme güvenlik nedeniyle kapalı kalır.
- Site HTML dosyaları Windows WebView kopyasına eşitlendi; bootstrap manifestindeki tüm SHA-256 değerleri yeniden hesaplandı.

## Bu ortamda doğrulanan kontroller
- `npm run build` başarılı.
- `account/app.js` ve `account/reset.js` JavaScript sözdizimi kontrolleri başarılı.
- Yerel HTTP önizlemede `/`, `/account/`, `/account/app.js`, `/account/supabase-config.js`, ana oyun JS paketi ve `/legal/terms.html` yanıtları HTTP 200 döndü.
- Bootstrap manifestindeki 87 dosyanın tamamı mevcut; boyut ve SHA-256 değerleri eşleşiyor.
- ZIP arşiv bütünlük testi başarılı.

## Hâlâ dış bağımlılığa bağlı / tamamlanmamış işler
- Supabase URL'sine bu çalışma ortamından DNS erişimi sağlanamadı (`Could not resolve host`). Gerçek kayıt, e-posta doğrulama, giriş, çıkış ve parola yenileme testleri yapılamadı. Supabase SQL şeması panelde çalıştırılmalı ve Auth redirect/SMTP ayarları kontrol edilmeli.
- Oyun sunucusunun hostname/IP, port, WebSocket/API protokolü ve oturum doğrulama sözleşmesi verilmedi. Oyun istemcisini yeni sunucuya bağlamak bu nedenle tamamlanmadı.
- Bu Linux ortamında .NET SDK kurulu değil. Yeni Windows Launcher EXE'si derlenmedi; Windows 10/11 + .NET 8 SDK ile `New-Launcher/BUILD-WINDOWS.bat` çalıştırılmalı.
- Eski istemci EXE/DLL dosyalarında `searetro.com` adresi ve eski güncelleme ayarları gömülü. Kaynak kod ve uyumlu yeni sunucu/protokol olmadan bu ikili dosyaları değiştirmek güvenli değil. Launcher'da otomatik güncelleme kapalıdır.
- Bazı yasal metinlerde eski destek e-postası, Discord ve ödeme sağlayıcı bağlantıları bulunuyor. Yeni iletişim/ödeme/topluluk adresleri verilmediği için bunlara tahmini adres yazılmadı. Yeni adresler sağlandığında güncellenmelidir.

## Kullanıcıdan gerekenler
1. Yeni oyun sunucusunun hostname/IP, port, WebSocket/API URL'leri ve protokol dokümanı.
2. Supabase projesinde SQL çalıştırılması ve Auth e-posta/redirect ayarlarının tamamlanması.
3. Yeni destek e-postası, Discord/topluluk ve ödeme sayfası bağlantıları (eski kanallar değişecekse).
4. Launcher EXE'sini üretmek için Windows 10/11 ve .NET 8 SDK bulunan makine.
