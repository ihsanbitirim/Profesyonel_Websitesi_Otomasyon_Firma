# Northloop — Otomasyon & AI Ajansı

İşletmeler için AI destekli otomasyon çözümleri sunan bir ajans için profesyonel, tek sayfalık tanıtım sitesi. Koyu tema, tek accent renk (elektrik mavisi), sinematik hero animasyonu.

## Yapı

```
index.html      # sayfa
styles.css      # tasarım sistemi (koyu tema, tek accent)
main.js         # hero animasyonu, scroll-reveal, sayaçlar, form
assets/
  img/          # görsel yuvası (hero görselleri buraya)
  video/        # hero video yuvası (Kling animasyonları buraya)
```

## Hero video entegrasyonu

Hero'daki nöral ağ animasyonu, gerçek videolar hazır olana kadar canvas ile çizilir.
Videolar üretildiğinde `main.js` içindeki `HERO_VIDEOS` dizisine dosya yollarını eklemek
yeterlidir; canvas otomatik gizlenir ve videolar sırayla döner.

```js
const HERO_VIDEOS = [
  "assets/video/hero1.mp4",
  "assets/video/hero2.mp4",
  "assets/video/hero3.mp4",
];
```

## Yerel önizleme

```bash
python -m http.server 8823
# http://127.0.0.1:8823
```

## Deploy

Statik site. Vercel'de sıfır konfigürasyonla yayınlanır (`index.html` kök dizinde).
