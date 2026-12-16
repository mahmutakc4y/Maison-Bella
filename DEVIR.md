# Maison Bella • Geliştirme kaydı

Gece otomasyonu 16 Aralık sabahı sona erdi. Bu dosyadaki kayıtlar geçmiş sürümler içindir. Güncel kullanım ve test komutları README.md dosyasında yer alıyor.

## Mevcut oyun

- C:\Projects\Hatun\index.html tam bağımsız ve çevrimdışı oynanabilen teslim dosyası. Büyük ve otomatik üretiliyor. Doğrudan okuma veya düzenleme. Kaynakları değiştirip node tools/build.cjs çalıştır.
- studio.html ve studio.css arayüz, data.js portre geometrisi, ürünler ve randevular. paint.js fırça, maske ve piksel algoritmaları. detail.js ayrıntı fırçaları. album.js portfolyo ve karşılaştırma çıktısı. game.js olaylar, kayıtlar, oyun döngüsü.
- Görseller assets klasöründe. Portreler ve ürünler yerleşik ImageGen ile üretildi. İstemler Gorsel-istemleri.md içinde. 12 saç maskesi MediaPipe ile yerel olarak hesaplandı ve projeye kaydedildi. Yeni saç modeli eklenmedikçe tools/masks.cjs gerekmez.
- Oyuncu kayıtlarını bozma. Mevcut ürün ve müşteri sırasını koru. Değişikliklerden sonra index.html üret ve son sürümü kontrol et.
- node tools/test.cjs geçici Edge profiliyle oyun akışını, kaydı, çıktı almayı, mobil ölçüleri test eder. node tools/looks.cjs tüm randevularda test fırçaları kullanır. node tools/hair.cjs 12 saç maskesini aynı panoda gösterir. Testler için Edge sandbox dışında çalıştırılmalı. Ekran çıktıları tools içinde JPG dosyaları. Gerekiyorsa BROWSER_EXE ayarlanabilir.
- Ücretli API, buluta yükleme, yayın veya harici mesajlaşma istenmedi. Yerel oyun olarak tut.

## Gece kaydı

03.00 • Altı özgün yetişkin müşteri, müşteri başına iki saç modeli ve kapalı göz görünümü, 16 randevu, 20 araç, renk karıştırma, katmanlar, geri alma, salon, müzik, kayıt, PNG ve karşılaştırma indirme, son 12 çalışmayı yeniden düzenleyebilen portfolyo tamamlandı. Saç boyasının önceki kulak ve omuz taşmaları yeni maskelerle düzeldi. Çok ince saçlarda maske kusursuz olmayabilir.


03.08 • Stil kataloğu ve altı düzenlenebilir örnek makyaj lookbook.js içinde. Randevu başına 25 jetonluk ek istek, en iyi puan albümü, ışığın portre ve dışa aktarıma uygulanması, fırça ve dağıtma, kılavuz ve portfolyodan katmanları geri açma mevcut. Gözler G, kılavuz H, fırça görünümü F, dağıtma B. 69,6 MB index.html tek başına çalışır. README.md Türkçe yardım. Tüm 16 randevunun hedefleri tools/looks.cjs testinde 1,00 puana ulaştı. tools/test.cjs kayıt, fotoğraf indirme, katalog, katman, bonus, salon, masaüstü ve mobil ölçülerle çalıştı.
 
Öncelikli iyileştirme fırsatları
- Uzun boyama oturumunda ve çok katmanlı geri almada performansı ölç. Tüm eylemleri baştan oynamak yerine sadece etkilenen katmanı yenilemek, portfolyo kaydının tarayıcı kotasını yönetmek ve uzun oturumlarda tutarlılığı test etmek yararlı olur.
- Daha hassas makyaj isteyenler için mevcut puanlamaya zarar vermeden gelişmiş isteğe bağlı görevler, özellikle ayrıntılı renk geçişleri ve yeni yaratıcı salon mekanikleri düşünülebilir. Müşterilerin açık ve kapalı gözlerinde küçük fırça izi ve incelik testleri yap. Mobilde yatay ekran ve çok kısa ekranlarda oynanabilirliği kontrol et.
- İhtiyaca göre görsel kaliteyi ve oynanışı iyileştir. Mevcut temiz görünümü ve tek dosyalı oyunu koru. Önce o anki dosyaları incele. Kota sınırlıysa yarım kalan değişiklik bırakma. Sonuçları ve varsa kullanıcıya bildirilecek sınırları bu dosyaya ekle. Her devamda o andaki yerel zaman ve kota esas.


## 03.18 • Kullanıcının YENİ önceliği

Oyuncu tarafından istenen esas hedef 3B kuaför işletme simülatörü. Yıpranmış mağazayla başlama, müşterinin yürümesi, makyajı bizzat serbestçe yapma (ruj alın dahil her yere sürülmeli), hassasiyet, para, ekipman ve dükkânı yenileme. room.js Three.js 3B mağaza ve müşteri iskelet animasyonu, shop.js giriş çıkış, para ve yükseltme paneli eklendi. Three.js npm üzerinden kuruldu, tek HTML içine gömülüyor. Önceki puanlama ve randevu arayüzü yakın plan için korundu. Ana yeni test node tools/shop.cjs. tools/test.cjs ve tools/looks.cjs eski doğrudan portre açılışını varsayıyor, bunları ana döngüye uyarla. Önce saat ve kota kontrol et. Kalan %4 veya altında geliştirme yapma, sonraki yenilenmede devam et.

Yenilenme sonrası öncelikle 3B salonu ve animasyonu görsel olarak geliştir. Makyajın yapıldığı yüz şu anda 2B. Yakın planda gerçek 3B yüz geometrisi hedefi için @mediapipe/tasks-vision zaten yüklü. tools/masks.cjs yerel akışını örnek alıp resmi FaceLandmarker modelini proje içinde kullanarak 6 portre için yüz mesh noktalarını önden hesapla. Three.js perspektif yüz geometrisi ve UV ile gerçek derinlik ve sınırlı açıdan elle döndürme, boyayı raycast ile doğru UV koordinatına işleme, keskin portre kalitesini koruma, klavye/fare testleri hedefle. Kullanıcı serbest boyama istiyor, dudak dışına sürülen ruj otomatik silinmemeli. Müşterilerin gerçekçi yürüme, oturma ve çıkış fizikleri ile dükkân eşyalarının kalitesini de artır. Satın alınabilir başlangıç ekipmanlarını çeşitlendir. Oyunu her aşamada çalışır tut ve index.html dosyasını güncelle.


03.20 • node tools/shop.cjs son sürümde geçti. Açılış, 3B giriş/çıkış, alnı rujla boyama, geri alma ve yardım seçenekleri açılınca 140 ₺ kazanma, 85 ₺ setini satın alıp sayfa yenileme doğrulandı. tools/test.cjs ve tools/looks.cjs yeni girişe kısmen uyarlandı, bu ikisi yeni akışta yeniden test edilmeli. Eski jeton ve yeni ₺ ifadelerini tek para birimine getir. 03.35'te limit düşükse 04.33 yenilenmesini bekle ve 04.35'te tam 3B yüz hedefini önceliklendir.


## 04.59 • 3B makyaj, müşteriler ve işletme

Kota 04.40'ta yenilendi. 04.58 kontrolünde 300 dakikalık paydan %71 kalmıştı, bir sonraki yenilenme 09.40. Saat ve kotayı her yeni çalıştırmada kontrol et. 08.00'e kadar kalan süreyi ve kotayı sonraki kontrollere paylaştır, %4 alt sınırı koru. 07.35'teki son kontrolde 08.00'den önce işi kapat, heartbeat talimatına göre otomasyonu sil ve kullanıcıya Türkçe sonucu bildir.

- portrait.js ve geometry.js eklendi. 6 yetişkin yüzü için MediaPipe Face Landmarker (tools/geometry.cjs) verilerinden 45 bin üçgenli perspektif derinlik yüzeyi, UV ışın seçimi, sağ tıkla döndürme, dokunma, Q/E/R/0, açılı portfolyo. Önden doğrudan orijinal doku. Tek cephe portresinden türetiliyor, yatay ±24° ve dikey ±12° sınırları var. Tam kafa taraması değil. Aşırı açılarda saç ve çenede esneme görülebilir. Bu sınırı kullanıcıya bildir.
- guest.js yetişkin 3B karakterler, eklemler, diz/ayak hareketi, koltuğa eğilip oturma, yürüyüş ve müşteri takibi. Makyaj sonucu ayrılan karakterin yüzüne taşınıyor. Dekor decor.js içinde dokulu eski parke, yıpranmış duvar, ışıklı ayna, vitrin ve farklı yenilemeler. Dükkândaki yüzler yakın plana göre daha stilize. Kapı, koltuk, kasa, tezgâh, ayna ve bekleme koltuğu tıklanabiliyor.
- shop.js kasa defteri son 96 işlemi 4 randevuluk günlere ayırır. bookEntry tüm alışveriş ve randevuları günceller. Para ₺. 4 ekipman ve 4 tadilat var. Boyut ▾ ile ürüne göre uç seçimi, sprey, verev, ayarlanabilir sertlik. Satın almadan önce Serbest modda denenebilir. Sınırla ve Simetri kapalı başlar, ruj alın dahil her yerde çalışıyor. README.md güncel, tek dosya index.html yeniden üretildi.
- Testler Edge geçici profilinde proje içi node tools/shop.cjs, gear.cjs, portrait.cjs, looks.cjs ve test.cjs. shop testinde tıklama koordinatları ilk 1280x780 kadrajına bağlı. shop testinde 140 ₺ gelir, 85 ₺ gider, 55 ₺ kalan doğrulanıyor. gear testinde yapay bakiye sadece test profilinde, 8 alım ve fırça izi tekrar oynatma doğrulanıyor. Tüm 16 istekte %100 erişilebilirlik kontrol edildi. Headless Edge için yükseltilmiş izin gerekiyor. index.html, geometry.js ve büyük resimleri metin olarak açma.

### Sırada

Önce ilk oynanışı kendin kontrol et. 05.35 için öneri: işletme hissini artır. Dört randevuluk günde müşteri takvimi, net hedef ve şeffaf prim mekanizması, gün sonunda yeni gün özeti, müşteri seçimi veya bekleyen ikinci konuk, 3B gün ışığı ve akşam geçişi. İlk randevuyu, kayıtları ve mevcut testleri koru. Hesapların iki kez ödenmesini engelle. 06.35 için karakterlerin yürüyüş, saç, giysi, sandalye teması ve gölgelendirme kalitesini artır, makyajın 3B açıda hassasiyetini ve mobil kullanımını kontrol et. 07.35'te son kapsamlı testler, arayüz cilası ve teslim. Daha iyi bir yol görürsen en yeni kullanıcı isteğine göre önceliklendir. Otomasyon tekrarı yalnızca gerçekten anlamlı yenilik veya son teslim olduğunda bildirim göndersin.


## 05.49 • Gezilebilir dükkân ve iş günü

- Yeni tour.js. V veya Dükkânı gez ile birinci şahıs perspektifi, WASD, fareyle bakış, eşya çarpışmaları, F ile etkileşim ve dokunmatik yön düğmeleri. Odanın öteki iki duvarına seramik yıkama tezgâhı, raflar, havlular, posterler ve randevu panosu eklendi. Yıkama tezgâhı dekor. Işıklı ayna satın alınınca dükkânda yürürken gerçek zamanlı perspektif yansıma verir. Genel bakışta kesit görünümü korunur. Adım ve zil sesleri isteğe bağlı. Koltuğa oturuş, eller ve ayak dayanağı düzeltildi.
- Yeni diary.js. Tabela ve ad değişimi, ajanda ile müşteri seçimi, günü dört randevuya ayıran saat ve salon ışıkları, 3 farklı kazanma hedefi, kontrol edilen bir defalık prim, kapanış raporu ve yeniden açılış eklendi. Sıra değişiminde oyun artık save.round yerine jobNumber() ile gerçek müşteri indeksini bulur. Eski kayıtlar desteklenir. README.md ve 70,4 MB çevrimdışı index.html güncel. Yeni dosyalar tools/build.cjs içinde.
- Yeni node tools/day.cjs dört randevuyu gerçek maskelerle doldurup kasa ve mükerrer ödeme korumasını, kayıt, yenileme ve mobil düzeni test eder. Test siparişinde 550 ₺ gelir + 150 ₺ prim. node tools/tour.cjs perspektif, ayna, kontroller, ses düğmesi, koltuğa dönüş ve mobil testi. tools/looks.cjs ile günlük testin ortak hareketleri tools/sample.cjs içinde. Her iki yeni test, shop, test, gear, portrait ve 16 randevulu looks bu turda geçti. Son fizik ve ses değişikliklerinden sonra tour, shop ve day tekrar geçti. tools/store.jpg, inside.jpg, reflection.jpg, seated.jpg, diary.jpg, tourMobile.jpg, evening.jpg örnekleri mevcut.
- Yerel 05.49'da %53 kota kaldı. 09.40 yenilemesi sabah bitişinden sonra. 06.35 ve 07.35 kontrollerine yetecek şekilde bütçeyi paylaştır. 06.35 için öncelik yüz ve makyaj ustalığı. Açılı ve yakın çalışırken fırça halkasının konumunu, gerçek ucun kapladığı alanı ve sağ tuş/dokunmatik kullanımını karşılaştır. Faydalıysa görsel büyüteç, ton karıştırma ve gerçekçi detay ekle. 3B müşteri saç ve yüz görünümü, giysi, küçük poz hareketi, yürüme/oturma animasyonunu görsel testlerle iyileştir. İlk açılış ve serbest boyamayı koru. README ve DEVIR kaydını güncelle. 07.35 son test ve teslim için en az %20 civarı pay bırakmaya çalış. %4 eşiği ve sabah 08.00 kesindir. Kullanıcıya son yanıtta yeni V + WASD özelliğini de bildir. Bu saatte rutin bildirim gönderme.


## 06.47 • Hassas boyama ve karakterler

- precision.js, portrait.js ve game.js açılı yüzde gerçek 3B iz çevresini, verev ucu ve ikinci simetri halkasını çizer. M ile 2,75× ek büyüteç, çoklu dokunmada kazara iz bırakmayan yakınlaştırma ve iki parmakla kaydırma eklendi. 324 farklı seçimde yeni ters izdüşüm ile Three.js ışın sonuçları aynı. Yüzeye geri yansıtma hata üst sınırı testte 0,85 piksel. Parlak ve simli ürünlere açıya bağlı yansıma eklendi. Ruj, çil, sim ve kristal alın dahil serbest. Lens, alt kirpik ve saçın özel maskeleri var. Simetri ve Sınırla kapalı başlar. Çil, sim ve kristal boyamada yardım kapalıyken de bölgeye göre puan verilir.
- pigments.js C tuşu veya ton adıyla renk atölyesi. Yüzden renk örnekleme, iki renk karışımı, tende deneme, 8 kayıtlı ton. styling.js, guest.js ölçülmüş yüz noktalarının üçgenlenmesiyle dükkân karakterlerini yeniler. Saçların tutamları, hareket ve renkleri, daha gerçekçi giysi kıvrımları, kumaş desenleri ve kameraya bakış eklendi. Yürüyüp dönen karakterler stilize, yakın planda özgün portrelerden hesaplanmış 3B yüz ±24° yatay ±12° dikey. Tam 360° baş taraması yok. Dükkân sahnesinde gözler açık çıkar. Yeni testler node tools/guests.cjs, node tools/mix.cjs, node tools/precision.cjs. Bu turda hepsi ve shop, tour, day, gear, portrait, test geçti. README.md güncel. node tools/build.cjs ile index.html yenilendi (70,4 MB).
- Yerel saat 06.46 itibarıyla beş saatlik kotadan %24 kaldı. Bu sabah yenilenme yok. Bir sonraki 07.35 kontrolü son teslim turu olmalı. Önce zamanı ve kotayı kontrol et, %4'e yaklaşmadan sonlandır. İstenirse yalnızca hata düzelt ve doğrula. Kullanıcının tüm sabahı beklemesine gerek yok. Bu sohbetin aa47da13-3194-47c8-911e-ec8c27064002 otomasyonunu son teslimde mcp__codex_app__automation_update mode delete ile sil ve kullanıcıya Türkçe sonuç bildir. [Oyunu aç](C:/Projects/Hatun/index.html) ve [Kılavuz](C:/Projects/Hatun/README.md) bağlantıları, V + WASD, M, C, sağ fare, ₺ ve somut sınırları belirt. Dışarıdan paket indirmeden ve internet gerektirmeden çalışır. Büyük dosyaları metin olarak okuma. Testlerden güncel örnekler tools/inside.jpg, reflection.jpg, seated.jpg, lens.jpg, lensMobile.jpg, freestyle.jpg, mixer.jpg, diary.jpg ve evening.jpg.

06.47 • Son sürümde node tools/precision.cjs ve node tools/looks.cjs tekrar geçti. Alında çil, sim ve kristal yerleştirme, geri al ve yinele denetlendi. Yardımlı test çizimlerinde 16 randevunun her isteğinde %100 alınabildi.

## 16 Aralık 2026 • 07.38 • Sabah teslimi tamamlandı

- Açılışa H ile açılan dükkân rehberi, Esc ile animasyonu atlama, WebGL olmadan kullanılabilen sabit salon, depolama engelliyken görünür kayıt uyarısı ve kullanıcı tabelasını taşıyan karşılaştırma çıktısı eklendi. Kılavuz ve Goruntuler klasöründeki dört oyun görüntüsü güncel.
- Bağımsız teslim C:\Projects\Hatun\index.html (70,4 MB). SHA-256 034E0E6705E88444063A0F0906687AF828B51F0C039ED385ACBFE343D635B897. Kaynaklar ve testler aynı proje klasöründe.
- Son derlemede launch, shop, tour, day, gear, precision, mix, test, portrait ve looks testlerinin 10'u da Edge ile geçti. İnternetsiz ve WebGL kapalı açılış, kayıt uyarısı, 320–1920 piksel genişlikler, 8 yükseltme, 16 randevu, kasa, tekrar ödeme koruması, serbest çizim, 324 noktanın 3B doğruluğu ve dokunma emülasyonu sınandı. Gerçek telefonda denenmedi.
- Türkiye saatiyle 07.38 kontrolünde kısa dönem kotasının %12'si kalmıştı. 08.00 bitişi öncesinde son teslim yapıldığı için bu sohbetteki gece otomasyonu silindi. Yeni bir kullanıcı isteği olmadan yeniden başlatma.


## 16 Aralık 2026 • 3B makyaj ve müşteri fotoğrafları

- Yeni teslim dosyası index.html, 70.478.455 bayt. SHA-256 4DFB72CE5822151365E7C74082A4ACC9369140F61E666D231C58BC02C472B419.
- studio3d.js, portrait.js ve styling.js makyaj koltuğunu, yumuşatılmış yüzü, saç tutamlarını ve makyajın 3B dokusunu oluşturuyor. applicators.js ürünleri, precision.js yüz üzerindeki koordinatları hesaplıyor. Fırça ve sesler game.js içinde. Serbest çizim, kalem basıncı ve saç boyası kayda giriyor.
- variety.js ve reference.js, randevuya göre kimlik ve hedef fotoğrafını oluşturuyor. Var olan kayıtlar geçerli günün sonunda yeni sisteme geçiyor. Görev seçimi fotoğraf altındaki ürün simgelerinde. showroom.js ve showroom.css sekiz yükseltmenin 3B önizlemesini sunuyor.
- Edge testlerinde 330 temas noktası, kalem basıncı emülasyonu, dokunma, renk karışımı, alın ve saç boyama, yeniden açma, ödeme, gün geçişi, sekiz ürünün döndürülmesi ve yükseltmeler kontrol edildi. Fiziksel mobil cihaz veya grafik tablet kullanılmadı. 500 günlük üretim testi 2.000 randevu ve 1.910 ürün ve renk bileşimi verdi.
- 6 portre temel alınıyor. Profil açıları önden çıkarılan yüz dokusu nedeniyle esneme gösterebilir. WebGL kapalıyken eski sabit görünüm çalışır.


## 16 Aralık 2026 13.03 • Kullanıcının YENİ İSTEĞİ devam ediyor

17.14 devam görevi 07056c1e-b1a9-440c-9db2-48100c247ff4. Önce kotayı kontrol et. Gece sınırı eski işe aitti. Şimdiki görev son kullanıcı mesajındaki dükkân içinde makyajı tamamlamak. 
- Yeni ImageGen üretimi tools/portraits16.png dosyasında 4x4 yetişkin kadın portre atlası var, henüz bağlanmadı. Yeni üretim gerekmez. tools/geometry.cjs kopyasıyla yerel MediaPipe 478 noktasını her atlas karesinde algılayıp yeni yüz dokularını 6 mevcut temel ağın UV koordinatlarına üçgen üçgen örnekle, bu sayede orijinal ürün maskeleri geçerli kalır veya yeni maskeleri dinamik üret. Eski kayıtları koru. 6+16 farklı yüz amaç. 
- İşlenen tek değişiklik gelir eğrisi ve primler diary.js game.js reference.js. İlk müşteri tam ücret 52+25, %72 altına prim yok, gün hedefi 30/45/70. Eski ücret sabitlerini ve testleri güncelle. index.html derlendi.
- Sırada aynı room.js sahne ve 3B aktör koltuktayken kamerayı yaklaştırmak, mobil dahil 3B malzeme sehpasından raycast ile eline alıp boyamak, ek yükseltmeler, saç için ince transparan teller, göz kırpma ve mimikler için gerçek verteks deformasyonu ve yüz boyun gövde birleşimi var. Şimdiki portrait.js ayrı sahne, studio3d.js ayrı baş ve pelerin, ghost olarak kalmamasına dikkat. Kodun tümü gömülü tools/build.cjs ile derlenir. index.html doğrudan okunmaz. 
- Kullanıcı Türkçe konuşuyor. Yeni görevi tamamladıktan sonra bu devam görevini sil. Eski testler tools/ içinde, ayrı headless Edge profiliyle require_escalated kullan.


## 16 Aralık 2026 22.32 • Dükkânda uygulama tamamlandı

Önceki devam notundaki işler tamamlandı. Oynanabilir tek dosya index.html (75,4 MB). node tools/build.cjs yeniden derlendiğinde SHA-256 aynı kaldı. README.md ve Goruntuler güncellendi.
- castdata.js, cast.js ve variety.js ile 6 eski ve 16 yeni, toplam 22 temel yüz var. Her yeni yüz 478 noktadan çıkarıldı. styling.js saç tutamları, guest.js gövde ve pelerin, expression.js göz kapakları, kaşlar, yanak ve gülümseme hareketlerini yönetiyor.
- room.js sahnesindeki müşteri oturduğunda kamera koltuğa yaklaşıyor. station.js ve station.css ile sehpadaki 20 nesneden biri ele alınabiliyor. Tab sehpaya döner. Sağ tuşla döndürme ve serbest boyama korunuyor.
- Toplam 12 yükseltme var. Espresso makinesi, dolap, fotoğraf makinesi ve kupa primleri eklendi. İlk müşteride 52 ₺ tam ödeme ve 25 ₺ ek prim mümkün, ilk set 85 ₺.
- Edge otomasyonunda career, chair, looks, studio, tour, precision, showcase, day ve diğer oynanış kontrolleri geçti. Son sürümde 22 yüzün tümünde referans tam puan aldı. 20 nesnenin işaretlenmesi, elde ürün değiştirme, göz kırpma, yüz hareketleri, aynı gövde ve başka müşteriye geçiş doğrulandı.
- Yeni atlasın yüzleri yüksek yakınlaştırmada daha yumuşak. 3B saç ve gövde stilize, uç açılarda birleşim yerleri belli olabiliyor. WebGL kapalıyken sabit görünüm var. Dokunmatik ve kalem testleri emülasyon ile yapıldı.

