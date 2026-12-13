# PrimeVisa Yunanistan yatırım haritası

[Merkezi stok listesi](./stok.html) tüm firmalardaki daireleri ve son kaynak kontrol tarihlerini gösterir. Harita, bilgi kartları, karşılaştırma ve teklif aynı [stock.json](./stock.json) dosyasını okur. Firma tabloları ve belgeleri bu dosyayı güncellemek için kullanılır. Tarayıcı stok değerlerini firmalardan ayrı ayrı çekmez.

## Güncelleme

Her kaydın kalıcı kimliği, firması, projesi, daire numarası, satış durumu, fiyatı ve konumu bulunur. Fiyat bilinmiyorsa `null` bırakılır. Bina konumu bekleyen dairelerde `locationPending: true` ve iki koordinat da `null` olmalıdır. Bu daireler merkezi listede gösterilir. Harita bina konumu bulunan ve mevcut 250.000 € alt sınırını karşılayan kayıtları ve fiyatı henüz belirtilmemiş daireleri gösterir.

`projectImages` proje ve daire galerilerini içerir. `lastCheckedAt` dairenin firma kaynağında kontrol edildiği tarih, `sourceDocumentDate` firma belgesinin tarihidir. `generatedAt` merkezi yayının sürüm zamanıdır. Eski PDF kayıtlarında `stockBasis: "document"`, güncel firma listesinde yer almayan kayıtlarda `stockListed: false` kullanılır.

Değişikliği en güncel main sürümüne uygulayın. Kimlikleri, tüm firmaları, fiyat ve durumları, kayıt sayısını ve galerileri doğrulayın. Önceki geçerli stock.json sürümünü aynı commit içinde stock.last-good.json olarak saklayın. Bu yedek yalnızca merkezi kaynağa erişilemediğinde tarihli uyarıyla gösterilir. Sayfa açıkken harita beş dakikada bir merkezi yayını kontrol eder. **Stoku yenile** anında kontrol eder. Teklif ve liste açılırken sürüm yeniden okunur.

```sh
node --test manual-stock/portfolio.test.cjs
```
