# PrimeVisa Yunanistan yatırım haritası

Konutları yalnızca [ana Google tablosunda](https://docs.google.com/spreadsheets/d/1DU2OiGm86yy1-XLTquq-9s4lZpn2R1_9b5Z7z0tzIeY/edit) güncelleyin. Bağlantıya sahip herkes dosyayı okuyabilir. Harita, [stok listesi](./stok.html), kart, karşılaştırma ve teklif aynı yayını kullanır.

## Güncelleme

- **Konutlar** sekmesinde her daire tek satırdır. Satış durumunu E sütunundan seçin. Fiyat (F) avro cinsinden sayıdır. Bilinmiyorsa boş bırakın. Son kontrol (G) firma kaynağının kontrol zamanıdır. H bağlantı, I belge adı veya açıklamadır. Harita ve stok bağlantıları (J ve K) gezinme içindir.
- Mevcut kalıcı kimliği (BH) koruyun. Yeni bir daire için boşsa firma, proje ve daire adından üretilir. Farklı birimlerin aynı kimliği taşımasına izin verilmez. Silinen satır sonraki yayından kalkar. Geçmişi saklamak için satış durumunu değiştirin. Firma listesinde yoksa AK sütununu Hayır olarak işaretleyin.
- Harita, enlem ve boylamı bulunan konutlarda Koşullar sekmesindeki fiyat sınırını uygular. Fiyatı boş konutları da gösterir. Konum bekleniyorsa iki koordinatı birlikte boş bırakın. Teslim açıklamasını ve filtrelerde kullanılan teslim tarihini birlikte güncelleyin.
- **Firmalar** sekmesinde ek kaynak adı ve bağlantısı I ve J sütunlarında, harita rengi K sütununda yer alır. **Görseller** sekmesinde daire alanı boş olan satır projenin ortak galerisidir. Daireye özgü görseller ayrı satırda belirtilir.
- **Koşullar** sekmesinde kira ifadeleri, oranlar, gösterim sınırı, durum eşleştirmeleri ve harita noktaları bulunur. Kira ve gider özetleri hesaplanır. Harita yeni sütunları veya özel not alanlarını kendiliğinden yayımlamaz.

## Otomatik yayın

[Google Sheets yayını](https://github.com/ozkararbora-droid/primevisa-property-map/actions/workflows/sheet-stock.yml) Türkiye saatiyle 00.15, 06.15, 12.15 ve 18.15 için planlanmıştır. Gerektiğinde GitHub Actions üzerinden **Run workflow** ile de başlatılabilir.

`manual-stock/sync.py` tabloyu tek seferde okur. `stock.json` üretilmiş yayın dosyasıdır. Elle düzenlemeyin. İçerik değiştiğinde önceki yayın aynı işlemde `stock.last-good.json` olarak saklanır. Okuma veya doğrulama hatasında son geçerli yayın korunur. Açık harita beş dakikada bir ve sekmeye dönüldüğünde yeni yayını arar. **Stoku yenile** yalnızca son yayımlanmış sürümü kontrol eder.
