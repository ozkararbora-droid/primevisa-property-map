# PrimeVisa Master Stock bağlantısı

Bu bağlantı yalnızca Master Stock'taki mevcut durumları okur. Firma kaynaklarını taramaz ve ana tabloyu değiştirmez.

1. PrimeVisa Property Master Google tablosunda Uzantılar → Apps Script'i açın.
2. Bu klasördeki Code.gs içeriğini yeni bir betik dosyasına ekleyip kaydedin. Mevcut betikleri silmeyin.
3. Dağıt → Yeni dağıtım → Web uygulaması. Çalıştıran: Ben. Erişim: Herkes. Google'ın hesap izin adımlarını tamamlayın.
4. /exec ile biten web uygulaması URL'sini kopyalayın.
5. Haritada Güncel Stok düğmesine basıp bu adresi girin.

Yalnızca ünite kimliği ve durum dışarı verilir; komisyon ve müşteri sütunları verilmez. Ana dosyanın paylaşım ayarını değiştirmeyin. Bu web uygulaması URL'sine sahip olanlar dışarı verilen durumları okuyabilir.

Kontrol, ana tablodan beslenen yayımlanmış konutları kimlikleriyle eşleştirir. Ana tabloda fazladan bulunan üniteler haritaya eklenmez. OIKOS, SHomes / SHG, Athenian Homes ve Zafido kendi firma kaynaklarını kullanır. Kapsamdaki bir konut eksikse, kimliği tekrarlanıyorsa veya durumu tanınmıyorsa oturumdaki durumlar korunur. Başarılı kontrolde kartlar, pinler ve bonus filtresi yenilenir. Güncelleme açık harita oturumuna aittir; karşılaştırma/PDF ve kalıcı yayımlanmış stok saatlik süreçten beslenmeye devam eder. Ana tablonun eski olabileceğini unutmayın. Yeşil renk firma teyidini değil, ana tablonun başarıyla okunmasını ifade eder.

Harita ilk kez oluşturulup kartlar ve pinler hazır olmadan stok kontrol düğmesi etkinleşmez. Portföy açılamazsa düğme haritayı tekrar yükler; doğru Apps Script adresi yeniden istenmez. Başarılı kontrolde düğme eşleşen konut sayısını gösterir.

Harita ve teklif aynı doğrulamayı kullanır: dosya ayrıştırılabilmeli, records dizisi unitCount ile aynı uzunlukta olmalı ve her kaydın benzersiz kimliği ile geçerli koordinatları bulunmalıdır. data.json kullanılamazsa data.last-good.json açılır ve tarihli bir uyarı gösterilir; bu bir canlı kontrol değildir. Saatlik senkronizasyonda ana dal güncellenmeden önce yeni Git blob'unun tam baytları ve içeriği doğrulanır; önceki geçerli data.json blob'u aynı commit'te data.last-good.json olarak saklanır. Araç veya terminalin kısaltılmış metin çıktısı veri kaynağı olarak kullanılmaz.
