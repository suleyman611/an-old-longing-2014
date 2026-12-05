# Sonradan eklenecek sistemler — teknik hazırlık

Bu dal mevcut oyunu yeniden oluşturmaz. Ödeme, mağaza, VIP ve oyun protokolü entegrasyonları kapalı tutulur.

## Özellik bayrakları
- `PAYMENTS_ENABLED=false`
- `STORE_ENABLED=false`
- `VIP_ENABLED=false`
- `GAME_PROTOCOL_READY=false`

Bu ayarlar kod içinde güvenli varsayılanlardır. Ortam değişkenleriyle yanlışlıkla etkinleştirilemez; gerçek sağlayıcı ve protokol uygulaması yazılıp test edilmeden etkinleştirme yolu açılmaz.

## Ödeme / mağaza / VIP
- `GET /api/features`: istemcinin hangi özelliklerin kullanılabilir olduğunu bildirir.
- `GET /api/payments/status`: ödeme modülünün kapalı olduğunu bildirir.
- `POST /api/payments/checkout`: sağlayıcı kurulmadığı için `503 PAYMENT_PROVIDER_NOT_CONFIGURED` döndürür; ödeme başlatmaz.
- Mağaza ve VIP API'leri kapalıdır; ürün, fiyat, bakiye veya VIP yetkisi istemciden kabul edilmez.

İleride ödeme eklenirken sağlayıcı imzalı webhook doğrulaması, idempotency anahtarı, sunucu taraflı sipariş kaydı, para birimi/tutar doğrulaması, iade/iptal ve denetim kaydı gerekir. VIP yetkisi yalnızca doğrulanmış sunucu işlemiyle verilmelidir. Kart verisi bu projede tutulmamalıdır.

## Oyun arayüzü
Arayüzde mağaza/VIP alanları özellik bayrağı kapalıysa gösterilmemeli; eski metinler ve eski ödeme bağlantıları yeni kaynak metinlerden temizlenmelidir. Derlenmiş JS/CSS dosyalarını gelişigüzel metin değiştirme ile yamalamayın: kaynak dosya/build zinciri bulunmalı, kaynak güncellenip yeniden derlenmeli ve tüm dağıtım kopyaları aynı çıktıyla değiştirilmelidir.

## WSS ve oyun protokolü
WSS gateway yalnızca taşıma katmanıdır. Özgün 2014 istemcisinin handshake, mesaj şeması, auth-ticket, heartbeat, reconnect, oda/köy/oyuncu state ve hata kodları belgelenip adaptörle uygulanmadan `GAME_PROTOCOL_READY` açılmamalıdır.

## Güvenlik / yayın
- Supabase access token sunucu tarafında doğrulanır; istemciden gelen kullanıcı kimliği tek başına güvenilir değildir.
- Ödeme, mağaza, VIP ve oyun protokolü varsayılan kapalı kalır.
- Gerçek WSS hostu, Supabase yapılandırması ve istemci protokolü doğrulanmadan canlı oyun çalışıyor denmez.
