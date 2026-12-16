# Maison Bella — Teknik Şartname (SPEC)

## 1. Mevcut `index.html` Analizi

Tek parça `index.html` (6.151 satır, ~75,4 MB) içinde yer alan mevcut sahneler, oyun mekanikleri ve özellikler:

### Sahneler ve Görünümler
- **Yükleme Ekranı (`#loading`)**: Stüdyo ve varlıkların hazırlanma ilerleme çubuğu.
- **3B Salon Görünümü (`#shop`)**: Three.js (r160) ile oluşturulan 3B kuaför/makyaj dükkânı, üst/alt cam paneller, kasa, ajanda, ekipman mağazası ve müşteri giriş-çıkış yürüyüş animasyonları.
- **Birinci Şahıs Salon Gezintisi (`createTour`)**: WASD / dokunmatik yön pedi ile dükkân içinde yürüme, sürükleyerek etrafa bakma ve `F` tuşuyla nesnelerle etkileşim.
- **3B + 2B Makyaj İstasyonu (`main`, `#stage`)**: Müşteri koltuğunda 3B döndürülebilir kafa/yüz görünümü (`#sculpt`), 1254×1254 2B boyama yüzeyi (`#art`), uygulama rehberi (`#guide`), hassas büyüteç (`#loupe`) ve 3B/2B fırça ucu (`#wand`).

### Oyun Mekanikleri ve Özellikler
- **Oyun Modları**: Randevu/Kariyer modu (günlük 4 randevu slotu, kontrat hedefleri, gün sonu özeti) ve Serbest mod (tüm ürün ve uçlarla özgür çalışma).
- **Makyaj ve Boyama Motoru**: Çok katmanlı 1254×1254 Canvas 2D boyama, ürün bazlı maskeler, fırça boyutu/yoğunluk/hassasiyet/uç seçimi, simetri, bölge kilidi, dağıtma (blend), silgi, göz açma/kapama, geri al/yinele (undo/redo) ve pigment karıştırma paleti.
- **Saç, Aksesuar ve Detaylar**: 3B saç stilleri (`salonHair`), saç boyama dokusu, lensler, takılar/aksesuarlar, hazır lookbook şablonları ve müşteri yüz ifadeleri.
- **Değerlendirme ve Ekonomi**: Hedef renk/bölge eşleşmesine göre puanlama, yıldız ve para kazanımı, bahşiş/komisyonlar, kasa defteri (`tillPanel`), salon temaları ve ekipman/tadilat showroom mağazası (`showroom`).
- **Portfolyo ve Karşılaştırma**: Önce/Sonra kaydırıcısı (`#split`), yerel görsel indirme ve albüm arşivi.
- **Ses ve Kalıcılık**: Web Audio API ile sentezlenen müzik, fırça, adım ve kapı zili sesleri; `localStorage` (`maison-bella-v1`) ile kayıt.

---

## 2. Hedef Modüler Dosya Sorumlulukları

| Dosya / Klasör | Sorumluluk |
| :--- | :--- |
| `index.html` | Yalnızca semantik HTML iskeleti, `<link rel="stylesheet" href="style.css">` ve ES modül giriş noktası (`<script type="module" src="src/main.js">`). |
| `style.css` | Mevcut `<style>` bloğundaki tüm arayüz stilleri, responsive medya sorguları ve `assets/` altındaki harici fontlara `@font-face` bağlantıları. |
| `src/main.js` | Uygulama başlatma, oyun durumu (`save`, `localStorage`), randevu/ekonomi/mağaza/ajanda/albüm mantığı, UI olay dinleyicileri, 2B makyaj katman yönetimi ve Web Audio sesleri. |
| `src/scene.js` | Three.js `WebGLRenderer`, sahne, kamera, ışıklandırma, yeniden boyutlandırma döngüsü, 3B müşteri yüzü (`makeSculpture`) ve UV/ekran projeksiyonları. |
| `src/player.js` | Birinci şahıs salon gezintisi (WASD, bakış, çarpışma, nesne etkileşimi) ve makyaj istasyonu kullanıcı girdileri (fırça çizimi, yakınlaştırma, kaydırma, döndürme, büyüteç). |
| `src/world.js` | 3B salon odası (`makeRoom`, `interior`), ayna (`salonMirror`), mobilyalar, dekorasyon temaları, müşteri modelleri (`createCustomer`), saç (`salonHair`), pelerin ve makyaj aletleri (`makeApplicator`, `makeStation`). |
| `assets/` | `index.html` içinden çıkarılan tüm PNG/JPG portre ve görseller, WOFF2 font dosyaları ve harici `three.min.js` (veya ES modül sürümü). |
