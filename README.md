# PrimeVisa Yunanistan yatırım haritası

Konutları yalnızca [ana Google tablosunda](https://docs.google.com/spreadsheets/d/1DU2OiGm86yy1-XLTquq-9s4lZpn2R1_9b5Z7z0tzIeY/edit) güncelleyin. Bağlantıya sahip herkes dosyayı okuyabilir. Harita, [stok listesi](./stok.html), kart, karşılaştırma ve teklif açılırken aynı Google dosyasını okur.

## Güncelleme

- **Konutlar** sekmesinde her daire tek satırdır. Satış durumunu E sütunundan seçin. Fiyat (F) avro cinsinden sayıdır. Bilinmiyorsa boş bırakın. Son kontrol (G) firma kaynağının kontrol zamanıdır. H bağlantı, I belge adı veya açıklamadır. Harita ve stok bağlantıları (J ve K) gezinme içindir.
- Mevcut kalıcı kimliği (BH) koruyun. Yeni bir daire için boşsa firma, proje ve daire adından üretilir. Farklı birimlerin aynı kimliği taşımasına izin verilmez. Silinen satır haritanın bir sonraki yenilemesinde kalkar. Geçmişi saklamak için satış durumunu değiştirin. Firma listesinde yoksa AK sütununu Hayır olarak işaretleyin.
- Harita, enlem ve boylamı bulunan konutlarda Koşullar sekmesindeki fiyat sınırını uygular. Fiyatı boş konutları da gösterir. Konum bekleniyorsa iki koordinatı birlikte boş bırakın. Teslim açıklamasını ve filtrelerde kullanılan teslim tarihini birlikte güncelleyin.
- **Firmalar** sekmesinde ek kaynak adı ve bağlantısı I ve J sütunlarında, harita rengi K sütununda yer alır. **Görseller** sekmesinde daire alanı boş olan satır projenin ortak galerisidir. Daireye özgü görseller ayrı satırda belirtilir.
- **Koşullar** sekmesinde kira ifadeleri, oranlar, gösterim sınırı, durum eşleştirmeleri ve harita noktaları bulunur. Kira ve gider özetleri hesaplanır. Harita yeni sütunları veya özel not alanlarını kendiliğinden yayımlamaz.

## Haritadaki proje satışları

- **Satışa çıkan** aynı firma ve projede kayıtlı farklı konutların toplamıdır. Arşivdekiler ve harita filtrelerinin dışında kalanlar da dahildir.
- **Satılan** her zaman **Satışa çıkan − Müsait** formülüyle hesaplanır. Bu fark rezervasyonları, teyit bekleyen konutları ve filtre dışında kalan konutları da içerir. Müsait pin sayısı değiştiğinde karttaki fark yeniden hesaplanır.
- **Müsait** geçerli filtreler uygulanınca projede haritaya eklenen ve Müsait filtresine uyan konut pinlerini sayar. Kümelenmiş pinler ayrı ayrı sayılır. Yalnızca satış durumu **Müsait** olan güncel kayıtlar sayılır. **Kontrol gerekli** ve **Müsaitlik teyidi gerekli** durumları **Teyit gerekli** filtresinde görünür. Bu kayıtlar müsait konutlara, alternatiflere ve fiyat aralığına dahil edilmez.

Satış geçmişi sekmesinde A–D sütunlarında kalıcı kimlik, firma, proje ve daire tutulur. Kartta satışa çıkan toplamı hesaplanırken Konutlar ve Satış geçmişi sekmelerinde bulunan aynı kimlik yalnız bir kez sayılır. Formül tablodaki daire durumlarını değiştirmez.

## Firma listeleri ve harita

**Source** sekmesinin B sütunundaki bağlantılar, C sütunundaki liste biçimine göre işlenir. D sütunundan takibi duraklatabilirsiniz. Son kontrolü, okunan daire sayısını ve değişiklikleri E–H sütunlarında görebilirsiniz. Gizli K ve L sütunları, firmadan gelen hangi alanların değiştiğini belirlemek için kullanılır.

Bulut görevleri aktif kaynakları 12 saatte bir kontrol eder. Genel listeler Türkiye saatiyle 02.05 ve 14.05’te, Smart Homes 02.20 ve 14.20’de işlenir. Bilgisayar kapalıyken de çalışır. Değişen alanlar Konutlar sekmesine aktarılır. Listeden çıkan daireler korunur ve AK sütununda Hayır olarak işaretlenir. Firma listesi okunamazsa o firmanın mevcut stoku korunur. Yeni liste biçimleri için sütun eşleştirmesi gerekir.

**Stoku yenile** ana dosyaya bağlı Google Apps Script işlemini Source!B15 üzerinden başlatır. Siteye yalnızca kontrol sonucu ve stok bilgileri ana tablodan gelir. Ziyaretçiler kaynak, fiyat veya daire bilgisi gönderemez. Aynı anda gelen istekler tek kontrolü paylaşır. İşlem bittiğinde düğmeye tekrar basarak yeni bir kontrol başlatabilirsiniz. Source!E15:I15 son kontrolün saatini, okunan ve değişen kayıt sayılarını, sonucu ve işlem kodunu tutar. Bu satırı ve 14. satırdaki başlıkları kaynak listesine katmayın.

Görünür harita her dakika ve sekmeye geri dönüldüğünde yalnız ana dosyayı kontrol eder. Bu otomatik okumalar firma kontrolü başlatmaz. Değişiklik varsa harita konumu ve filtreler korunarak yeniden açılır. Okuma hatasında açık ekrandaki kayıtlar korunur.
