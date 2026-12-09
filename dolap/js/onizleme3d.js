// three.js ile dolap önizlemesi: her parça bir kutu, kapaklar menteşesinden
// döner, çekmeceler kayar. Bir modüle tıklayınca seçilir.

import { renkBul, KARO } from './renkler.js';
import { KULP_RENKLERI } from './kulplar.js';
import { makineMi, dolguMu } from './model.js';
import { tezgahVar } from './mekan.js';
import { izgara, harita } from './kertme.js';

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

export async function olustur3d(kap, { secince, arkaPlan = 0x0b0e12 } = {}) {
  if (!(await yukle())) {
    kap.innerHTML = '<p class="bos">3B önizleme açılamadı (WebGL ya da three.js yok). Kesim listesi ve DXF çalışır.</p>';
    return { guncelle() {}, ac() {}, ayar() {}, odakla() {}, goruntu() { return null; }, dxf3d() { return null; } };
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true });
  } catch {
    kap.innerHTML = '<p class="bos">3B görüntü bu bilgisayarda açılamadı: ekran kartı 3B (WebGL) desteklemiyor ya da kapalı. Chrome: Ayarlar → Sistem → “Mümkün olduğunda donanım hızlandırmayı kullan” açık olsun, Chrome’u kapatıp açın. Kesim listesi, levha ve çıktılar yine çalışır.</p>';
    return { guncelle() {}, ac() {}, ayar() {}, odakla() {}, goruntu() { return null; }, dxf3d() { return null; } };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  kap.appendChild(renderer.domElement);
  Object.assign(renderer.domElement.style, { width: '100%', height: '100%', display: 'block' });

  const sahne = new THREE.Scene();
  sahne.background = new THREE.Color(arkaPlan);
  sahne.environment = ortam();
  const kamera = new THREE.PerspectiveCamera(38, 16 / 9, 10, 40000);
  const kontrol = new OrbitControls(kamera, renderer.domElement);
  kontrol.enableDamping = true;
  kontrol.dampingFactor = 0.08;
  kontrol.maxPolarAngle = Math.PI * 0.52;

  sahne.add(new THREE.HemisphereLight(0xf6f8fb, 0x4a443c, 1.5));
  const gunes = new THREE.DirectionalLight(0xfff3e2, 2.4);
  gunes.castShadow = true;
  gunes.shadow.mapSize.set(2048, 2048);
  gunes.shadow.bias = -0.0005;
  sahne.add(gunes, gunes.target);
  const dolgu = new THREE.DirectionalLight(0xdfe9ff, 0.9);
  dolgu.position.set(-1, 0.4, 1);
  sahne.add(dolgu);

  const zemin = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x6b6259, roughness: 0.95 }));
  zemin.rotation.x = -Math.PI / 2;
  zemin.receiveShadow = true;
  const duvar = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xb9b4ab, roughness: 1 }));
  duvar.receiveShadow = true;
  duvar.visible = false;          // duvarlar mekândan çizilir
  sahne.add(zemin, duvar);

  let grup = new THREE.Group();
  sahne.add(grup);
  let hareketliler = [];
  let modulKutulari = [];          // tıklama için: { id, mesh[] }
  let oran = 0;
  let kapaklarGorunur = true;
  let ilkOdak = true;
  let sonCozum = null, sonProje = null, sonSecili = null;

  const kenarMat = new THREE.LineBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.28 });
  // X-Ray: gövde saydam, delikler görünür (kırmızı yüz deliği, mavi kenar deliği).
  let xray = false;
  const xrayMalz = new THREE.MeshStandardMaterial({ color: 0x8fb3d9, transparent: true, opacity: 0.13, depthWrite: false, roughness: 1 });
  const delikMalz = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const kenarDelikMalz = new THREE.MeshBasicMaterial({ color: 0x3b82f6 });
  const silindir = new THREE.CylinderGeometry(1, 1, 1, 10);

  /**
   * Yansımalar için basit bir oda ortamı: parlak kapaklar ancak etraflarını
   * yansıtınca parlak görünür. Dışarıdan HDR dosyası yüklenmez (çevrimdışı).
   */
  function ortam() {
    const oda = new THREE.Scene();
    const duvarlar = new THREE.Mesh(new THREE.BoxGeometry(10, 6, 10), new THREE.MeshBasicMaterial({ color: 0x55585e, side: THREE.BackSide }));
    oda.add(duvarlar);
    const isik = (x, y, z, w, h, g) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(g, g, g), side: THREE.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      oda.add(m);
    };
    isik(0, 2.9, 0, 6, 2, 3.2);      // tavan lambası
    isik(4.9, 0.6, 0, 3, 2.2, 2.2);  // pencere
    isik(0, 0.8, 4.9, 4, 1.6, 1.6);  // karşı duvar
    const pm = new THREE.PMREMGenerator(renderer);
    const tex = pm.fromScene(oda, 0.03).texture;
    pm.dispose();
    return tex;
  }

  const dokuOnbellek = new Map();
  /** Ahşap damarı ya da mermer damarı: tuvalde bir kez çizilir. */
  function doku(r) {
    const anahtar = `${r.doku}|${r.hex}`;
    if (dokuOnbellek.has(anahtar)) return dokuOnbellek.get(anahtar);
    const n = 512;
    const tv = document.createElement('canvas');
    tv.width = tv.height = n;
    const c = tv.getContext('2d');
    c.fillStyle = r.hex;
    c.fillRect(0, 0, n, n);
    let tohum = 11;
    const rnd = () => ((tohum = (tohum * 16807) % 2147483647) / 2147483647);
    if (r.doku === 'ahsap') {
      // Dikey damar: koyu ve açık ince çizgiler, hafif dalgalı.
      for (let i = 0; i < 140; i++) {
        const x0 = rnd() * n, gen = 0.6 + rnd() * 2.2, faz = rnd() * 6, gen2 = 3 + rnd() * 8;
        c.strokeStyle = rnd() < 0.7 ? `rgba(40,22,8,${0.05 + rnd() * 0.12})` : `rgba(255,240,220,${0.04 + rnd() * 0.08})`;
        c.lineWidth = gen;
        c.beginPath();
        for (let y = 0; y <= n; y += 8) {
          const x = x0 + Math.sin(y / (40 + gen2 * 10) + faz) * gen2;
          if (y === 0) c.moveTo(x, y); else c.lineTo(x, y);
        }
        c.stroke();
      }
    } else if (r.doku === 'mermer') {
      // Rastgele yürüyen gri damarlar.
      c.filter = 'blur(1px)';
      for (let k = 0; k < 9; k++) {
        let x = rnd() * n, y = 0;
        const a0 = 0.6 + rnd() * 0.8;
        c.strokeStyle = `rgba(110,110,118,${0.15 + rnd() * 0.3})`;
        c.lineWidth = 0.6 + rnd() * 2;
        c.beginPath();
        c.moveTo(x, y);
        while (y < n) {
          x += Math.cos(a0 + (rnd() - 0.5) * 1.6) * 10;
          y += 6 + rnd() * 8;
          c.lineTo(x, y);
        }
        c.stroke();
      }
    }
    const t = new THREE.CanvasTexture(tv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    dokuOnbellek.set(anahtar, t);
    return t;
  }

  // Katalog numunesi (sprite karosu) ya da kullanıcının fotoğrafı → doku.
  // Resim yüklenene kadar ortalama renk görünür, gelince doku oturur.
  let sprite = null;
  const spriteBekleyen = [];
  function spriteAl(cb) {
    if (sprite?.complete && sprite.naturalWidth) return cb(sprite);
    spriteBekleyen.push(cb);
    if (sprite) return;
    sprite = new Image();
    sprite.onload = () => { for (const f of spriteBekleyen.splice(0)) f(sprite); };
    sprite.src = new URL('../assets/kastamonu-dekor.jpg', import.meta.url).href;
  }
  function fotoDoku(r, m) {
    const tv = document.createElement('canvas');
    tv.width = 256; tv.height = 256;
    const c = tv.getContext('2d');
    const bitir = (img, sx, sy, sw, sh) => {
      // Karo yatay (96×48): iki kez üst üste çizilip kareye tamamlanır.
      c.drawImage(img, sx, sy, sw, sh, 0, 0, 256, 128);
      c.drawImage(img, sx, sy, sw, sh, 0, 128, 256, 128);
      const t = new THREE.CanvasTexture(tv);
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      m.map = t;
      m.color.set(0xffffff);
      m.needsUpdate = true;
    };
    if (r.foto) {
      const img = new Image();
      img.onload = () => bitir(img, 0, 0, img.naturalWidth, img.naturalHeight);
      img.src = r.foto;
    } else {
      spriteAl((img) => bitir(img, (r.karo % KARO.kolon) * KARO.w, Math.floor(r.karo / KARO.kolon) * KARO.h, KARO.w, KARO.h));
    }
  }

  const malzOnbellek = new Map();
  /** Katalogdaki renkten malzeme: parlak ise düşük pürüz ve güçlü yansıma. */
  function renkMalz(id) {
    if (malzOnbellek.has(id)) return malzOnbellek.get(id);
    const r = renkBul(id);
    const parlak = r.yuzey === 'parlak';
    const foto = r.doku === 'foto';
    const m = new THREE.MeshStandardMaterial({
      color: r.doku && !foto ? 0xffffff : new THREE.Color(r.hex),
      map: r.doku && !foto ? doku(r) : null,
      roughness: parlak ? 0.08 : r.doku === 'mermer' ? 0.35 : 0.62,
      metalness: 0,
      envMapIntensity: parlak ? 1.6 : 0.35,
    });
    if (foto) fotoDoku(r, m);
    malzOnbellek.set(id, m);
    return m;
  }

  function malzemeler(proje) {
    return {
      govde: renkMalz(proje.malzeme.govde.renk),
      kapak: renkMalz(proje.malzeme.kapak.renk),
      arkalik: new THREE.MeshStandardMaterial({ color: 0xcfcac0, roughness: 0.9 }),
      tezgah: proje.tezgahRenk ? renkMalz(proje.tezgahRenk) : new THREE.MeshStandardMaterial({ color: 0x9a948a, roughness: 0.35 }),
      ayak: new THREE.MeshStandardMaterial({ color: 0x222222, roughness: 0.6 }),
      metal: new THREE.MeshStandardMaterial({ color: 0x9ea3a8, metalness: 0.75, roughness: 0.35 }),
    };
  }

  function kutu(w, h, d, mat) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const m = new THREE.Mesh(geo, mat);
    m.castShadow = true;
    m.receiveShadow = true;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), kenarMat));
    return m;
  }

  const camMalz = {
    seffaf: new THREE.MeshStandardMaterial({ color: 0xd8eef0, transparent: true, opacity: 0.22, roughness: 0.03, envMapIntensity: 1.8, depthWrite: false }),
    fume: new THREE.MeshStandardMaterial({ color: 0x2e3236, transparent: true, opacity: 0.6, roughness: 0.03, envMapIntensity: 1.8, depthWrite: false }),
    buzlu: new THREE.MeshStandardMaterial({ color: 0xe9eff1, transparent: true, opacity: 0.72, roughness: 0.85, envMapIntensity: 0.6, depthWrite: false }),
  };
  const aluMalz = new THREE.MeshStandardMaterial({ color: 0xb9bdc3, metalness: 0.85, roughness: 0.3 });

  /**
   * Camlı kapak: çerçeve dört çıta + ortada cam. Merkezi kutunun merkezinde
   * olan bir grup döner; düz kapakla aynı yere oturur.
   */
  function camliKapak(p, k, malz, proje) {
    const g = new THREE.Group();
    const alu = p.cam.tur === 'aluminyum';
    const c = alu ? 22 : proje.cam.cerceve;
    const w = k.sx, h = k.sy, d = k.sz;
    const cm = alu ? aluMalz : malz;
    const cita = (sx, sy, x, y) => {
      const m = kutu(sx, sy, d, cm);
      m.position.set(x, y, 0);
      g.add(m);
    };
    cita(w, c, 0, h / 2 - c / 2);                 // üst
    cita(w, c, 0, -h / 2 + c / 2);                // alt
    cita(c, h - 2 * c, -w / 2 + c / 2, 0);        // sol
    cita(c, h - 2 * c, w / 2 - c / 2, 0);         // sağ
    const camK = Math.max(3, proje.cam.kalinlik);
    const cam = new THREE.Mesh(new THREE.BoxGeometry(w - 2 * c + 8, h - 2 * c + 8, camK), camMalz[proje.cam.tur] || camMalz.seffaf);
    cam.position.set(0, 0, alu ? 0 : -d / 2 + proje.cam.lambaDerinlik - camK / 2);
    cam.renderOrder = 2;
    g.add(cam);
    return g;
  }

  /** Kanal dibi: aynı malzemenin koyusu (gölge etkisi). */
  const koyuOnbellek = new Map();
  function koyuMalz(malz) {
    if (!koyuOnbellek.has(malz.uuid)) {
      const k = malz.clone();
      k.color = malz.color.clone().multiplyScalar(0.5);
      koyuOnbellek.set(malz.uuid, k);
    }
    return koyuOnbellek.get(malz.uuid);
  }

  /**
   * Desenli kapak (kapak modeli): ön yüz ızgaraya bölünür, her hücre kendi
   * derinliğinde kutu olur (cep, profil ve V kanal gerçek oyuk). Kanal
   * dipleri koyu, cep kenarına ince çizgi.
   */
  function desenliKapak(p, k, malz) {
    const g = new THREE.Group();
    const W = k.sx, Hh = k.sy, T = k.sz;
    const bolge = [];      // {u0,v0,u1,v1, d, koyu, delik?: iç dikdörtgen}
    const kirp = (v, ust) => Math.max(0, Math.min(ust, v));
    for (const c of p.desen.cepler) bolge.push({ u0: c.u0, v0: c.v0, u1: c.u1, v1: c.v1, d: c.derinlik, koyu: false });
    for (const kn of p.desen.kanallar) {
      const e = kn.en / 2;
      if (kn.kapali) {
        const us = kn.noktalar.map((q) => q[0]), vs = kn.noktalar.map((q) => q[1]);
        const [u0, u1, v0, v1] = [Math.min(...us), Math.max(...us), Math.min(...vs), Math.max(...vs)];
        bolge.push({ u0: u0 - e, v0: v0 - e, u1: u1 + e, v1: v1 + e, d: kn.derinlik, koyu: true, ic: { u0: u0 + e, v0: v0 + e, u1: u1 - e, v1: v1 - e } });
        // Klasik: profilin içi hafif kabarık panel (1 mm aşağıda).
        if (kn.takim === 'profil') bolge.push({ u0: u0 + e, v0: v0 + e, u1: u1 - e, v1: v1 - e, d: 1, koyu: false });
      } else {
        const [[a0, b0], [a1, b1]] = kn.noktalar;
        bolge.push({ u0: Math.min(a0, a1) - e, v0: Math.min(b0, b1) - e, u1: Math.max(a0, a1) + e, v1: Math.max(b0, b1) + e, d: kn.derinlik, koyu: true });
      }
    }
    const us = new Set([0, W]), vs = new Set([0, Hh]);
    for (const b of bolge) {
      for (const u of [b.u0, b.u1, b.ic?.u0, b.ic?.u1]) if (u !== undefined) us.add(kirp(u, W));
      for (const v of [b.v0, b.v1, b.ic?.v0, b.ic?.v1]) if (v !== undefined) vs.add(kirp(v, Hh));
    }
    const U = [...us].sort((a, b) => a - b), V = [...vs].sort((a, b) => a - b);
    const icinde = (b, u, v) => u > b.u0 && u < b.u1 && v > b.v0 && v < b.v1 && !(b.ic && u > b.ic.u0 && u < b.ic.u1 && v > b.ic.v0 && v < b.ic.v1);
    const koyu = koyuMalz(malz);
    for (let j = 0; j < V.length - 1; j++) {
      const v0 = V[j], v1 = V[j + 1];
      if (v1 - v0 < 0.05) continue;
      // Satırda aynı derinlikteki komşu hücreler tek kutu.
      let bas = null;
      const bitir = (uSon) => {
        if (!bas) return;
        const d = Math.min(bas.d, T - 1), w = uSon - bas.u, h = v1 - v0;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, T - d), bas.koyu ? koyu : malz);
        m.castShadow = true; m.receiveShadow = true;
        m.position.set(bas.u + w / 2 - W / 2, v0 + h / 2 - Hh / 2, -d / 2);
        g.add(m);
        bas = null;
      };
      for (let i = 0; i < U.length - 1; i++) {
        const u0 = U[i], u1 = U[i + 1];
        if (u1 - u0 < 0.05) continue;
        const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
        let d = 0, kk = false;
        for (const b of bolge) if (icinde(b, um, vm) && b.d > d) { d = b.d; kk = b.koyu; }
        if (bas && (bas.d !== d || bas.koyu !== kk)) bitir(u0);
        if (!bas) bas = { u: u0, d, koyu: kk };
      }
      bitir(U[U.length - 1]);
    }
    // Dış hat ve cep kenarı çizgileri.
    const dis = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(W, Hh, T)), kenarMat);
    g.add(dis);
    for (const c of p.desen.cepler) {
      const pts = [[c.u0, c.v0], [c.u1, c.v0], [c.u1, c.v1], [c.u0, c.v1], [c.u0, c.v0]].map(([u, v]) => new THREE.Vector3(u - W / 2, v - Hh / 2, T / 2 + 0.3));
      g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), kenarMat));
    }
    return g;
  }

  const beyazEsya = new THREE.MeshStandardMaterial({ color: 0xf2f3f4, roughness: 0.35 });
  const inox = new THREE.MeshStandardMaterial({ color: 0xbfc3c8, metalness: 0.75, roughness: 0.32 });
  const koyuCam = new THREE.MeshStandardMaterial({ color: 0x1d2329, roughness: 0.05, envMapIntensity: 1.6 });

  /** Makine yerine temsili beyaz eşya (kesime girmez). */
  function makine(m, proje) {
    const g = new THREE.Group();
    const a = proje.ayakYukseklik;
    const w = m.w - 8, h = m.h + a - 8, d = Math.min(m.d, 580) - 10;
    const camasir = m.altTur === 'camasir';
    const govde = kutu(w, h, d, camasir ? beyazEsya : inox);
    govde.position.set(m.w / 2, -a + h / 2, 10 + d / 2);
    g.add(govde);
    if (camasir) {
      const r = w * 0.3;
      const kapi = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 14, 48), inox);
      kapi.rotation.x = Math.PI / 2;
      kapi.position.set(m.w / 2, -a + h * 0.45, 10 + d + 7);
      const cam = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.72, 16, 48), koyuCam);
      cam.rotation.x = Math.PI / 2;
      cam.position.copy(kapi.position);
      cam.position.z += 2;
      const panel = kutu(w, 90, 6, beyazEsya);
      panel.position.set(m.w / 2, -a + h - 55, 10 + d + 3);
      g.add(kapi, cam, panel);
    } else if (m.altTur === 'bulasikSolo') {
      const serit = kutu(w, 70, 6, koyuCam);
      serit.position.set(m.w / 2, -a + h - 45, 10 + d + 3);
      g.add(serit);
    }
    return g;
  }

  const duvarMalz = new THREE.MeshStandardMaterial({ color: 0xc9c4ba, roughness: 1 });
  const camPencere = new THREE.MeshStandardMaterial({ color: 0xbfe3f2, emissive: 0x3a5866, roughness: 0.1, envMapIntensity: 1.4 });
  const pencereCerceve = new THREE.MeshStandardMaterial({ color: 0xf4f4f2, roughness: 0.5 });
  const kapiMalz = new THREE.MeshStandardMaterial({ color: 0x8a6748, roughness: 0.7 });
  const prizMalz = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 });

  /** Duvarlar ve engeller. Duvarın ekseni köşeden başlar (mekan.js ile aynı). */
  function odaCiz(proje) {
    const mk = proje.mekan;
    if (!mk) return;
    const H = mk.tavan, K = 120;
    const A = kutu(mk.duvarA + (mk.tip === 'L' ? K : 0), H, K, duvarMalz);
    A.position.set(mk.duvarA / 2 - (mk.tip === 'L' ? K / 2 : 0), H / 2, -K / 2);
    grup.add(A);
    if (mk.tip === 'L') {
      const B = kutu(K, H, mk.duvarB, duvarMalz);
      B.position.set(-K / 2, H / 2, mk.duvarB / 2);
      grup.add(B);
    }
    for (const e of mk.engeller || []) {
      const duvarB = mk.tip === 'L' && e.duvar === 'B';
      const h = Math.min(e.h, H - e.y);
      // Duvar ekseninde (s, y, derinlik) → dünya.
      const yerlestirE = (obj, s, y, d) => {
        if (duvarB) obj.position.set(d, y, s); else obj.position.set(s, y, d);
        if (duvarB) obj.rotation.y = Math.PI / 2;
        grup.add(obj);
      };
      if (e.tip === 'kolon') {
        const k = kutu(e.w, h, Math.max(20, e.d), duvarMalz);
        yerlestirE(k, e.x + e.w / 2, e.y + h / 2, Math.max(20, e.d) / 2);
        if (duvarB) k.rotation.y = -Math.PI / 2;
      } else if (e.tip === 'pencere') {
        const c = kutu(e.w, h, 30, pencereCerceve);
        yerlestirE(c, e.x + e.w / 2, e.y + h / 2, 15);
        const g = new THREE.Mesh(new THREE.PlaneGeometry(e.w - 80, h - 80), camPencere);
        yerlestirE(g, e.x + e.w / 2, e.y + h / 2, 31);
        if (duvarB) g.rotation.y = Math.PI / 2;
        const ara = kutu(30, h - 60, 34, pencereCerceve);
        yerlestirE(ara, e.x + e.w / 2, e.y + h / 2, 17);
      } else if (e.tip === 'kapi') {
        const k = kutu(e.w, h, 40, kapiMalz);
        yerlestirE(k, e.x + e.w / 2, e.y + h / 2, 20);
      } else {
        const k = kutu(Math.min(e.w, 120), Math.min(e.h, 120), 12, prizMalz);
        yerlestirE(k, e.x + e.w / 2, e.y + e.h / 2, 6);
      }
    }
  }

  const firinCam = new THREE.MeshStandardMaterial({ color: 0x121417, roughness: 0.08, envMapIntensity: 1.5 });
  const siyahMetal = new THREE.MeshStandardMaterial({ color: 0x2a2c30, metalness: 0.6, roughness: 0.35 });

  /** Modülün içindeki cihaz (modül koordinatında). */
  function cihaz(c, m, proje) {
    const g = new THREE.Group();
    if (c.tip === 'firin' || c.tip === 'mikrodalga') {
      const d = Math.min(c.d - 20, 550);
      const govde = kutu(c.w - 4, c.h - 4, d, inox);
      govde.position.set(c.x + c.w / 2, c.y + c.h / 2, m.d - d / 2 - 2);
      const cam = kutu(c.w - 40, c.h * (c.tip === 'firin' ? 0.62 : 0.7), 6, firinCam);
      cam.position.set(c.x + c.w / 2 - (c.tip === 'mikrodalga' ? 40 : 0), c.y + c.h * (c.tip === 'firin' ? 0.42 : 0.5), m.d + 2);
      const panel = kutu(c.w - 4, c.tip === 'firin' ? 90 : c.h - 8, 6, siyahMetal);
      if (c.tip === 'firin') panel.position.set(c.x + c.w / 2, c.y + c.h - 50, m.d + 1);
      else { panel.scale.x = 0.18; panel.position.set(c.x + c.w - 60, c.y + c.h / 2, m.d + 1); }
      g.add(govde, cam, panel);
    } else if (c.tip === 'ocak') {
      const ust = proje.tezgah ? 38 : 0;
      const o = kutu(Math.min(580, c.w - 20), 6, 500, firinCam);
      o.position.set(c.w / 2, c.y + ust + 3, c.d / 2 + 10);
      g.add(o);
      for (const [dx, dz, r] of [[-130, -110, 95], [130, -110, 75], [-130, 110, 75], [130, 110, 95]]) {
        const h = new THREE.Mesh(new THREE.TorusGeometry(r, 3, 6, 40), siyahMetal);
        h.rotation.x = Math.PI / 2;
        h.position.set(c.w / 2 + dx, c.y + ust + 7, c.d / 2 + 10 + dz);
        g.add(h);
      }
    } else if (c.tip === 'buzdolabi') {
      const d = Math.min(c.d, 640);
      const b = kutu(c.w, c.h, d, inox);
      b.position.set(c.x + c.w / 2, c.y + c.h / 2, d / 2 + 10);
      const cizgi = kutu(c.w - 6, 6, 4, siyahMetal);
      cizgi.position.set(c.x + c.w / 2, c.y + c.h * 0.62, d + 12);
      const kol = kutu(20, 400, 30, siyahMetal);
      kol.position.set(c.x + c.w - 50, c.y + c.h * 0.8, d + 25);
      const kol2 = kol.clone();
      kol2.position.y = c.y + c.h * 0.45;
      g.add(b, cizgi, kol, kol2);
    } else if (c.tip === 'gola') {
      // Kapak üstünde kanal: koyu boşluk + metal profil dudağı.
      const kanal = kutu(c.w, c.h, 40, new THREE.MeshStandardMaterial({ color: 0x1b1c1e, roughness: 0.8 }));
      kanal.position.set(c.w / 2, c.y + c.h / 2, c.d - 15);
      const dudak = kutu(c.w, 4, 22, kulpMalz(c.renk));
      dudak.position.set(c.w / 2, c.y + 2, c.d + 2);
      g.add(kanal, dudak);
    } else if (c.tip === 'aski') {
      const boru = new THREE.Mesh(new THREE.CylinderGeometry(12.5, 12.5, c.w, 20), inox);
      boru.rotation.z = Math.PI / 2;
      boru.position.set(c.x + c.w / 2, c.y, c.z);
      g.add(boru);
    } else if (c.tip === 'davlumbaz') {
      const gd = 500, gh = 70;
      const sap = kutu(Math.min(260, c.w * 0.45), Math.max(100, c.h - gh), 240, inox);
      sap.position.set(c.w / 2, gh + Math.max(100, c.h - gh) / 2, 130);
      const kasa = kutu(Math.min(c.w - 10, 600), gh, gd, inox);
      kasa.position.set(c.w / 2, gh / 2, gd / 2);
      g.add(sap, kasa);
    }
    return g;
  }

  const kulpMalzOnbellek = new Map();
  function kulpMalz(renk) {
    if (!kulpMalzOnbellek.has(renk)) {
      const r = KULP_RENKLERI[renk] || KULP_RENKLERI.inox;
      kulpMalzOnbellek.set(renk, new THREE.MeshStandardMaterial({ color: r.hex, metalness: r.metal, roughness: 0.3, envMapIntensity: 1.4 }));
    }
    return kulpMalzOnbellek.get(renk);
  }

  /** Kapak / çekmece önüne kulp; ağ kapağın çocuğu olur, kapakla birlikte döner. */
  function kulpEkle(mesh, p, k) {
    const ku = p.kulp;
    const mz = kulpMalz(ku.renk);
    const yer = (lx, ly) => [lx - k.sx / 2, ly - k.sy / 2];
    const on = k.sz / 2;
    if (ku.noktalar?.length === 2) {
      const [a, b] = ku.noktalar.map(([x, y]) => yer(x, y));
      const uz = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(6, 6, uz + 40, 16), mz);
      bar.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, on + 28);
      if (Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1])) bar.rotation.z = Math.PI / 2;
      mesh.add(bar);
      for (const [x, y] of [a, b]) {
        const ayak = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 4.5, 28, 12), mz);
        ayak.rotation.x = Math.PI / 2;
        ayak.position.set(x, y, on + 14);
        mesh.add(ayak);
      }
    } else if (ku.noktalar?.length === 1) {
      const [x, y] = yer(...ku.noktalar[0]);
      const d = new THREE.Mesh(new THREE.CylinderGeometry(14, 10, 24, 20), mz);
      d.rotation.x = Math.PI / 2;
      d.position.set(x, y, on + 12);
      mesh.add(d);
    } else if (ku.model === 'profil') {
      const pr = new THREE.Mesh(new THREE.BoxGeometry(k.sx - 4, 30, 20), mz);
      pr.position.set(0, ku.kenar === 'alt' ? -k.sy / 2 + 10 : k.sy / 2 - 10, on + 6);
      mesh.add(pr);
    }
  }

  /** X-Ray: parçanın deliklerini çizim koordinatından 3B'ye taşıyıp silindir koyar. */
  const ON_HARITA = {
    kapak: { x: 'y', xT: false, y: 'x', yT: false },
    cekmeceOn: { x: 'x', xT: false, y: 'y', yT: false },
  };
  function delikIsaretle(mesh, p, k) {
    const h = harita(p) || ON_HARITA[p.grup];
    if (!h || (!p.delikler.length && !p.kenarDelik.length)) return;
    const S = { x: 'sx', y: 'sy', z: 'sz' };
    const ek = ['x', 'y', 'z'].find((e) => e !== h.x && e !== h.y);       // kalınlık ekseni
    const mer = { x: k.x + k.sx / 2, y: k.y + k.sy / 2, z: k.z + k.sz / 2 };
    const nokta = (dx, dy) => {
      const v = { ...mer };
      for (const [e, d] of [['x', dx], ['y', dy]]) {
        const A = h[e];
        v[A] = h[`${e}T`] ? k[A] + k[S[A]] - d : k[A] + d;
      }
      return v;
    };
    const koy = (v, eksen, r, uzun, malz) => {
      const c = new THREE.Mesh(silindir, malz);
      c.scale.set(r, Math.max(1, uzun), r);
      if (eksen === 'x') c.rotation.z = Math.PI / 2;
      else if (eksen === 'z') c.rotation.x = Math.PI / 2;
      c.position.set(v.x - mer.x, v.y - mer.y, v.z - mer.z);
      c.userData.isaret = true;
      mesh.add(c);
    };
    for (const d of p.delikler) koy(nokta(d.x, d.y), ek, Math.max(2.5, d.cap / 2), (d.derinlik === 'gecer' ? k[S[ek]] : d.derinlik) + 1, delikMalz);
    for (const kd of p.kenarDelik) {
      const L = kd.derinlik;
      const [v, eksen] = kd.kenar === 'x0' ? [nokta(L / 2, kd.konum), h.x]
        : kd.kenar === 'x1' ? [nokta(p.boy - L / 2, kd.konum), h.x]
          : kd.kenar === 'y0' ? [nokta(kd.konum, L / 2), h.y] : [nokta(kd.konum, p.en - L / 2), h.y];
      koy(v, eksen, Math.max(2.5, kd.cap / 2), L, kenarDelikMalz);
    }
  }

  /**
   * Sahnenin 3B DXF'i (3DFACE): dolaplar modül modül katmanda (M1, M2 …),
   * oda ODA katmanında. Eksen: X duvar boyunca, Y duvardan dışarı (−), Z yukarı.
   */
  function dxf3d() {
    grup.updateMatrixWorld(true);
    const o = ['0', 'SECTION', '2', 'ENTITIES'];
    const katmanlar = new Set();
    const v = [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()];
    const n = (x) => (Math.round(x * 100) / 100).toString();
    grup.traverse((obj) => {
      if (!obj.isMesh || !obj.visible || obj.userData.isaret) return;
      let a = obj, kat = 'ODA';
      while (a) { if (a.userData?.katman) { kat = a.userData.katman; break; } a = a.parent; }
      katmanlar.add(kat);
      const g = obj.geometry, pos = g.attributes.position, ind = g.index;
      const say = ind ? ind.count : pos.count;
      for (let i = 0; i < say; i += 3) {
        for (let j = 0; j < 3; j++) v[j].fromBufferAttribute(pos, ind ? ind.getX(i + j) : i + j).applyMatrix4(obj.matrixWorld);
        o.push('0', '3DFACE', '8', kat);
        const kose = [v[0], v[1], v[2], v[2]];
        kose.forEach((p, j) => o.push(String(10 + j), n(p.x), String(20 + j), n(-p.z), String(30 + j), n(p.y)));
      }
    });
    o.push('0', 'ENDSEC', '0', 'EOF');
    const bas = ['0', 'SECTION', '2', 'HEADER', '9', '$ACADVER', '1', 'AC1009', '9', '$INSUNITS', '70', '4', '0', 'ENDSEC',
      '0', 'SECTION', '2', 'TABLES', '0', 'TABLE', '2', 'LAYER', '70', String(katmanlar.size)];
    let renk = 1;
    for (const k of katmanlar) bas.push('0', 'LAYER', '2', k, '70', '0', '62', String((renk++ % 6) + 1), '6', 'CONTINUOUS');
    bas.push('0', 'ENDTAB', '0', 'ENDSEC');
    return [...bas, ...o].join('\r\n') + '\r\n';
  }

  function temizle() {
    grup.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
    sahne.remove(grup);
    grup = new THREE.Group();
    sahne.add(grup);
    hareketliler = [];
    modulKutulari = [];
  }

  function guncelle(cozum, proje, seciliId) {
    sonCozum = cozum; sonProje = proje; sonSecili = seciliId;
    temizle();
    const mat = malzemeler(proje);
    odaCiz(proje);

    for (const { m, no, konum, parcalar, cihazlar } of cozum.moduller) {
      const mg = new THREE.Group();
      mg.userData.katman = `M${no}`;
      mg.position.set(konum.x, konum.y, konum.z);
      mg.rotation.y = konum.rotY || 0;
      grup.add(mg);
      for (const c of cihazlar || []) mg.add(cihaz(c, m, proje));
      const kayit = { id: m.id, mesh: [] };
      modulKutulari.push(kayit);
      const secili = m.id === seciliId;

      for (const p of parcalar) {
        const k = p.kutu;
        const kapakMi = p.grup === 'kapak' || p.grup === 'cekmeceOn';
        if (kapakMi && !kapaklarGorunur) continue;
        if (p.malzeme === 'cam') continue;          // camı kapak kendisi çizer
        const malz = xray ? xrayMalz : p.renk ? renkMalz(p.renk) : mat[p.malzeme];
        let mesh;
        if (p.cam) mesh = camliKapak(p, k, malz, proje);
        else if (p.desen) mesh = desenliKapak(p, k, malz);
        else if (p.kutular) {
          // Kertilmiş parça: oyuk dışındaki dilimler, kutunun merkezine göre.
          mesh = new THREE.Group();
          for (const b of p.kutular) {
            const d = kutu(b.sx, b.sy, b.sz, malz);
            d.position.set(b.x + b.sx / 2 - (k.x + k.sx / 2), b.y + b.sy / 2 - (k.y + k.sy / 2), b.z + b.sz / 2 - (k.z + k.sz / 2));
            mesh.add(d);
          }
        } else mesh = kutu(k.sx, k.sy, k.sz, malz);
        if (p.kulp && !xray) kulpEkle(mesh, p, k);
        if (xray) delikIsaretle(mesh, p, k);
        kayit.mesh.push(mesh);
        const h = p.hareket;
        if (h?.tip === 'devril') {
          // Bulaşık makinesi paneli alttan öne devrilir.
          const pivot = new THREE.Object3D();
          pivot.position.set(k.x + k.sx / 2, k.y, k.z);
          mesh.position.set(0, k.sy / 2, k.sz / 2);
          pivot.add(mesh);
          mg.add(pivot);
          hareketliler.push({ tip: 'devril', obj: pivot });
        } else if (h?.tip === 'kapak') {
          // Menteşe ekseni: kapağın menteşe kenarı, arka yüzü.
          const pivot = new THREE.Object3D();
          const solMu = h.mentese === 'sol';
          pivot.position.set(solMu ? k.x : k.x + k.sx, k.y + k.sy / 2, k.z);
          mesh.position.set(solMu ? k.sx / 2 : -k.sx / 2, 0, k.sz / 2);
          pivot.add(mesh);
          mg.add(pivot);
          hareketliler.push({ tip: 'kapak', obj: pivot, yon: solMu ? -1 : 1 });
        } else if (h?.tip === 'cekmece') {
          mesh.position.set(k.x + k.sx / 2, k.y + k.sy / 2, k.z + k.sz / 2);
          mg.add(mesh);
          hareketliler.push({ tip: 'cekmece', obj: mesh, z0: mesh.position.z, mesafe: h.mesafe });
        } else {
          mesh.position.set(k.x + k.sx / 2, k.y + k.sy / 2, k.z + k.sz / 2);
          mg.add(mesh);
        }
      }

      if (secili) {
        // Seçili modülün çevresinde turuncu çerçeve (kapaklar dâhil).
        const pay = 6;
        const geo = new THREE.BoxGeometry(m.w + 2 * pay, m.h + 2 * pay, m.d + 30 + 2 * pay);
        const cer = new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: 0xf59e0b }));
        geo.dispose();
        cer.position.set(m.w / 2, m.h / 2, (m.d + 30) / 2);
        mg.add(cer);
      }

      if (makineMi(m)) mg.add(makine(m, proje));

      if (m.tip !== 'ust' && !makineMi(m) && !dolguMu(m) && !(m.asmaKot > 0) && proje.ayakYukseklik > 0) {
        const a = proje.ayakYukseklik;
        const xs = m.w > 600 ? [60, m.w / 2, m.w - 60] : [60, m.w - 60];
        for (const x of xs) {
          for (const z of [80, m.d - 90]) {
            const ayak = new THREE.Mesh(new THREE.CylinderGeometry(14, 18, a, 12), mat.ayak);
            ayak.position.set(x, -a / 2, z);
            mg.add(ayak);
          }
        }
      }
      if (tezgahVar(m, proje)) {
        // Tezgâh da kolonun etrafından oyulur; önüne geçen dolapta kısalır.
        const td = m.d - (konum.dAzalt || 0) + 20;
        const oyuk = (konum.kertikler || [])
          .filter((q) => q.y0 < m.h + 38 && q.y1 > m.h)
          .map((q) => ({ x0: Math.max(0, q.x0), x1: Math.min(m.w, q.x1), y0: 0, y1: Math.min(td, q.z1) }))
          .filter((q) => q.x1 - q.x0 > 0.5 && q.y1 > 0.5);
        const parcalar = oyuk.length ? izgara(m.w, td, oyuk).hucreler : [{ x0: 0, x1: m.w, y0: 0, y1: td }];
        for (const h of parcalar) {
          const tz = kutu(h.x1 - h.x0, 38, h.y1 - h.y0, mat.tezgah);
          tz.position.set((h.x0 + h.x1) / 2, m.h + 19, (h.y0 + h.y1) / 2);
          mg.add(tz);
        }
      }
    }

    // Kadraj odaya göre: A duvarı boyunca, L'de B duvarı da görünsün.
    const mk = proje.mekan || { tip: 'duz', duvarA: 3000, duvarB: 0, tavan: 2600 };
    const LA = mk.duvarA, LB = mk.tip === 'L' ? mk.duvarB : 0;
    const maxY = Math.min(mk.tavan, 2400);
    const maxZ = mk.tip === 'L' ? Math.min(LB, 1800) : 600;
    const genis = Math.max(LA, LB * 0.8);
    const cx = mk.tip === 'L' ? LA * 0.45 : LA / 2;
    zemin.scale.set(LA + 4000, Math.max(LB, 600) + 4000, 1);
    zemin.position.set(LA / 2, 0, (Math.max(LB, 600) + 4000) / 2 - 400);

    const r = Math.max(genis, maxY) * 1.2;
    gunes.position.set(cx + r * 0.3, maxY + r * 0.8, r);
    gunes.target.position.set(cx, maxY / 2, maxZ / 3);
    const sc = gunes.shadow.camera;
    sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 10; sc.far = r * 4;
    sc.updateProjectionMatrix();

    if (ilkOdak) { odakla(); ilkOdak = false; }
    uygula();
    function odakla() {
      kontrol.target.set(cx, maxY * 0.48, maxZ * 0.5);
      // Her şey kadraja girsin: dikey ve yatay görüş açısından uzaklık.
      const tan = Math.tan((kamera.fov * Math.PI) / 360);
      const uzak = Math.max((maxY * 0.62) / tan, (genis * 0.62) / (tan * kamera.aspect), 1500);
      kamera.position.set(cx + uzak * 0.28, maxY * 0.62, maxZ * 0.5 + uzak);
      kontrol.update();
    }
    sonOdak = odakla;
  }
  let sonOdak = () => {};

  function uygula() {
    for (const h of hareketliler) {
      if (h.tip === 'kapak') h.obj.rotation.y = h.yon * oran * (Math.PI * 0.55);
      else if (h.tip === 'devril') h.obj.rotation.x = oran * (Math.PI * 0.47);
      else h.obj.position.z = h.z0 + h.mesafe * oran;
    }
  }

  // Tıklama ile modül seçimi (sürüklemeyi tıklama sayma).
  const isin = new THREE.Raycaster();
  let basla = null;
  renderer.domElement.addEventListener('pointerdown', (e) => { basla = [e.clientX, e.clientY]; });
  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!basla || Math.hypot(e.clientX - basla[0], e.clientY - basla[1]) > 6) return;
    const r = renderer.domElement.getBoundingClientRect();
    const v = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    isin.setFromCamera(v, kamera);
    const hepsi = modulKutulari.flatMap((k) => k.mesh.map((m) => ({ m, id: k.id })));
    const vur = isin.intersectObjects(hepsi.map((x) => x.m), true)[0];
    if (!vur || !secince) return;
    // Camlı kapak bir grup: vurulan çocuktan kayıtlı nesneye çık.
    for (let o = vur.object; o; o = o.parent) {
      const h = hepsi.find((x) => x.m === o);
      if (h) { secince(h.id); return; }
    }
  });

  function boyut() {
    const w = kap.clientWidth || 640, h = kap.clientHeight || 360;
    renderer.setSize(w, h, false);
    kamera.aspect = w / h;
    kamera.updateProjectionMatrix();
  }
  new ResizeObserver(boyut).observe(kap);
  boyut();

  (function dongu() {
    requestAnimationFrame(dongu);
    if (!kap.offsetParent) return;      // görünmüyorsa çizme
    kontrol.update();
    renderer.render(sahne, kamera);
  })();

  return {
    guncelle,
    ac(o) { oran = o; uygula(); },
    ayar({ kapaklar, xray: x }) {
      let degisti = false;
      if (kapaklar !== undefined && kapaklar !== kapaklarGorunur) { kapaklarGorunur = kapaklar; degisti = true; }
      if (x !== undefined && x !== xray) { xray = x; kenarMat.opacity = x ? 0.6 : 0.28; degisti = true; }
      if (degisti && sonCozum) guncelle(sonCozum, sonProje, sonSecili);
    },
    dxf3d,
    odakla() { sonOdak(); },
    /**
     * Müşteriye gösterilecek resim: seçim çerçevesi gizlenir, sahne verilen
     * çözünürlükte bir kez çizilir. Aynı karede okunduğu için tuval
     * silinmeden (preserveDrawingBuffer olmadan) JPEG alınabilir.
     */
    goruntu(w = 2400, h = 1350) {
      const secili = sonSecili;
      if (secili && sonCozum) guncelle(sonCozum, sonProje, null);
      const oran = renderer.getPixelRatio();
      renderer.setPixelRatio(1);
      renderer.setSize(w, h, false);
      kamera.aspect = w / h;
      kamera.updateProjectionMatrix();
      kontrol.update();
      renderer.render(sahne, kamera);
      const url = renderer.domElement.toDataURL('image/jpeg', 0.92);
      renderer.setPixelRatio(oran);
      boyut();
      if (secili && sonCozum) guncelle(sonCozum, sonProje, secili);
      return url;
    },
  };
}
