# Maison Bella — Agent Kuralları

## Kullanılan Teknolojiler
- **HTML5 & CSS3**: Tek sayfa arayüz, `<dialog>` modalları, responsive düzen.
- **Vanilla JavaScript (ES6+)**: Oyun döngüsü, durum yönetimi ve `localStorage` kaydı.
- **Three.js (r160 / WebGL)**: 3B kuaför/makyaj salonu, 3B müşteri yüzü, saç ve aynalar.
- **HTML5 Canvas 2D**: 1254×1254 yüz makyaj katmanları, fırça motoru, maskeler ve pigment karışımı.
- **Web Audio API**: Prosedürel müzik, fırça, adım ve kapı zili sesleri.

## Hedef Modüler Klasör Yapısı
```text
index.html        # Minimal HTML iskeleti ve script/css bağlantıları
style.css         # Tüm stiller ve harici font tanımları
src/
  main.js         # Giriş noktası, oyun durumu, UI olayları, kayıt ve ses
  scene.js        # Three.js sahne, kamera, ışık, renderer ve 3B yüz görünümü
  player.js       # 1. şahıs salon gezintisi (WASD/bakış), fırça ve etkileşim kontrolleri
  world.js        # 3B salon mimarisi, mobilyalar, ayna, müşteriler, saç ve dekorasyon
assets/           # Harici görseller (PNG/JPG), fontlar (WOFF2) ve Three.js kütüphanesi
```

## Katı Kurallar
1. **Base64 yasağı**: Kod (`.html`, `.css`, `.js`) içine hiçbir base64 görsel, font veya büyük veri gömme; tüm medya dosyalarını `assets/` klasöründen yükle.
2. **Oturum başına tek görev**: Her oturumda `TASKS.md` listesinden yalnızca **bir** görev seçip tamamla ve onay bekle.
3. **Minimal değişiklik**: Sadece aktif görevin gerektirdiği dosyalara dokun; kapsam dışı dosya veya kodları değiştirme.
4. **Çalışır durumu koru**: Her adımdan sonra uygulamanın hatasız açıldığını ve mevcut mekaniklerin bozulmadığını doğrula.
