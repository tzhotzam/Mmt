// Çevrimdışı çalışma için basit önbellek. three.js da depoda (vendor/three)
// durduğu için 3B önizleme dahil HER ŞEY internetsiz çalışır — atölyedeki
// bilgisayarın internete bağlı olması gerekmez.
//
// SÜRÜM: index.html içindeki <meta name="app-version"> ve main.js içindeki
// APP_VERSION ile AYNI olmalı. Üçü ayrışırsa tarayıcı yeni HTML'i eski
// JavaScript'le birleştirebilir; testler bu üçünü karşılaştırır.

const VERSION = '2026-12-15-a';
const CACHE = `cnc-panel-${VERSION}`;
// Büyük ve değişmeyen dosyalar (yapay zekâ modeli ~26 MB, çalıştırıcı
// ~14 MB) sürümden bağımsız, kalıcı bir önbellekte durur: her güncellemede
// yeniden inmesin. Kurulumda değil, ilk kullanımda inerler. Model değişirse
// dosya adı değişir.
const KALICI = 'cnc-panel-model-1';
const KALICI_YOLLAR = ['/models/', '/vendor/ort/'];

const ASSETS = [
  './',
  './index.html',
  './app.css',
  './manifest.webmanifest',
  './assets/icon.svg',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './js/main.js',
  './js/geom.js',
  './js/panelfoto.js',
  './js/closing.js',
  './js/wheels.js',
  './js/presets.js',
  './js/heightmap.js',
  './js/marchingsquares.js',
  './js/nest.js',
  './js/cutlist.js',
  './js/stl.js',
  './js/facet.js',
  './js/relief.js',
  './js/corners.js',
  './js/paint.js',
  './js/mesh.js',
  './js/unfold.js',
  './js/demomesh.js',
  './js/patterns.js',
  './js/preview2d.js',
  './js/preview3d.js',
  './js/modes/ribs.js',
  './js/modes/contour.js',
  './js/modes/facets.js',
  './js/modes/slices.js',
  './js/slice.js',
  './js/decimate.js',
  './js/remesh.js',
  './js/joints.js',
  './js/rails.js',
  './js/bridge.js',
  './js/strokefont.js',
  './js/depth.js',
  './js/heightslice.js',
  './js/meshy.js',
  './js/relief3d.js',
  './js/export/dxf.js',
  './js/export/svg.js',
  './vendor/three/three.module.min.js',
  './vendor/three/addons/controls/OrbitControls.js',
  './vendor/three-webgl1/three.module.min.js',
  './vendor/three-webgl1/addons/controls/OrbitControls.js',
  // Dolap tasarım programı (dolap/)
  './dolap/index.html',
  './dolap/dolap.css',
  './dolap/js/ana.js',
  './dolap/js/model.js',
  './dolap/js/govde.js',
  './dolap/js/yerlesim.js',
  './dolap/js/kesim.js',
  './dolap/js/dxf.js',
  './dolap/js/cizim2d.js',
  './dolap/js/onizleme3d.js',
  './dolap/js/renkler.js',
  './dolap/js/mekan.js',
  './dolap/js/teknik.js',
  './dolap/js/gcode.js',
  './dolap/js/katalog.js',
  './dolap/js/kertme.js',
  './dolap/js/uretim.js',
  './dolap/js/kastamonu.js',
  './dolap/js/kulplar.js',
  './dolap/js/raylar.js',
  './dolap/js/islemler.js',
  './dolap/js/qr.js',
  './dolap/js/zip.js',
  './dolap/js/yedek.js',
  './dolap/assets/kastamonu-dekor.jpg',
  './dolap/js/kapaklar.js',
  // Müşteri uygulaması (ayrı kurulur): Mutfağını Tasarla
  './dolap/tasarla.html',
  './dolap/tasarla.css',
  './dolap/js/tasarla.js',
  './dolap/dolap.webmanifest',
  './dolap/tasarla.webmanifest',
  './dolap/assets/ikon-dolap-192.png',
  './dolap/assets/ikon-dolap-512.png',
  './dolap/assets/ikon-tasarla-192.png',
  './dolap/assets/ikon-tasarla-512.png',
  // Kapı Tasarla (ayrı uygulama)
  './kapi/',
  './kapi/index.html',
  './kapi/kapi.css',
  './kapi/kapi.webmanifest',
  './kapi/js/kapi.js',
  './kapi/js/kapiModel.js',
  './kapi/js/kapi3d.js',
  './kapi/js/isEmri.js',
  './kapi/assets/ikon-kapi-192.png',
  './kapi/assets/ikon-kapi-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE)
      // 'reload' → kurulum dosyaları HTTP önbelleğinden değil, sunucudan gelsin.
      .then((c) => c.addAll(ASSETS.map((u) => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
      .catch(() => {})
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE && k !== KALICI).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;

  if (KALICI_YOLLAR.some((y) => url.pathname.includes(y))) {
    // Önbellek öncelikli: varsa ağa hiç gidilmez.
    e.respondWith(
      caches.open(KALICI).then((c) => c.match(e.request).then((r) => r || fetch(e.request).then((res) => {
        if (res && res.ok) c.put(e.request, res.clone()).catch(() => {});
        return res;
      })))
    );
    return;
  }

  // Ağ öncelikli. `cache: 'no-cache'` kritik: aksi hâlde istek tarayıcının
  // KENDİ HTTP önbelleğinden karşılanabiliyor. GitHub Pages dosyalara birkaç
  // dakikalık ömür verdiği için, yeni index.html ile eski main.js aynı anda
  // sunulabiliyordu — arayüzde yeni alanlar çıkıp onları dolduran kod
  // bulunmuyordu. 'no-cache' sunucuya doğrulatır; değişmemişse 304 döner,
  // yani maliyeti düşüktür.
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' })
      .then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || caches.match('./index.html')))
  );
});
