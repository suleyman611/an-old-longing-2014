# Oyun Menüsü Kontrol Raporu

Tarih: 2026-12-05
Dal: feature/owned-launcher-no-legacy-client
Kontrol türü: Kaynak kodu ve yönlendirme statik denetimi. Tarayıcıda gerçek tıklama testi yapılmadı.

## Kapsam
- Mevcut oyun menüleri ve alt menüler
- Yeni Kaptan Merkezi menü bağlantıları
- Menü hedeflerinin oyun portalındaki route kataloğunda bulunması
- Oyun içeriğine, haritalara, gemilere, canavarlara, animasyonlara ve savaş sistemine müdahale edilmedi.

## Sonuçlar

1. Yeni Kaptan Merkezi menüsünde 60 bağlantı ve 43 benzersiz oyun hedefi bulundu.
2. 43 benzersiz hedefin tamamı mevcut portal menü/route kataloğunda tanımlı. Kaynak kodu karşılaştırmasında katalogda olmayan hedef bulunmadı.
3. Kritik yönlendirme sorunu: Kaptan Merkezi menüleri `/play/?aolRoute=...` adresine gönderiyor; mevcut oyun istemcisinin `aolRoute` parametresini okuduğu görülmedi. Bu nedenle menü hedefi seçilse de oyun tarafında ilgili alt sayfanın açılacağı garanti değil; oyun varsayılan açılışına düşebilir. Bu sorun canlı tarayıcı testiyle de doğrulanmalı.
4. Menüde İnci & VIP Mağazası bağlantısı var. Ödeme/VIP özelliği şu an kapalı olduğundan bağlantı, özellik etkinleştirilene kadar satın alma vaadi vermemeli.
5. Oyun portalı kaynaklarında eski SeaRetro Wiki başlık/metinleri hâlâ bulunuyor. Temizlik yapılırken yalnızca görünür marka metinleri değiştirilmeli; oyun verileri, route anahtarları ve sistem kodu topluca değiştirilmemeli.
6. Oyun içi deniz HUD menüleri (Sohbet, Grup, Görevler, Market, Gemi, Filo, Sıralama, Ele Geçirme, Seçenekler) mevcut HTML içinde yerinde. Bu kaynak denetimi bunların gerçek sunucu ile çalıştığını kanıtlamaz.

## Güvenli düzeltme sırası

1. Yeni site menü tıklamalarını mevcut portalın gerçek route mekanizmasına bağla. `aolRoute` parametresini destekleniyor kabul etme.
2. Her menü öğesini gerçek tarayıcı oturumunda tek tek doğrula; başarısız öğeyi "hazır" sayma.
3. Ödeme kapalıyken VIP/mağaza satın alma çağrılarını pasif ve açıklayıcı göster.
4. Görünür eski marka metinlerini temizle; teknik route kimliklerine ve oyun varlıklarına dokunma.
5. Son olarak oyun içi HUD kontrollerini canlı test et.

## Koruma notu
Bu kontrolde oyun kaynakları, harita tanımları, gemi/canavar varlıkları, animasyonlar, savaş mekaniği veya envanter verileri değiştirilmedi.
