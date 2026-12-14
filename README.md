# PrimeVisa Yunanistan yatırım haritası

Konutları yalnızca [ana Google tablosunda](https://docs.google.com/spreadsheets/d/1DU2OiGm86yy1-XLTquq-9s4lZpn2R1_9b5Z7z0tzIeY/edit) güncelleyin. Bağlantıya sahip herkes dosyayı okuyabilir. Harita, [stok listesi](./stok.html), kart, karşılaştırma ve teklif açılırken aynı Google dosyasını okur.

## Güncelleme

- **Konutlar** sekmesinde her daire tek satırdır. Satış durumunu E sütunundan seçin. Fiyat (F) avro cinsinden sayıdır. Bilinmiyorsa boş bırakın. Son kontrol (G) firma kaynağının kontrol zamanıdır. H bağlantı, I belge adı veya açıklamadır. Harita ve stok bağlantıları (J ve K) gezinme içindir.
- Mevcut kalıcı kimliği (BH) koruyun. Yeni bir daire için boşsa firma, proje ve daire adından üretilir. Farklı birimlerin aynı kimliği taşımasına izin verilmez. Silinen satır haritanın bir sonraki yenilemesinde kalkar. Geçmişi saklamak için satış durumunu değiştirin. Firma listesinde yoksa AK sütununu Hayır olarak işaretleyin.
- Harita, enlem ve boylamı bulunan konutlarda Koşullar sekmesindeki fiyat sınırını uygular. Fiyatı boş konutları da gösterir. Konum bekleniyorsa iki koordinatı birlikte boş bırakın. Teslim açıklamasını ve filtrelerde kullanılan teslim tarihini birlikte güncelleyin.
- **Firmalar** sekmesinde ek kaynak adı ve bağlantısı I ve J sütunlarında, harita rengi K sütununda yer alır. **Görseller** sekmesinde daire alanı boş olan satır projenin ortak galerisidir. Daireye özgü görseller ayrı satırda belirtilir.
- **Koşullar** sekmesinde kira ifadeleri, oranlar, gösterim sınırı, durum eşleştirmeleri ve harita noktaları bulunur. Kira ve gider özetleri hesaplanır. Harita yeni sütunları veya özel not alanlarını kendiliğinden yayımlamaz.

## Firma listeleri ve harita

**Source** sekmesinin B sütunundaki bağlantılar, C sütunundaki liste biçimine göre işlenir. D sütunundan takibi duraklatabilirsiniz. Son kontrolü, okunan daire sayısını ve değişiklikleri E–H sütunlarında görebilirsiniz. Gizli K ve L sütunları, firmadan gelen hangi alanların değiştiğini belirlemek için kullanılır.

Bulutta çalışan görev etkin firma listelerini Türkiye saatiyle 02.05, 08.05, 14.05 ve 20.05’te kontrol eder. Bilgisayar kapalıyken de çalışır. Değişen alanlar Konutlar sekmesine aktarılır. Listeden çıkan daireler korunur ve AK sütununda Hayır olarak işaretlenir. Firma listesi okunamazsa o firmanın mevcut stoku korunur. Yeni liste biçimleri için sütun eşleştirmesi gerekir.

**Stoku yenile** ana dosyayı doğrudan okur. Görünür harita her dakika ve sekmeye geri dönüldüğünde aynı dosyayı kontrol eder. Değişiklik varsa harita konumu ve filtreler korunarak yeniden açılır. Okuma hatasında açık ekrandaki kayıtlar korunur. Eski yayın dosyaları ve firma bağlantıları stok yüklemek için kullanılmaz.
