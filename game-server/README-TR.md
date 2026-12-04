# An Old Longing 2014 — özel sunucu altyapısı

Bu servis, özel sunucunun ilk dağıtılabilir temelidir. Node.js 20+ ve Railway uyumludur.

## Sağlanan uç noktalar

- `GET /health` ve `GET /status`: servis durumu ve JSON durum bilgisi
- `GET /api/session`: Supabase Auth erişim token'ını sunucu tarafında doğrular
- `wss://<deployment-domain>/ws`: WebSocket gateway giriş noktası

## Railway ortam değişkenleri

- `SUPABASE_URL`: Supabase proje URL'si
- `SUPABASE_ANON_KEY`: Supabase publishable/anon anahtarı
- `MAX_PLAYERS`: gösterilecek kapasite (varsayılan 1000)
- `SERVER_VERSION`: sunucu sürümü
- `MAINTENANCE_MODE`: bakım modu için true/false
- `ALLOWED_ORIGIN`: web istemcisi origin'i
- `GAME_PROTOCOL_READY`: yalnızca özgün istemci protokol adaptörü tamamlanıp test edildikten sonra true yapılmalı

## Yerel çalıştırma

```sh
cd game-server
npm install
npm start
```

Servis varsayılan olarak `http://localhost:8080/health` adresinde sağlık kontrolü sunar.

## Önemli — henüz oyun sunucusu değildir

Bu dağıtım gerçek bir WSS adresi ve çalışan HTTP altyapısı sağlar; ancak özgün 2014 oyun istemcisinin handshake, mesaj şeması, oturum ve oyun durumu protokolü henüz bağlanmış değildir. Bu nedenle WebSocket bağlantısı güvenli biçimde `GAME_PROTOCOL_NOT_CONFIGURED` ile kapatılır. `GAME_PROTOCOL_READY=true` ayarı protokol adaptörü yazılıp gerçek istemciyle doğrulanmadan açılmamalıdır.

Mevcut oyunun dosyaları ve oyun ekranı korunur. Protokol uyumluluğu için orijinal istemci ağ çağrıları ve beklenen sunucu mesajları incelenmelidir. Sadece WSS adresini değiştirmek çalışan bir oyun sunucusu oluşturmaz.

## Yayına alma

1. GitHub deposunun `integration/all-game-systems-work` dalını Railway'e bağla.
2. Root Directory olarak `/game-server` seç.
3. Yukarıdaki ortam değişkenlerini gir.
4. Railway dağıtımı tamamladığında `https://<domain>/health` ile kontrol et.
5. WSS adresi `wss://<domain>/ws` olur; protokol adaptörü tamamlanana kadar oyun oturumu kabul edilmez.
