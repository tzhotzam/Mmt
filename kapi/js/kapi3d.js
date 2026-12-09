// İç kapı 3B önizlemesi: duvar, kasa, iki yüzde pervaz, desenli kanat
// (iki yüz), menteşe, kol, kilit. Kanat menteşesinden açılır.

import { kapiHesapla, renkBul, PERVAZLAR, METAL_RENKLER, KANAT_KALINLIK, KASA_KALINLIK, ALT_BOSLUK, KOL_YUKSEKLIK, KOL_AKS } from './kapiModel.js';

let THREE = null, OrbitControls = null;

async function yukle() {
  if (THREE) return true;
  try {
    THREE = await import('three');
    ({ OrbitControls } = await import('three/addons/controls/OrbitControls.js'));
    return true;
  } catch {
    return false;
  }
}

export async function olustur(kap) {
  const bos = { guncelle() {}, ac() {}, odakla() {}, goruntu() { return null; } };
  const uyar = (baslik, ayrinti) => {
    if (window.kapiUyari) window.kapiUyari(baslik, ayrinti);
    else kap.innerHTML = `<p class="bos">${baslik} ${ayrinti}</p>`;
  };
  if (!(await yukle())) {
    uyar('3B görüntü açılamadı.', 'Tarayıcı eski olabilir: Chrome ya da Edge\'i güncelleyin. Ölçü, iş emri ve fiyat yine çalışır.');
    return bos;
  }
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    uyar('3B görüntü bu bilgisayarda açılamadı.',
      'Ekran kartı 3B (WebGL) desteklemiyor ya da kapalı. Chrome: Ayarlar → Sistem → "Mümkün olduğunda donanım hızlandırmayı kullan" açık olsun, Chrome\'u kapatıp açın. Ölçü, iş emri ve fiyat yine çalışır.');
    return bos;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  kap.appendChild(renderer.domElement);
  Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(0xf4f2ee);
  sahne.environment = ortam();
  const kamera = new THREE.PerspectiveCamera(34, 1, 10, 30000);
  const kontrol = new OrbitControls(kamera, renderer.domElement);
  kontrol.enableDamping = true;
  kontrol.dampingFactor = 0.08;
  kontrol.maxPolarAngle = Math.PI * 0.53;
  kontrol.minDistance = 900;
  kontrol.maxDistance = 9000;

  sahne.add(new THREE.HemisphereLight(0xffffff, 0x8a8075, 0.9));
  const gunes = new THREE.DirectionalLight(0xfff4e6, 1.9);
  gunes.position.set(1800, 3200, 3000);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  gunes.shadow.bias = -0.0004;
  const sc = gunes.shadow.camera;
  sc.left = -2600; sc.right = 2600; sc.top = 3200; sc.bottom = -800; sc.near = 100; sc.far = 9000;
  sahne.add(gunes);
  const dolgu = new THREE.DirectionalLight(0xe6eeff, 0.7);
  dolgu.position.set(-2000, 1200, -2500);
  sahne.add(dolgu);

  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(9000, 9000), new THREE.MeshStandardMaterial({ color: 0xa8916f, roughness: 0.8, envMapIntensity: 0.3 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.receiveShadow = true;
  sahne.add(zemin);
  const duvarMalz = new THREE.MeshStandardMaterial({ color: 0xd9d3c9, roughness: 0.95, envMapIntensity: 0.25 });
  const kenarMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.18 });
  const camMalz = new THREE.MeshStandardMaterial({ color: 0xeef4f5, transparent: true, opacity: 0.62, roughness: 0.6, envMapIntensity: 0.8, depthWrite: false });

  let grup = new THREE.Group();
  sahne.add(grup);
  let pivot = null, yonIsareti = -1, oran = 0;
  let ilk = true;
  let altB = ALT_BOSLUK;

  function ortam() {
    const oda = new THREE.Scene();
    oda.add(new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x77777a, side: THREE.BackSide })));
    const isik = (x, y, z, w, h, g) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(g, g, g), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      oda.add(m);
    };
    isik(0, 2.9, 0, 6, 2, 3);
    isik(4.9, 0.6, 0, 3, 2.2, 2);
    isik(0, 0.8, 4.9, 4, 1.6, 1.6);
    const pm = new THREE.PMREMGenerator(renderer);
    const t = pm.fromScene(oda, 0.03).texture;
    pm.dispose();
    return t;
  }

  const dokuOnbellek = new Map();
  function ahsapDoku(hex) {
    if (dokuOnbellek.has(hex)) return dokuOnbellek.get(hex);
    const n = 512, tv = document.createElement('canvas');
    tv.width = tv.height = n;
    const c = tv.getContext('2d');
    c.fillStyle = hex;
    c.fillRect(0, 0, n, n);
    let s = 7;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 150; i++) {
      const x0 = rnd() * n, g = 0.6 + rnd() * 2.2, f = rnd() * 6, a = 3 + rnd() * 8;
      c.strokeStyle = rnd() < 0.7 ? `rgba(40,22,8,${0.05 + rnd() * 0.12})` : `rgba(255,240,220,${0.04 + rnd() * 0.08})`;
      c.lineWidth = g;
      c.beginPath();
      for (let y = 0; y <= n; y += 8) {
        const x = x0 + Math.sin(y / (40 + a * 10) + f) * a;
        if (y === 0) c.moveTo(x, y); else c.lineTo(x, y);
      }
      c.stroke();
    }
    const t = new THREE.CanvasTexture(tv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    dokuOnbellek.set(hex, t);
    return t;
  }

  const malzOnbellek = new Map();
  function yuzeyMalz(id) {
    if (malzOnbellek.has(id)) return malzOnbellek.get(id);
    const r = renkBul(id);
    const m = new THREE.MeshStandardMaterial({
      color: r.doku ? 0xffffff : new THREE.Color(r.hex),
      map: r.doku ? ahsapDoku(r.hex) : null,
      roughness: r.yuzey === 'parlak' ? 0.12 : r.yuzey === 'soft' ? 0.82 : 0.62,
      envMapIntensity: r.yuzey === 'parlak' ? 1.5 : 0.35,
    });
    const k = m.clone();
    k.color = (r.doku ? new THREE.Color(0xffffff) : new THREE.Color(r.hex)).multiplyScalar(0.55);
    const sonuc = { m, koyu: k };
    malzOnbellek.set(id, sonuc);
    return sonuc;
  }
  const metalOnbellek = new Map();
  function metalMalz(renk) {
    if (!metalOnbellek.has(renk)) {
      const r = METAL_RENKLER[renk] || METAL_RENKLER.nikel;
      metalOnbellek.set(renk, new THREE.MeshStandardMaterial({ color: r.hex, metalness: r.metal, roughness: renk === 'siyah' ? 0.55 : 0.25, envMapIntensity: 1.4 }));
    }
    return metalOnbellek.get(renk);
  }

  function kutu(w, h, d, mat, x, y, z, kenar = true) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.position.set(x, y, z);
    if (kenar) m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), kenarMat));
    return m;
  }

  /** Desenli kanat: ızgara hücreleri, her biri kendi derinliğinde (iki yüz simetrik). */
  function kanat(k, h, malz) {
    const g = new THREE.Group();
    const W = k.olcu.w, H = k.olcu.h, T = KANAT_KALINLIK;
    const d = h.desen;
    const bolge = [];
    for (const c of d.cepler) bolge.push({ u0: c.u0, v0: c.v0, u1: c.u1, v1: c.v1, d: c.derinlik, tur: 'cep' });
    for (const c of d.camlar) bolge.push({ u0: c.u0, v0: c.v0, u1: c.u1, v1: c.v1, d: T, tur: 'cam' });
    for (const kn of d.kanallar) {
      const e = kn.en / 2;
      if (kn.kapali) {
        const us = kn.noktalar.map((q) => q[0]), vs = kn.noktalar.map((q) => q[1]);
        const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
        bolge.push({ u0: u0 - e, v0: v0 - e, u1: u1 + e, v1: v1 + e, d: kn.derinlik, tur: 'kanal', ic: { u0: u0 + e, v0: v0 + e, u1: u1 - e, v1: v1 - e } });
        if (kn.takim === 'profil') bolge.push({ u0: u0 + e, v0: v0 + e, u1: u1 - e, v1: v1 - e, d: 1.5, tur: 'panel' });
      } else {
        const [[a0, b0], [a1, b1]] = kn.noktalar;
        bolge.push({ u0: Math.min(a0, a1) - e, v0: Math.min(b0, b1) - e, u1: Math.max(a0, a1) + e, v1: Math.max(b0, b1) + e, d: kn.derinlik, tur: 'kanal' });
      }
    }
    const kirp = (v, ust) => Math.max(0, Math.min(ust, v));
    const us = new Set([0, W]), vs = new Set([0, H]);
    for (const b of bolge) {
      for (const u of [b.u0, b.u1, b.ic?.u0, b.ic?.u1]) if (u !== undefined) us.add(kirp(u, W));
      for (const v of [b.v0, b.v1, b.ic?.v0, b.ic?.v1]) if (v !== undefined) vs.add(kirp(v, H));
    }
    const U = [...us].sort((a, b) => a - b), V = [...vs].sort((a, b) => a - b);
    const icinde = (b, u, v) => u > b.u0 && u < b.u1 && v > b.v0 && v < b.v1 && !(b.ic && u > b.ic.u0 && u < b.ic.u1 && v > b.ic.v0 && v < b.ic.v1);
    for (let j = 0; j < V.length - 1; j++) {
      const v0 = V[j], v1 = V[j + 1];
      if (v1 - v0 < 0.05) continue;
      let bas = null;
      const bitir = (uSon) => {
        if (!bas) return;
        const w = uSon - bas.u, hh = v1 - v0;
        const cx = bas.u + w / 2 - W / 2, cy = v0 + hh / 2;
        if (bas.tur === 'cam') {
          const cam = new THREE.Mesh(new THREE.BoxGeometry(w, hh, 4), camMalz);
          cam.position.set(cx, cy, 0);
          cam.renderOrder = 2;
          g.add(cam);
        } else {
          const kal = T - 2 * Math.min(bas.d, T / 2 - 2);
          g.add(kutu(w, hh, kal, bas.tur === 'kanal' ? malz.koyu : malz.m, cx, cy, 0, false));
        }
        bas = null;
      };
      for (let i = 0; i < U.length - 1; i++) {
        const u0 = U[i], u1 = U[i + 1];
        if (u1 - u0 < 0.05) continue;
        const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
        let dd = 0, tur = 'duz';
        for (const b of bolge) if (icinde(b, um, vm) && b.d > dd) { dd = b.d; tur = b.tur; }
        if (bas && (bas.d !== dd || bas.tur !== tur)) bitir(u0);
        if (!bas) bas = { u: u0, d: dd, tur };
      }
      bitir(U[U.length - 1]);
    }
    // Dış hat; cep ve cam kenarına ince çizgi (iki yüz).
    const dis = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, T)), kenarMat);
    dis.position.set(0, H / 2, 0);
    g.add(dis);
    for (const c of [...d.cepler, ...d.camlar]) {
      for (const z of [T / 2 + 0.3, -T / 2 - 0.3]) {
        const pts = [[c.u0, c.v0], [c.u1, c.v0], [c.u1, c.v1], [c.u0, c.v1], [c.u0, c.v0]].map(([u, v]) => new THREE.Vector3(u - W / 2, v, z));
        g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), kenarMat));
      }
    }
    return g;
  }

  /** Kol + kilit rozeti, bir yüze (z > 0 ön, < 0 arka). yon: kolun menteşeye bakan yönü (−1 sol). */
  function kolTakimi(k, x, z, yonX, on) {
    const g = new THREE.Group();
    const mz = metalMalz(k.kol.renk);
    const s = Math.sign(z);
    const y = KOL_YUKSEKLIK - altB;
    const rozet = (yy, kare, r = 26, d = 9) => {
      const m = kare
        ? new THREE.Mesh(new THREE.BoxGeometry(2 * r, 2 * r, d), mz)
        : new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, 32), mz);
      if (!kare) m.rotation.x = Math.PI / 2;
      m.position.set(x, yy, z + s * d / 2);
      m.castShadow = true;
      g.add(m);
      return m;
    };
    const model = k.kol.model;
    if (model === 'topuz') {
      rozet(y, false, 27, 8);
      const boyun = new THREE.Mesh(new THREE.CylinderGeometry(9, 11, 38, 20), mz);
      boyun.rotation.x = Math.PI / 2;
      boyun.position.set(x, y, z + s * 27);
      const top = new THREE.Mesh(new THREE.SphereGeometry(28, 28, 18), mz);
      top.scale.set(1, 1, 0.75);
      top.position.set(x, y, z + s * 58);
      g.add(boyun, top);
    } else {
      rozet(y, model === 'kare', model === 'ince' ? 22 : 26, model === 'ince' ? 7 : 9);
      const boyun = new THREE.Mesh(new THREE.CylinderGeometry(8, 8, 46, 16), mz);
      boyun.rotation.x = Math.PI / 2;
      boyun.position.set(x, y, z + s * 30);
      g.add(boyun);
      const L = model === 'ince' ? 140 : 128;
      const kal = model === 'ince' ? 10 : 17;
      const kol = new THREE.Mesh(new THREE.BoxGeometry(L, kal, model === 'ince' ? 12 : 16), mz);
      kol.position.set(x + yonX * (L / 2 - 8), y, z + s * 52);
      kol.castShadow = true;
      g.add(kol);
      if (model === 'kavis') {
        const uc = new THREE.Mesh(new THREE.BoxGeometry(16, 34, 16), mz);
        uc.position.set(x + yonX * (L - 14), y - 12, z + s * 52);
        g.add(uc);
      }
    }
    // Kilit: kolun 85 mm altında rozet.
    if (k.kilit !== 'yok') {
      const ry = y - 85;
      rozet(ry, model === 'kare', model === 'ince' ? 20 : 24, 7);
      const isaret = k.kilit === 'wc' && !on
        // WC: içeride döner mandal.
        ? new THREE.Mesh(new THREE.BoxGeometry(34, 9, 12), mz)
        : new THREE.Mesh(new THREE.BoxGeometry(6, k.kilit === 'wc' ? 18 : 22, 2), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      isaret.position.set(x, ry, z + s * (k.kilit === 'wc' && !on ? 14 : 8));
      if (k.kilit === 'wc' && on) {
        // WC dış yüz: kırmızı / beyaz gösterge.
        const gos = new THREE.Mesh(new THREE.BoxGeometry(14, 7, 2), new THREE.MeshStandardMaterial({ color: 0xd23b2b }));
        gos.position.set(x, ry + 12, z + s * 8);
        g.add(gos);
      }
      g.add(isaret);
    }
    return g;
  }

  function guncelle(k) {
    grup.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    sahne.remove(grup);
    grup = new THREE.Group();
    sahne.add(grup);
    const h = kapiHesapla(k);
    altB = h.altBosluk ?? ALT_BOSLUK;
    const malz = yuzeyMalz(k.renk);
    const T = h.T, KA = KASA_KALINLIK;

    // Duvar (açıklık çevresi).
    const DW = 4200, DH = 2800, ag = h.kabaGen / 2, ay = h.kabaYuk;
    grup.add(kutu(DW / 2 - ag, DH, T, duvarMalz, -(ag + (DW / 2 - ag) / 2), DH / 2, 0, false));
    grup.add(kutu(DW / 2 - ag, DH, T, duvarMalz, ag + (DW / 2 - ag) / 2, DH / 2, 0, false));
    grup.add(kutu(2 * ag, DH - ay, T, duvarMalz, 0, ay + (DH - ay) / 2, 0, false));
    // Süpürgelik.
    const sup = new THREE.MeshStandardMaterial({ color: 0xf6f4ef, roughness: 0.6 });
    for (const sz of [1, -1]) {
      for (const sx of [-1, 1]) grup.add(kutu(DW / 2 - ag - (k.pervaz.en + 10), 80, 14, sup, sx * (ag + k.pervaz.en + 10 + (DW / 2 - ag - k.pervaz.en - 10) / 2), 40, sz * (T / 2 + 7)));
    }

    // Kasa: iki dikme + başlık (duvar derinliğinde).
    const gi = h.icGen / 2;
    grup.add(kutu(KA, h.icYuk + KA, T, malz.m, -(gi + KA / 2), (h.icYuk + KA) / 2, 0));
    grup.add(kutu(KA, h.icYuk + KA, T, malz.m, gi + KA / 2, (h.icYuk + KA) / 2, 0));
    grup.add(kutu(h.icGen + 2 * KA, KA, T, malz.m, 0, h.icYuk + KA / 2, 0));
    // Kapı stopu (kanadın arkasında ince çıta).
    const stopZ = T / 2 - 5 - KANAT_KALINLIK - 7;
    for (const sx of [-1, 1]) grup.add(kutu(14, h.icYuk, 14, malz.m, sx * (gi - 7), h.icYuk / 2, stopZ));
    grup.add(kutu(h.icGen, 14, 14, malz.m, 0, h.icYuk - 7, stopZ));

    // Pervaz: iki yüz, kademeli profil; iç kenarı kasa iç yüzünden 5 mm dışarıda.
    const kademe = PERVAZLAR[k.pervaz.model].kademe(k.pervaz.en);
    const pi = gi + 5;
    for (const sz of [1, -1]) {
      for (const [e, t] of kademe) {
        const z = sz * (T / 2 + t / 2);
        const ust = h.icYuk + 5;
        grup.add(kutu(e, ust + e, t, malz.m, -(pi + e / 2), (ust + e) / 2, z));
        grup.add(kutu(e, ust + e, t, malz.m, pi + e / 2, (ust + e) / 2, z));
        grup.add(kutu(2 * pi + 2 * e, e, t, malz.m, 0, ust + e / 2, z));
      }
    }

    // Kanat: menteşe kenarında pivot.
    const sol = k.yon === 'sol';
    yonIsareti = sol ? -1 : 1;
    const W = k.olcu.w;
    const kz = T / 2 - 5 - KANAT_KALINLIK / 2;      // kanat merkezinin z'si
    pivot = new THREE.Object3D();
    pivot.position.set(sol ? -W / 2 : W / 2, altB, T / 2 - 5);
    const kan = kanat(k, h, malz);
    kan.position.set(sol ? W / 2 : -W / 2, 0, kz - (T / 2 - 5));
    pivot.add(kan);
    grup.add(pivot);
    // Kol ve kilit iki yüzde, menteşenin karşı kenarında.
    const kx = sol ? W / 2 - KOL_AKS : -W / 2 + KOL_AKS;
    const yonX = sol ? -1 : 1;
    kan.add(kolTakimi(k, kx, KANAT_KALINLIK / 2, yonX, true));
    kan.add(kolTakimi(k, kx, -KANAT_KALINLIK / 2, yonX, false));
    // Menteşe: yaprak menteşe ön kenarda görünür; gizli menteşe kapalıyken görünmez.
    const mz = metalMalz(k.mentese.renk);
    for (const y of h.menteseler) {
      if (k.mentese.model === 'yaprak') {
        const bogum = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 100, 16), mz);
        bogum.position.set(0, y, 3);
        bogum.castShadow = true;
        pivot.add(bogum);
        for (const uc of [-1, 1]) {
          const kap = new THREE.Mesh(new THREE.SphereGeometry(7, 12, 8), mz);
          kap.position.set(0, y + uc * 50, 3);
          pivot.add(kap);
        }
      } else {
        const p = new THREE.Mesh(new THREE.BoxGeometry(4, 120, 28), mz);
        p.position.set(sol ? 2 : -2, y, -KANAT_KALINLIK / 2 - 2);
        pivot.add(p);
      }
    }
    uygula();
    if (ilk) { odakla(); ilk = false; }
  }

  function uygula() {
    if (pivot) pivot.rotation.y = yonIsareti * oran * (Math.PI * 0.48);
  }

  /** Kapı ve pervaz kadraja sığsın (dar ekranda yakın, geniş ekranda biraz yandan). */
  function odakla() {
    const tan = Math.tan((kamera.fov * Math.PI) / 360);
    const uzak = Math.max(1250 / tan, 950 / (tan * kamera.aspect));
    kontrol.target.set(0, 1080, 0);
    kamera.position.set(uzak * 0.24, 1300, uzak);
    kontrol.update();
  }

  function boyut() {
    const w = kap.clientWidth || 640, h = kap.clientHeight || 480;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    // Dar ekranda kapı sığsın.
    kamera.fov = w / h < 0.9 ? 44 : 34;
    kamera.updateProjectionMatrix();
    if (!ilk) odakla();
  }
  new ResizeObserver(boyut).observe(kap);
  boyut();

  (function dongu() {
    requestAnimationFrame(dongu);
    if (!kap.offsetParent) return;
    kontrol.update();
    renderer.render(sahne, kamera);
  })();

  return {
    guncelle,
    ac(o) { oran = o; uygula(); },
    odakla,
    goruntu(w = 1400, h = 1800) {
      const oranP = renderer.getPixelRatio();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      kamera.aspect = w / h;
      kamera.updateProjectionMatrix();
      renderer.render(sahne, kamera);
      const url = renderer.domElement.toDataURL('image/jpeg', 0.92);
      renderer.setPixelRatio(oranP);
      boyut();
      return url;
    },
  };
}
