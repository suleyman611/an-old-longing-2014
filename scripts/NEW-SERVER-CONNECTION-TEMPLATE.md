# Yeni özel sunucu — bağlantı sözleşmesi taslağı

Bu ZIP'te gerçek sunucu IP/port/API bilgileri bulunmadığından yeni bağlantı alanları örnek olarak tanımlanmıştır. Bunlar çalışan sunucu adresi değildir.

## İstenen servisler

| Servis | Önerilen yol | Amaç |
|---|---|---|
| Web sitesi | `https://oyun-domainin/` | Tanıtım, haber, indirme |
| Hesap API | `https://api.oyun-domainin/auth/` | Kayıt, giriş, token |
| Oyun gateway | `wss://game.oyun-domainin/` | İstemci oyun oturumu |
| Sunucu durumu | `https://api.oyun-domainin/status` | Çevrimiçi/oyuncu sayısı |
| İstemci manifesti | `https://cdn.oyun-domainin/client/manifest.json` | İstemci sürüm ve dosya hash'leri |
| Güncelleme paketleri | `https://cdn.oyun-domainin/client/` | Sürüm dosyaları |

## Durum API'si için önerilen cevap

```json
{
  "online": true,
  "playersOnline": 0,
  "maxPlayers": 1000,
  "version": "1.0.0",
  "maintenance": false
}
```

## Oyun hesabı ve oturum

- Kayıt/giriş sunucu tarafında doğrulanmalı.
- İstemciye veritabanı yönetici anahtarı veya `service_role` anahtarı konmamalı.
- Oturum token'ları süreli olmalı; TLS zorunlu olmalı.
- Web üyeliği ile oyun hesabının aynı kullanıcı olması için oyun sunucusu auth API'sine entegre edilmeli.

## Önemli: GL1 / TEST1 uyumluluğu

GL1/TEST1 benzeri bir istemci yalnızca URL değiştirerek başka sunucuya bağlanmayabilir. İstemcinin beklediği mesaj biçimi, handshake, sürüm kontrolü, şifreleme/sertifika, oturum token'ı ve oyun protokolü sunucuda uyumlu olmalıdır. İstemci kaynak kodu veya sunucu protokol dokümanı olmadan doğru endpoint'leri tahmin etmek mümkün değildir.
