# Maison Bella — Modülerleştirme Görev Listesi (TASKS)

Tek parça `index.html` dosyasını bozmadan modüler yapıya bölmek için sıralı görev listesi. Her oturumda yalnızca **tek görev** tamamlanır ve test edilir.

- [x] **1. Yedek alma**: Mevcut `index.html` dosyasının birebir kopyasını `index.backup.html` olarak proje köküne kaydet.
- [x] **2. Harici fontları ayırma**: `index.html` (8. satır) içindeki 6 adet base64 WOFF2 fontunu `assets/fonts/` klasörüne çıkar ve `@font-face` yollarını harici dosya olarak güncelle.
- [x] **3. Gömülü PNG görselleri ayırma**: `index.html` (816. ve 956. satırlar) içindeki base64 `image/png` varlıklarını `assets/images/` klasörüne çıkar ve yükleyiciyi bu dosyalardan okuyacak şekilde güncelle.
- [x] **4. Three.js kütüphanesini ayırma**: Satır içi gömülü Three.js r160 kodunu `libs/three.min.js` olarak ayırıp harici script ile bağla.
- [x] **5. CSS dosyasını ayırma**: `index.html` içindeki `<style>` bloğunu `style.css` dosyasına taşı ve `<link rel="stylesheet" href="style.css">` ile bağla.
- [x] **6. `src/` klasörü ve `src/main.js` iskeleti**: Ana oyun mantığını, UI kontrolünü, 2B makyaj motorunu, kayıt (`localStorage`) ve Web Audio kodlarını `src/main.js` (ve yardımcı `src/data.js`, `src/paint.js`, `src/ui.js`, `src/audio.js` modülleri) içine taşıyıp `index.html`'den yükle.
- [x] **7. `src/scene.js` modülünü ayırma**: Three.js renderer, sahne, kamera, ışıklandırma ve 3B yüz/kafa görünümü (`makeSculpture`, `projectSurface`) kodlarını `src/scene.js` içine taşı.
- [x] **8. `src/world.js` modülünü ayırma**: 3B salon mimarisi (`makeRoom`, `interior`), ayna (`salonMirror`), mobilyalar, müşteriler (`createCustomer`), saç (`salonHair`) ve araç/istasyon (`makeApplicator`, `makeStation`) kodlarını `src/world.js` içine taşı.
- [x] **9. `src/player.js` modülünü ayırma**: Birinci şahıs yürüyüş/bakış kontrolleri (`createTour`) ile makyaj istasyonu işaretçi/fırça/kamera girdi yönetimini `src/player.js` içine taşı.
- [x] **10. Son doğrulama ve temizlik**: Tüm modüllerin sözdizimi, bağlantı ve çalışma doğrulamasını yap, `index.html` içindeki gereksiz satır içi kodları ve tek seferlik `extract_assets.py` dosyasını temizle.

## Paket 1 — Kontroller, Ayarlar ve Salon Görselliği

- [x] **11. Mouse tekerleği ve touchpad kontrolleri**: Makyaj ekranında normal tekerlekle fırça/araç boyutunu değiştirme, sağ tık + tekerlekle ve touchpad kıstırmayla (`ctrlKey`) zoom yapma, touchpad iki parmakla kaydırmada kamerayı hareket ettirme.
- [x] **12. ESC tuşu hiyerarşisi**: Açık modal/ekranlardan üst ekrana ve dükkân ana görünümüne dönüş; dükkân ana görünümündeyken ESC ile Ayarlar menüsünü açma/kapatma.
- [x] **13. Ayarlar menüsü ve Tüm İlerlemeyi Sıfırla**: Ayarlar menüsüne onaylı "Tüm İlerlemeyi Sıfırla" butonu ekleyip `localStorage` kaydını silerek oyunu sıfırdan başlatma.
- [x] **14. Duvardaki tabloların düzenlenmesi**: Dükkân duvarlarındaki 5 tablodan isim yazılarını kaldırma ve Canvas/texture aşamasında doygunluk/kontrast düşürüp sıcak pastel tonlama + mat ışıklandırmayla atmosfere uydurma.

## Paket 2 — Radyo, Müşteri Düşünce Kutusu ve Kasa Mini Oyunu

- [x] **15. Dükkan radyosu ve modüler müzik motoru**: Resepsiyon tezgâhına tıklanabilir 3B retro radyo (`src/world.js`), etkileşim ipucu, çal/duraklat, önceki/sonraki parça, ses seviyesi ve 7 parçalık çalma listesi içeren mini radyo paneli (`src/ui.js`) ile `assets/music/` MP3 desteğine hazır 7 farklı tarzda Web Audio API sentez döngüsü (`src/audio.js`).
- [x] **16. Müşteri düşünce kutusu (thought bubble)**: Makyaj/koltuk ekranına müşterinin otururken ipucu veren, makyaj sırasında doğru renk/ürün, yanlış ürün, yanlış ton ve abartılı/taşan uygulamalara anlık Türkçe tepkiler gösteren düşünce kutusu (`src/data.js`, `src/paint.js`, `src/ui.js`).
- [x] **17. Kasa ve para üstü mini oyunu**: Randevu bitişinde rastgele Kart (POS cihazı / temassız kart okutma) veya Nakit (kasa çekmecesinde tıklanabilir 200, 100, 50, 20, 10, 5, 1 ₺ banknot ve madeni para ile para üstü tamamlama, müşteri uyarısı ve kasa defterine işleme) ödeme aşaması (`src/ui.js`, `src/main.js`).

## Paket 3 — Bakım, makyaj ve 3B müşteri modelleri

- [x] **18. Cilt bakımı** — Köpük, durulama, nemlendirici, müşteri tepkileri ve uygun makyaj puanına en fazla %6 katkı (`a40b30a`).
- [x] **19. Kaş alma** — Cımbızla tek kıl, iple şerit halinde temizlik ve doğal kaş çizgisinde uyarı (`78653fc`).
- [x] **20. Maskara** — Kıvrımlı kirpikler, katmanlı hacim ve göz kapağında hafif leke (`219bb69`).
- [x] **21. Müşteri çeşitliliği** — Disko ve palyaço istekleri, konser ve kamera çekimi için gelen erkek müşteriler ve özel diyaloglar (`51832f4`).
- [x] **22. 3B kafa modelleri** — Kadın ve erkek GLB modelleri, ikinci UV kanalına raycast ile boyama ve yükleme hatasında eski yüz (`dae0d15`).

Her fazda JavaScript sözdizimi ve Edge/WebGL çalışma kontrolleri geçti. Önden dudak, 55° yandan yanak, kayıtlı işlemleri yeniden oynatma, geri alma/yineleme ve GLB yükleme hatası sınandı. Kadın GLB dosyasında morph target bulunmadığı için göz kırpma ve gülümseme mevcut prosedürel mimiklerle çalışıyor.

## Paket 4 — 3B yüz, referans ve tezgâhta ödeme

- [x] **23. Yan profil, 3B referans ve interaktif kasa/POS** — Kadın ve erkek kafa modellerinde portre ve makyajı ten rengine yumuşak geçişle karıştırma, aynı modelde hedef makyajı döndürme ve büyütme, müşterinin kasaya yürümesi, kart ve nakit tahsilatı, para üstü ve memnuniyete göre helallik diyaloğu.

Kasa bölmeleri mevcut `save.coins` bakiyesinden hesaplanır. Eksik para üstü kabul edilirse deftere alınan nakit ile iade edilen tutarın farkı yazılır.

Tüm modüllerde sözdizimi kontrolü ve Edge/WebGL testleri geçti. Masaüstünde 77 ₺ kart ve 150 ₺ nakitten 73 ₺ para üstü, 390 × 844 görünümde erkek GLB referansı ve boş kasa diyaloğu sınandı.

## Paket 5 — Sarf malzemeleri, dekorasyon ve evcil hayvanlar

- [x] **24. Ürün ve araç ömrü, salon dekorasyonu ve evcil hayvanlar** — Kariyerde uygulanan miktara göre ürün tüketimi, %25 altında hassasiyet kaybı, dolum ve yenileme mağazası, satın alınabilir beş dekor, iki kedi ve dört köpek, renkli tasmalar, mama ve sevme etkileşimleri.

Mevcut kayıtlar tam stokla başlar. Serbest mod, referans oluşturma ve geçmişi oynatma stok tüketmez. Giderler mevcut `save.coins` bakiyesinden düşülür ve kasa defterine yazılır. En az %72 memnuniyette her dekor randevu başına 1 ₺ prestij geliri sağlar.

- `assets/models/furniture/` içindeki 140 GLB arasından `loungeChairRelax.glb`, `pottedPlant.glb`, `bookcaseOpen.glb`, `lampRoundFloor.glb` ve `rugRound.glb` kullanılır.
- `assets/models/pets/` içindeki `cat_01.glb` oturan, `cat_02.glb` yürüyen kediler içindir. Köpekler `dog_01.glb`, `dog_02.glb`, `dog_03.glb` ve `dog_04.glb` modellerini kullanır.

Sözdizimi ve Edge/WebGL testleri geçti. Stok tükenmesi, geri alma ve yineleme, bakım ve kaş araçları, alışveriş, prestij, kayıt yükleme, model yükleyicisi olmadan alternatifler, mobil mağaza, altı hayvanın hareketi, F ve tıklama ile etkileşim, kalp efekti ve mama tüketimi sınandı.

## Paket 6 — Dükkan büyütme ve oyuncu avatarı

- [x] **25. Yeni odalar ve aynada avatar özelleştirme** — Mağazadaki “Dükkan Büyütme / Odalar” sekmesinden üç oda ayrı ayrı satın alınır. Ajanda panosunun yanındaki koridor ve ilgili kapılar açılır. Giderler kasa defterine işlenir.

Bekleme salonu (350 ₺) iki koltuk, günlük 17.00 randevusu ve en az %72 memnuniyette 5 ₺ prestij geliri sağlar. Satın alma gününden önceki fişler dört randevulu takvimde kalır. Saç yıkama ve bakım odası (420 ₺) ile manikür odası (380 ₺) ilerideki hizmetler için donatıldı.

Dükkânı gezerken büyük aynaya yaklaşıp F tuşuyla veya tıklayarak yüz tipi, ten, saç modeli ve rengi, önlük ve aksesuar değiştirilebilir. Oda ve avatar seçimleri mevcut yerel kayıtta saklanır.

JavaScript sözdizimi ve Edge/WebGL 2 testleri geçti. Satın alma, kilitli kapılar, üç odaya WASD ile giriş, GLB koltuklar, ajanda, prestij, gün kapanışı, geçmiş fişler, aynadaki yansıma, masaüstü ve mobil avatar paneli ve kayıt yükleme sınandı.

## Paket 7 — Kuaför ve manikür hizmetleri

- [x] **26. Odaya bağlı randevular, kuaför, manikür ve ortak ödeme** — Oda satın alındığında boş randevulara ilgili hizmetler atanır. Aktif randevu korunur. İstasyonda F tuşuyla veya tıklayarak çalışmaya başlanır. Yarım kalan işlemler kayıttan sürdürülür.

Kuaförde beş tutam üzerinde ıslatma, şampuan, durulama, maske, fön, boya, kesim ve son şekil uygulanır. Manikürde on tırnak ayrı ayrı törpülenir, boyanır, gerekirse asetonla temizlenir ve taşla süslenebilir. Eller UV lambasında kurutulur. Şampuan, maske, boya, oje ve aseton mevcut sarf mağazasından doldurulur.

Tam uyumda yükseltmeler ve bahşiş öncesi kuaför 138 ₺, manikür 108 ₺ kazandırır. Makyaj + kuaför randevusunda iki puanın ortalaması alınır, makyaj taban ücretine 145 ₺ eklenir ve tek ödeme yapılır. En az %72 ve %93 uyumda bahşiş sırasıyla 12 ve 25 ₺, komboda 24 ve 40 ₺ olur. Tek başına kuaför ve manikürde %93 uyum günlük ek istek hedefinde sayılır.

JavaScript sözdizimi ve Edge/WebGL 2 kontrolleri geçti. Kilitli odalarda makyaj, randevu sıralama, stok tükenmesi ve dolumu, kayıt yükleme, saç işlemleri, mobil manikür, taşma temizliği, UV ışığı, kombo puanı, 3B POS ve nakit para üstü sınandı.

## Paket 8 — Performans, mimari, canlı pencereler, genel bakışta oda açma ve kasada elde para

- [x] **26b. Oda bazlı occlusion culling, duvar renk uyumu, genel bakışta kilitli oda açma, şeffaf pencereler ve kasada elde para** — 1. şahıs gezintide duvar arkasında ve görüş konisi dışında kalan koridor ve oda içi detay grupları otomatik gizlenir; kapı/görüş açısına yaklaşıldığında veya genel bakışa geçildiğinde anında görünür olur. Ayna çevresi ampuller emissive mesh + tek bir hafif ışıkla optimize edildi ve gereksiz gölge güncellemeleri kaldırıldı.

Ana salon, koridor ve yan odaların duvar materyali, süpürgelik/lambri ve zemin kaplamaları birebir aynı doku ve dünya yüksekliği UV eşlemesiyle birleştirildi. Genel bakış modunda satın alınmamış odalar karanlık silüet, kilit ikonu ve fiyat etiketiyle görünür; yeterli bakiye varsa doğrudan tıklanarak mağazaya girmeden satın alınıp açılır.

Ön cephedeki statik pencere görselleri kaldırılıp gerçek şeffaf camlar ve dışarıda iki şeritte geçen 3B arabalar ile gökyüzünde uçan kuşlar eklendi. Pencereye yaklaşıldığında `F — Dışarıya bak` etkileşimiyle cama yaklaşıp sokağı izleme ve `F` / `Esc` ile dönme sağlandı. Kasada nakit para üstü seçildiğinde banknot ve madeni paralar tezgâh kenarı yerine oyuncunun 1. şahıs elinde yelpaze şeklinde birikir ve teslim edildiğinde müşteriye uzatılır.

JavaScript sözdizimi ve Edge/WebGL 2 kontrolleri geçti. Ayna yönünde occlusion culling ve FPS, duvar renk uyumu, genel bakışta kilitli oda tıklayarak satın alma ve yetersiz bakiye uyarısı, şeffaf camlardan araba/kuş akışı, `F` / `Esc` pencere kamerası ve kasada elde para üstü teslimi sınandı.

## Paket 9 — Serbest çalışma, evcil hayvanlar ve sokak

- [x] **27. Serbest hizmet seçimi, hayvan bakımı ve genel bakış** — Serbest modda makyaj, kuaför veya manikür seçilir. Oklarla tek tek müşteri değiştirilir. Oda kilitleri çalışmayı engellemez. Para, stok ve mevcut randevu korunur.

Hayvanların tokluğu oyun kapalıyken de beş dakikada bir puan azalır. %20’nin altında öfkeli simge görünür ve hayvan sevilmeye sesle tepki verir. F veya tıklamayla açılan karttan hayvan sevilebilir, bir porsiyon mamayla doyurulabilir ya da onayla sahiplendirilebilir. Hayvanlar mama ve su kaplarına gider, minderde dinlenir.

Genel bakışta sekiz yaya kaldırımda iki yönde yürür. Bordürlü taş yol kaldırımı giriş kapısına bağlar. İç mekâna geçince yol ve yayalar gizlenir.

JavaScript sözdizimi ve Edge/WebGL 2 kontrolleri geçti. Üç serbest hizmet, müşteri geçişleri, kayıt ve stok koruması, hayvan bakımı, sahiplendirme iptali ve onayı, yaya hareketi ve görünüm geçişleri sınandı.

- [x] **28. Gerçekçi makyaj harmanlama, omuz üstü ayna, duvar raycast engeli ve UI/ESC düzeltmeleri** — Fırça uçları yumuşak radyal geçişli (feathered/airbrush) ve katman birikimli (buildable opacity) hale getirildi; pudra, allık, kontür ve farda hafif tozlu kenar geçişi, ruj ve parlatıcıda doğal dudak kıvrımı ve parlaklık koruması sağlandı. Makyaj katmanları temel cilt dokusuyla (`multiply` / `soft-light` / `screen`) harmanlanarak gözenekler, gölgeler ve 3B ışık tepkisi korundu. Alın, şakak, yanak, çene, göz kapağı ve dudaklar 3B UV/raycast üzerinden önden ve yan profilden kesintisiz boyanabilir hale getirildi. Kafa-boyun birleşimi, saç çizgisi/kulak/ense geçişi ve `roughness` + sıcak subsurface cilt ışık tepkisi pürüzsüzleştirildi; bekleme odasındaki ve koltuktaki müşteriler de aynı gerçekçi 3B GLB kafa modeli ve PBR cilt materyaliyle güncellendi.

Ayna modu duvar içine giren kamera hatasından arındırılıp gerçek zamanlı düzlemsel yansımalı **omuz üstü (over-the-shoulder)** kamera açısına geçirildi; önde oyuncunun ensesi ve omzu yakın planda görünürken aynanın içinde yüz, saç, ten, önlük ve aksesuar değişiklikleri anlık yansır. Duvarlar fiziksel ve raycast engelleyici (`occluder`) olarak işaretlenip mesafe sıralı raycast ile duvar arkasındaki ajanda, koltuk ve yan oda etkileşimleri tamamen engellendi.

Sol alttaki yön okları (`#walkPad`) tamamen kaldırıldı. İlk koltuk ekranında ve "Koltuğa dön" ekranında `Esc` tuşunun ürün seçip yakınlaşması hatası giderilerek doğrudan dükkâna dönüş sağlandı. Üst bardaki sabit `12` yenileme sayacı mağazadaki tüm ekipman, tadilat, dekorasyon ve oda kalemlerinin toplamına göre otomatik hesaplanan dinamik sayaca (`20`) dönüştürüldü.

JavaScript sözdizimi ve Edge/WebGL 2 kontrolleri geçti. Gerçekçi makyaj katmanlama ve harmanlama, ön/yan profil 3B raycast, bekleme ve koltuk müşterilerinde GLB kafa/materyal, omuz üstü canlı ayna yansıması ve avatar değişikliği, duvar arkası raycast engeli, `#walkPad` kaldırılması, `Esc` tuşu ve dinamik `0/20`–`6/20` yenileme sayacı sınandı.

## Paket 10 — Küçük kasa/POS, manuel fiyat teklifi ve yeni serbest çalışma modu

- [x] **29. Küçültülmüş 3B kasa/POS, manuel POS tutar girişi, müşteri bütçe/reddetme mekaniği ve sıfırdan yeni Serbest Çalışma modu** — Tezgâhtaki 3B kasa çekmecesi (`0.50` ölçek) ve POS cihazı (`0.37` toplam ölçek) masaüstü oranlarına küçültüldü; ödeme odağı kamerası kasa ve POS'u ayrı ayrı yakınlaştıracak şekilde ayarlandı. Kartlı ödemelerde otomatik çekim kaldırılıp 3B POS tuş takımı, ekran tuş takımı ve klavye rakamları (`0`–`9`, `Backspace`, `C`, `Enter`) ile manuel tutar girişi eklendi; eksik veya fazla tutar girildiğinde müşteri uyarıp tekrar giriş ister.

Her müşteriye hizmet türü ve etkinlik profiline göre gizli bir bütçe aralığı (`customerBudget`) tanımlandı. Hizmete başlamadan önce açılan Fiyat Teklifi ekranında hazır fiyat butonları, kaydırıcı ve manuel sayı girişiyle ücret teklif edilir; bütçe sınırını aşan tekliflerde müşteri tepki verip salondan ayrılır (`rejected` kaydıyla ajandada ve defterde işlenir), kabul edilen makul/bütçe içi fiyatlarda hizmet başlar ve yüksek kaliteyle tamamlandığında bahşiş eklenir.

Eski Serbest Çalışma arayüzü ve kenar müşteri listesi kaldırılarak Randevu ekranıyla uyumlu yeni tasarım oluşturuldu. "Serbest" butonunda açılan sade **Hizmet Seçimi** ekranından **Makyaj**, **Saç / Kuaför** veya **Tırnak / Manikür** seçilir; üç hizmette de seçili müşterinin sağında ve solunda yer alan `<` ve `>` ok butonlarıyla müşteriler arasında tek tek geçiş yapılır.

JavaScript sözdizimi (`node --check`) ve Edge/WebGL 2 doğrulaması geçti: küçültülmüş 3B kasa/POS, kartlı ödemede eksik/fazla tutar uyarısı ve doğru tutarla tahsilat, fiyat teklifi reddi + salondan ayrılma + ajanda durumu, teklif kabulü + bakiye aktarımı, yeni Hizmet Seçimi ekranı, üç serbest hizmette `<` / `>` müşteri geçişleri ve 390×844 mobil görünüm hatasız sınandı.

## Paket 11 — Genişletilmiş salon alanı, evcil hayvan çarpışma/2 sınırı ve kahve içme mekaniği

- [x] **30. Salon alanı genişletme, evcil hayvan çarpışma/2 hayvan sınırı ve kahve yapma/içme mekaniği** — Ana salon iç ölçüleri yaklaşık %28 genişletilerek (`11.60 × 7.80 m`) ferah bir düzene geçirildi; ön/arka/yan duvarlar, tavan, şeffaf pencereler, dış sokak/kaldırım/taş yol, koridor, üç yan oda (`wash`, `lounge`, `nails`) ve tüm mobilya/koltuk/ayna/kasa/dekorasyon/prestij eşyaları yeni genişliğe orantılı şekilde hizalandı. Oyuncu çarpışma sınırları (`allowed`), occlusion kutuları, gölge kamerası ve Genel Bakış (Overview) kamera mesafesi geniş alana göre güncellendi.

Evcil hayvanlar için iki ayrı minderli köşe (`bed1`, `bed2`) ve ek dinlenme noktaları eklendi; aktif ayrılma (separation / collision) çözümü (`PET_MIN_DIST = 0.86 m`) ve hedef rezervasyonu ile hayvanların üst üste binmesi, aynı minderde çakışması veya mobilyaların/birbirlerinin içinden geçmesi engellendi. Mağazada maksimum **2 evcil hayvan** (`MAX_PETS = 2`) sınırı uygulanarak 3. hayvan satın alma denemesi uyarı mesajıyla engellendi; `F`/tıklama ile açılan hayvan durum kartından sahiplendirme akışı ile boş yer açılabilmesi doğrulandı.

Mağazadan Espresso makinesi satın alındığında tezgâhtaki 3B makine `F — Kahve yap` ile etkileşimli hale getirildi; prosedürel espresso demleme sesi ve kahve akışı animasyonu sonrası 1. şahıs elde sıcak buharlı 3B porselen kahve fincanı belirir. Elinde kahve varken bekleme koltuğuna (`sofa`), bekleme salonu berjerlerine (`lounge`) veya sol ön pencere önündeki yeni **cam kenarı oturma/izleme alanına** (`windowSeat`) yaklaşıp `F — Otur ve kahve iç` ile oturulur; tıkla / `Space` / `F` ile yudum alındıkça yudum sesi çalar, fincandaki kahve seviyesi ve buharı azalır, kahve bitince veya `Esc` ile kalkılır.

JavaScript sözdizimi (`node --check`) ve Edge/WebGL 2 doğrulaması geçti: genişletilmiş salon sınırları ve oda geçişleri, Genel Bakış + 1. şahıs + 390×844 mobil görünümleri, maksimum 2 evcil hayvan engeli ve uyarısı, aktif hayvan ayrılma (`0.86 m`) ve sahiplendirme sonrası yeniden sahiplenme, kahve demleme, cam kenarı ve bekleme koltuğunda yudumlama, `Esc` ile kalkma ve bitince otomatik kalkma sıfır konsol hatasıyla sınandı.
