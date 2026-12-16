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
