// Modül → parça listesi. Her parça hem kesim (2B, delikli) hem 3B önizleme
// (kutu) bilgisini taşır.
//
// KOORDİNATLAR
//   Modül içi 3B: x sağa (genişlik), y yukarı (gövde altı = 0), z öne
//   (duvar = 0, gövde önü = d). Kapaklar z = d'nin önünde durur.
//
//   Parça çizimi 2B: x = "boy" (damar yönü), y = "en". Çizim, DELİNEN YÜZ
//   yukarı bakacak şekilde tezgâha konan parçanın tepeden görünüşüdür. Sol ve
//   sağ yan bu yüzden birbirinin aynası çıkar: aynı ölçü, farklı delik düzeni.
//
//   Kenar adları çizime göredir: x0 (x = 0 kenarı), x1 (x = boy), y0, y1.
//   Kenar bandı bu adlarla işaretlenir.
//
// Bu dosya tarayıcıya bağlı değildir; Node'dan doğrudan çağrılabilir.

import { HIRDAVAT, kapakTuru, dogrula, makineMi, evyeMi, dolguMu, bolumler } from './model.js';
import { yerlestir, mekanNotlari } from './mekan.js';
import { kertUygula } from './kertme.js';
import { kulpAyari } from './kulplar.js';
import { desenAyari, desenKoy } from './kapaklar.js';
import { islemleriUygula } from './islemler.js';
import { raySistemi, rayBoyu as sistemRayBoyu, kutuOlculeri, rayDelikleri } from './raylar.js';

const KUSAK = 100;                            // alt dolap üst kuşak eni

/**
 * Projeyi çözer: her modülün konumu, parçaları ve içindeki cihazlar.
 * @returns {{ moduller: Array, parcalar: Array, uyarilar: string[], notlar: string[] }}
 */
export function projeyiCoz(proje, hir = HIRDAVAT) {
  const konumlar = yerlestir(proje);
  const mn = mekanNotlari(proje, konumlar);
  const uyarilar = [...dogrula(proje), ...mn.uyarilar];
  const bosluklar = mn.bosluklar;
  const moduller = proje.moduller.map((m, i) => {
    const no = i + 1;
    const { parcalar, cihazlar } = modulParcalari(m, proje, hir, konumlar[i]);
    parcalar.forEach((p, k) => {
      p.no = `M${no}-${String(k + 1).padStart(2, '0')}`;
      p.modulNo = no;
      p.modulId = m.id;
      p.modulAd = m.ad;
      // Kapak rengi modülden gelebilir; renk değişince levha da değişir.
      if (p.malzeme === 'kapak') p.renk = m.kapakRenk || proje.malzeme.kapak.renk;
      else if (p.malzeme === 'govde') p.renk = proje.malzeme.govde.renk;
      else p.renk = '';
    });
    return { m, no, konum: konumlar[i], parcalar, cihazlar };
  });
  const parcalar = moduller.flatMap((x) => x.parcalar);
  for (const p of parcalar) kesimOlcusu(p, proje.bant);
  return { moduller, parcalar, uyarilar, notlar: mn.notlar, bosluklar, tasmalar: mn.tasmalar };
}

export { yerlestir };

/** Net ölçüden kesim ölçüsü: bantlı kenarlardan bant kalınlığı düşülür. */
export function kesimOlcusu(p, bant) {
  const bt = bant.kesimdenDus ? bant.kalinlik : 0;
  const b = p.bant;
  p.dx = b.x0 ? bt : 0;
  p.dy = b.y0 ? bt : 0;
  p.kesimBoy = yuvarla(p.boy - bt * ((b.x0 ? 1 : 0) + (b.x1 ? 1 : 0)));
  p.kesimEn = yuvarla(p.en - bt * ((b.y0 ? 1 : 0) + (b.y1 ? 1 : 0)));
  return p;
}

/** Kenar bandının uzunluğu (mm). Camlı kapakta pencerenin iç kenarı da bantlanır. */
export function bantUzunlugu(p) {
  const b = p.bant;
  let L = ((b.y0 ? 1 : 0) + (b.y1 ? 1 : 0)) * p.boy + ((b.x0 ? 1 : 0) + (b.x1 ? 1 : 0)) * p.en;
  if (p.pencere) L += 2 * (p.pencere.x1 - p.pencere.x0 + p.pencere.y1 - p.pencere.y0);
  return L;
}

/** Bağlantı noktaları: kısa parçada ortada bir, normalde iki, derinde üç. */
export function baglantiNoktalari(d) {
  if (d < 200) return [yuvarla(d / 2)];
  if (d <= 600) return [50, yuvarla(d - 50)];
  return [50, yuvarla(d / 2), yuvarla(d - 50)];
}

/** Kapak yüksekliğine göre menteşe sayısı. */
export function menteseSayisi(h) {
  if (h <= 900) return 2;
  if (h <= 1600) return 3;
  if (h <= 2000) return 4;
  return 5;
}

export function rayBoyu(icDerinlik, sistem = 'bilyali') {
  return sistemRayBoyu(icDerinlik, sistem);
}

// ----------------------------------------------------------------------------

/**
 * Bir modülün parçaları ve içindeki cihazlar (fırın, buzdolabı… yalnız 3B).
 * konum: yerlestir() çıktısı (kör köşe payı, kolon önü derinlik kısalması).
 */
function modulParcalari(m0, proje, hir, konum = {}) {
  let m = m0;
  if (konum.dAzalt) m = { ...m, d: m.d - konum.dAzalt };
  // Kör köşe dolabı tek bölümlü ve kapaklıdır.
  if (konum.kor > 0) m = { ...m, bolme: 0, kapak: m.kapak === 'cekmece' ? 'otomatik' : m.kapak };
  const cihazlar = [];
  const parcalar = [];
  const ekle = (p) => { parcalar.push(p); return p; };
  const sonuc = () => ({ parcalar, cihazlar });

  const t = proje.malzeme.govde.kalinlik;
  const ta = proje.malzeme.arkalik.kalinlik;
  const tk = proje.malzeme.kapak.kalinlik;
  const g = proje.kapakBosluk;
  const ku = kulpAyari(m0, proje);
  const da = desenAyari(m0, proje);
  /** Ön yüz deseni (kapak modeli); onden: (u, v) → çizim [x, y]. */
  const desen = (p, w, h, onden) => desenKoy(p, da, w, h, onden);
  const dikCevir = (u, v) => [v, u];

  /**
   * Ön yüze kulp: delikler (çizim koordinatında) ve 3B / çizim için ön
   * yüz koordinatındaki noktalar (sol-alttan, mm). cizimden: [x, y] → ön yüz.
   * Çubukta iki delik eksen boyunca; düğmede tek delik merkezde.
   */
  const kulpKoy = (p, merkez, eksen, cizimden, kenar, uzunluk) => {
    p.kulp = { model: ku.model, renk: ku.renk, aralik: ku.aralik, kenar, uzunluk };
    if (ku.model === 'cubuk' || ku.model === 'dugme') {
      const ofs = ku.model === 'cubuk' ? [-ku.aralik / 2, ku.aralik / 2] : [0];
      const nokta = ofs.map((o) => (eksen === 'x' ? [merkez[0] + o, merkez[1]] : [merkez[0], merkez[1] + o]));
      for (const [x, y] of nokta) p.delikler.push(delik(yuvarla(x), yuvarla(y), hir.kulp.cap, 'gecer', 'kulp'));
      p.kulp.noktalar = nokta.map(([x, y]) => cizimden(x, y));
    }
  };

  // Davlumbaz yeri: boşluk + üstte kısa dolap (üst sıranın üst kotuna hizalı).
  let yKaydir = 0;
  if (m.tip === 'ust' && m.ustTur === 'davlumbaz') {
    const kh = Math.max(0, Math.min(m.h, m.kisaH || 0));
    cihazlar.push({ tip: 'davlumbaz', x: 0, y: 0, w: m.w, h: m.h - kh, d: m.d });
    if (kh < 150) return sonuc();
    yKaydir = m.h - kh;
    m = { ...m, h: kh, rafSayisi: 0, bolme: 0, cam: 'yok' };
  }

  const W = m.w, H = m.h, D = m.d;
  const Dg = D - ta;              // gövde parçalarının derinliği (arkalık çakma)

  // ---- dolgu: duvara / yan dolaba vidalanan ön panel ----
  if (dolguMu(m)) {
    const y0 = m.tip === 'ust' ? g / 2 : 0;
    const y1 = m.tip === 'ust' ? H - g / 2 : H - g;
    ekle(parca('Dolgu paneli', 'dolgu', 'kapak', tk, yuvarla(y1 - y0), W,
      { x0: true, x1: true, y0: false, y1: false }, 'Fark etmez',
      { x: 0, y: y0, z: D, sx: W, sy: yuvarla(y1 - y0), sz: tk }));
    if (m.tip === 'alt') baza();
    return sonuc();
  }

  // ---- makine yerleri: gövde yok ----
  if (makineMi(m)) {
    if (m.altTur === 'bulasik') {
      // Ankastre: makinenin kapağına vidalanan panel; menteşe yok, kulp üstte yatay.
      const dw = yuvarla(W - g), dh = yuvarla(H - g);
      const p = ekle(parca('Bulaşık makinesi paneli', 'kapak', 'kapak', tk, dh, dw,
        { x0: true, x1: true, y0: true, y1: true }, 'Arka yüz',
        { x: g / 2, y: 0, z: D, sx: dw, sy: dh, sz: tk }));
      p.hareket = { tip: 'devril' };
      desen(p, dw, dh, dikCevir);
      // Panelin çizimi: x = yükseklik, y = soldan; kulp üstte yatay.
      if (ku.model === 'cubuk' || ku.model === 'dugme' || ku.model === 'profil') kulpKoy(p, [dh - 60, dw / 2], 'y', (x, y) => [y, x], 'ust', dw);
      baza();
    }
    return sonuc();
  }

  const boyTur = m.tip === 'boy' ? m.boyTur || 'normal' : null;
  const altFirin = m.tip === 'alt' && m.altTur === 'firin';

  // ---- yanlar ----
  const yanBant = (sol) => {
    const b = { x0: false, x1: false, y0: false, y1: false };
    if (sol) b.y1 = true; else b.y0 = true;     // ön kenar
    if (m.tip === 'ust') { b.x0 = true; b.x1 = true; }
    if (m.tip === 'boy') b.x1 = true;
    if (boyTur === 'buzdolabi') b.x0 = true;    // altı açık
    return b;
  };
  const solYan = ekle(parca('Sol yan', 'yan', 'govde', t, H, Dg, yanBant(true), 'İç yüz',
    { x: 0, y: 0, z: ta, sx: t, sy: H, sz: Dg }));
  const sagYan = ekle(parca('Sağ yan', 'yan', 'govde', t, H, Dg, yanBant(false), 'İç yüz',
    { x: W - t, y: 0, z: ta, sx: t, sy: H, sz: Dg }));
  solYan.sol = true;
  solYan.y0 = 0;
  sagYan.y0 = 0;

  /**
   * Dikey parçada (gövde yüksekliği h, arkadan uzaklık) → çizim noktası.
   * Sol yan iç yüzü +x'e, sağ yan ve ara dikmenin çizim yüzü −x'e bakar.
   */
  const dikNokta = (dk, h, arkadan) => ({ x: h - dk.y0, y: dk.sol ? arkadan : Dg - arkadan });

  // ---- yatay parçalar (yanların arasına oturan) ----
  const yataylar = [];
  const yatay = (ad, grup, y, zBas, derinlik, yuz, onBant) => {
    const b = { x0: false, x1: false, y0: false, y1: false };
    if (onBant) { if (yuz === 'alt') b.y1 = true; else b.y0 = true; }
    const p = ekle(parca(ad, grup, 'govde', t, W - 2 * t, derinlik, b,
      yuz === 'alt' ? 'Alt yüz' : 'Üst yüz',
      { x: t, y, z: ta + zBas, sx: W - 2 * t, sy: t, sz: derinlik }));
    baglan(p, y + t / 2, zBas, derinlik, yuz);
    yataylar.push({ p, y, zBas, derinlik, yuz });
    return p;
  };

  /** Yatay parçayı iki yana bağlayan delikler. */
  const baglan = (p, yc, zBas, derinlik, yuz) => {
    const L = p.boy;
    const tur = proje.baglanti;
    const mf = hir.minifix, kv = hir.kavela, vd = hir.vida;
    const pY = (arkadan) => (yuz === 'alt' ? arkadan : derinlik - arkadan);
    for (const q of baglantiNoktalari(derinlik)) {
      for (const yan of [solYan, sagYan]) {
        const kenar = yan.sol ? 'x0' : 'x1';
        const yn = dikNokta(yan, yc, zBas + q);
        if (tur === 'minifix' || tur === 'minifix+kavela') {
          yan.delikler.push(delik(yn.x, yn.y, mf.civataCap, mf.civataDerinlik, 'minifix'));
          p.delikler.push(delik(yan.sol ? mf.kamMesafe : L - mf.kamMesafe, pY(q), mf.kamCap, mf.kamDerinlik, 'minifix'));
          p.kenarDelik.push({ kenar, konum: pY(q), cap: mf.kenarCap, derinlik: mf.kenarDerinlik, tur: 'minifix' });
        }
        if (tur === 'kavela') {
          yan.delikler.push(delik(yn.x, yn.y, kv.cap, kv.yuzDerinlik, 'kavela'));
          p.kenarDelik.push({ kenar, konum: pY(q), cap: kv.cap, derinlik: kv.kenarDerinlik, tur: 'kavela' });
        }
        if (tur === 'minifix+kavela' && derinlik >= 200) {
          // Kavela minifixin 32 mm içine, parçanın ortasına doğru.
          const yon = q < derinlik / 2 ? 1 : -1;
          const qk = q + yon * kv.kaydir;
          const yk = dikNokta(yan, yc, zBas + qk);
          yan.delikler.push(delik(yk.x, yk.y, kv.cap, kv.yuzDerinlik, 'kavela'));
          p.kenarDelik.push({ kenar, konum: pY(qk), cap: kv.cap, derinlik: kv.kenarDerinlik, tur: 'kavela' });
        }
        if (tur === 'vida') {
          yan.delikler.push(delik(yn.x, yn.y, vd.cap, 'gecer', 'vida'));
          p.kenarDelik.push({ kenar, konum: pY(q), cap: vd.kenarCap, derinlik: vd.kenarDerinlik, tur: 'vida' });
        }
      }
    }
  };

  /** Ayarlı raflar: [alt, ust) aralığına, bir bölümün iki duvarı arasına. */
  const raflar = (n, alt, ust, bol, adOn = 'Raf') => {
    if (n <= 0) return;
    const rp = hir.rafPimi;
    const bos = ust - alt - n * t;
    const ara = bos / (n + 1);
    const rw = bol.xb - bol.xa - 2;
    for (let i = 0; i < n; i++) {
      const yb = yuvarla(alt + ara * (i + 1) + t * i);
      ekle(parca(n > 1 ? `${adOn} ${i + 1}` : adOn, 'raf', 'govde', t, rw, Dg - 20,
        { x0: false, x1: false, y0: false, y1: true }, 'Fark etmez',
        { x: bol.xa + 1, y: yb, z: ta, sx: rw, sy: t, sz: Dg - 20 }));
      // Rafın altında pim, bir üstü ve bir altı ayar için. Ara dikmede boydan geçer
      // (iki yandaki bölüme de hizmet eder).
      for (const k of [-1, 0, 1]) {
        const hy = yb - rp.alt + k * rp.adim;
        if (hy < alt + 25 || hy > ust - 25) continue;
        for (const dk of [bol.sol, bol.sag]) {
          for (const arkadan of [rp.arka, Dg - rp.on]) {
            const n2 = dikNokta(dk, hy, arkadan);
            const d = delik(n2.x, n2.y, rp.cap, dk.dikme ? 'gecer' : rp.derinlik, 'raf');
            if (!dk.delikler.some((x) => x.x === d.x && x.y === d.y && x.cap === d.cap)) dk.delikler.push(d);
          }
        }
      }
    }
  };

  /** Menteşeli kapak; menteşe tabanı deliklerini ilgili dikey parçaya ekler. */
  const kapak = (ad, x0, x1, y0, y1, mentese, kulpYeri, cam, tasiyici) => {
    const dw = yuvarla(x1 - x0), dh = yuvarla(y1 - y0);
    const p = ekle(parca(ad, 'kapak', 'kapak', tk, dh, dw,
      { x0: true, x1: true, y0: true, y1: true }, 'Arka yüz',
      { x: x0, y: y0, z: D, sx: dw, sy: dh, sz: tk }));
    p.hareket = { tip: 'kapak', mentese };
    if (!cam || cam === 'yok') desen(p, dw, dh, dikCevir);
    if (cam === 'aluminyum') {
      // Hazır alınır: levhaya girmez, bantlanmaz.
      p.malzeme = 'aluminyum';
      p.ad = `${ad} (alüminyum cam)`;
      p.bant = { x0: false, x1: false, y0: false, y1: false };
      p.cam = { tur: 'aluminyum' };
    } else if (cam === 'cerceve') {
      const c = proje.cam.cerceve, L = proje.cam.lamba, b = proje.cam.bosluk;
      if (dh - 2 * c >= 60 && dw - 2 * c >= 60) {
        // Çizimde x = kapak yüksekliği, y = genişlik (arka yüzden).
        p.pencere = { x0: c, y0: c, x1: yuvarla(dh - c), y1: yuvarla(dw - c) };
        p.lamba = { x0: c - L, y0: c - L, x1: yuvarla(dh - c + L), y1: yuvarla(dw - c + L), derinlik: proje.cam.lambaDerinlik };
        p.cam = { tur: 'cerceve' };
        const cb = yuvarla(dh - 2 * c + 2 * L - 2 * b), ce = yuvarla(dw - 2 * c + 2 * L - 2 * b);
        const camP = ekle(parca(`Cam · ${ad}`, 'cam', 'cam', proje.cam.kalinlik, cb, ce,
          { x0: false, x1: false, y0: false, y1: false }, '—',
          { x: x0 + c - L + b, y: y0 + c - L + b, z: D, sx: ce, sy: cb, sz: proje.cam.kalinlik }));
        camP.camTuru = proje.cam.tur;
      }
    }
    const mh = hir.mentese;
    const n = menteseSayisi(dh);
    const dk = tasiyici || (mentese === 'sol' ? solYan : sagYan);
    for (let i = 0; i < n; i++) {
      const hx = yuvarla(mh.ucBosluk + (dh - 2 * mh.ucBosluk) * (i / (n - 1)));
      p.delikler.push(delik(hx, mentese === 'sol' ? mh.kapMerkez : dw - mh.kapMerkez, mh.kapCap, mh.kapDerinlik, 'mentese'));
      for (const k of [-1, 1]) {
        const yn = dikNokta(dk, y0 + hx + (k * mh.tabanAralik) / 2, Dg - mh.tabanOn);
        dk.delikler.push(delik(yn.x, yn.y, mh.tabanCap, mh.tabanDerinlik, 'mentese'));
      }
    }
    // Kulp: menteşenin karşı kenarında, dikey (çizimde x = yükseklik, y = soldan).
    if (ku.model !== 'yok' && ku.model !== 'gola') {
      const kh = hir.kulp;
      const K = ku.model === 'cubuk' ? ku.aralik : 0;
      let c = kulpYeri === 'ust' ? dh - kh.uc - K / 2 : kh.uc + K / 2;
      if (dh < K + 2 * kh.uc) c = dh / 2;
      const ky = mentese === 'sol' ? dw - kh.kenar : kh.kenar;
      kulpKoy(p, [c, ky], 'x', (x, y) => [y, x], kulpYeri === 'ust' ? 'ust' : 'alt', dw);
    }
    return p;
  };

  /** Sabit (menteşesiz) ön panel: kör köşe, fırın altı. */
  const sabitPanel = (ad, x0, x1, y0, y1) => {
    const p = ekle(parca(ad, 'kapak', 'kapak', tk, yuvarla(y1 - y0), yuvarla(x1 - x0),
      { x0: true, x1: true, y0: true, y1: true }, 'Fark etmez',
      { x: x0, y: y0, z: D, sx: yuvarla(x1 - x0), sy: yuvarla(y1 - y0), sz: tk }));
    desen(p, yuvarla(x1 - x0), yuvarla(y1 - y0), dikCevir);
    return p;
  };

  // ---- bölümler (ara dikmeler) ----
  const icerik = bolumler(m);
  const nb = icerik.length;
  const bolum = (() => {
    const cw = (W - 2 * t - (nb - 1) * t) / nb;
    const dikmeler = [];
    return { cw, dikmeler };
  })();

  /** Bölümlere kapak: tek bölümde tek/çift, bölmelide her bölüme bir kapak. */
  const kapaklar = (y0, y1, ad, kulpYeri, camli = true, bolList = null) => {
    const tur = kapakTuru(m);
    if (tur === 'yok') return;
    const cam = camli && m.cam && m.cam !== 'yok' ? m.cam : null;
    if (konum.kor > 0) {
      // Kör köşe: köşe tarafı sabit panel, kapak açık kısımda, menteşe dış yanda.
      const kor = Math.min(konum.kor, W - 150);
      sabitPanel('Kör panel', 0, kor - g / 2, y0, y1);
      kapak(ad, kor + g / 2, W - g / 2, y0, y1, 'sag', kulpYeri, cam);
      return;
    }
    const bl = bolList || tumBolumler;
    if (bl.length === 1 && bl[0].tek) {
      if (tur === 'cift') {
        kapak(`${ad} sol`, g / 2, W / 2 - g / 2, y0, y1, 'sol', kulpYeri, cam);
        kapak(`${ad} sağ`, W / 2 + g / 2, W - g / 2, y0, y1, 'sag', kulpYeri, cam);
      } else {
        kapak(ad, g / 2, W - g / 2, y0, y1, m.mentese === 'sag' ? 'sag' : 'sol', kulpYeri, cam);
      }
      return;
    }
    bl.forEach((b) => {
      const ms = b.i === 0 ? 'sol' : 'sag';
      kapak(`${ad} ${b.i + 1}`, b.onX0, b.onX1, y0, y1, ms, kulpYeri, cam, ms === 'sol' ? b.sol : b.sag);
    });
  };

  // Bölümlerin x aralıkları ve duvarları (dikmeler aşağıda oluşturulur).
  const tumBolumler = [];
  const dikmeOlustur = (yAlt, yUst) => {
    let x = t;
    let sol = solYan;
    for (let i = 0; i < nb; i++) {
      const xa = x, xb = x + bolum.cw;
      let sag = sagYan;
      if (i < nb - 1) {
        const dh = yUst - yAlt;
        sag = ekle(parca(`Ara dikme ${i + 1}`, 'dikme', 'govde', t, yuvarla(dh), Dg,
          { x0: false, x1: false, y0: true, y1: false }, 'Sol yüz',
          { x: xb, y: yAlt, z: ta, sx: t, sy: dh, sz: Dg }));
        sag.dikme = true;
        sag.sol = false;
        sag.y0 = yAlt;
        sag.xOrta = xb + t / 2;
        bolum.dikmeler.push(sag);
      }
      const onX0 = i === 0 ? g / 2 : xa - t / 2 + g / 2;
      const onX1 = i === nb - 1 ? W - g / 2 : xb + t / 2 - g / 2;
      tumBolumler.push({ i, xa, xb, sol, sag, onX0, onX1, icerik: icerik[i], tek: nb === 1 });
      sol = sag;
      x = xb + t;
    }
    // Dikmeyi alt ve üst yatay parçaya konfirmatla bağla: yatayda boydan Ø7,
    // dikmenin ucunda Ø5 kenar deliği. (Minifix kamı iki yüzden de gerekirdi.)
    const vd = hir.vida;
    for (const dk of bolum.dikmeler) {
      for (const yt of yataylar) {
        const altta = Math.abs(yt.y + t - yAlt) < 0.5;
        const ustte = Math.abs(yt.y - yUst) < 0.5;
        if (!altta && !ustte) continue;
        for (const q of baglantiNoktalari(yt.derinlik)) {
          const px = dk.xOrta - t;
          const py = yt.yuz === 'alt' ? q : yt.derinlik - q;
          yt.p.delikler.push(delik(px, py, vd.cap, 'gecer', 'vida'));
          dk.kenarDelik.push({ kenar: altta ? 'x0' : 'x1', konum: yuvarla(Dg - (yt.zBas + q)), cap: vd.kenarCap, derinlik: vd.kenarDerinlik, tur: 'vida' });
        }
      }
    }
  };

  // ---- tipe göre gövde ----
  let arkaliklar = [[0, H]];
  if (m.tip === 'alt') {
    yatay('Alt tabla', 'tabla', 0, 0, Dg, 'alt', true);
    if (m.ustTabla) {
      // Üstü görünen dolap (TV ünitesi, ayakkabılık): kuşak yerine tam tabla.
      yatay('Üst tabla', 'tabla', H - t, 0, Dg, 'ust', true);
    } else {
      yatay('Ön kuşak', 'kusak', H - t, Dg - KUSAK, KUSAK, 'ust', true);
      yatay('Arka kuşak', 'kusak', H - t, 0, KUSAK, 'ust', false);
    }
    if (altFirin) {
      // Ankastre fırın: tezgâh altında 600 mm niş, altında sabit panel.
      const rafY = H - t - 600 - t;
      yatay('Fırın rafı', 'tabla', rafY, 0, Dg, 'ust', true);
      sabitPanel('Fırın altı panel', g / 2, W - g / 2, 0, rafY + t - g / 2);
      cihazlar.push({ tip: 'firin', x: t, y: rafY + t, w: W - 2 * t, h: 595, d: Dg });
      cihazlar.push({ tip: 'ocak', x: 0, y: H, w: W, h: 0, d: D });
      arkaliklar = [];      // fırın havalandırması
    } else {
      dikmeOlustur(t, H - t);
      const kapakli = tumBolumler.filter((b) => b.icerik === 'raf');
      for (const b of tumBolumler) {
        if (b.icerik === 'cekmece') cekmeceler(b);
        else if (!evyeMi(m)) raflar(m.rafSayisi, t, H - t, b);
      }
      if (konum.kor > 0) kapaklar(0, H - g, 'Kapak', 'ust');
      else if (kapakli.length) kapaklar(0, H - g, 'Kapak', 'ust', true, kapakli);
      if (evyeMi(m)) arkaliklar = [];
    }
  } else if (m.tip === 'ust') {
    yatay('Alt tabla', 'tabla', 0, 0, Dg, 'ust', true);
    yatay('Üst tabla', 'tabla', H - t, 0, Dg, 'ust', false);
    dikmeOlustur(t, H - t);
    for (const b of tumBolumler) raflar(m.rafSayisi, t, H - t, b);
    kapaklar(g / 2, H - g / 2, 'Kapak', 'alt');
  } else if (boyTur === 'firin') {
    // Fırın kolonu: alt dolap | fırın nişi | mikrodalga nişi | üst dolap.
    const fA = Math.round(m.firinAlt);
    const y1 = fA - t;                       // fırın rafı
    const y2 = fA + 590;                     // fırın üstü
    const y3 = m.mikrodalga ? y2 + t + 380 : null;
    const yTop = y3 ?? y2;
    yatay('Alt tabla', 'tabla', 0, 0, Dg, 'alt', true);
    yatay('Üst tabla', 'tabla', H - t, 0, Dg, 'ust', false);
    yatay('Fırın rafı', 'tabla', y1, 0, Dg, 'ust', true);
    yatay('Fırın üstü raf', 'tabla', y2, 0, Dg, 'ust', true);
    if (y3) yatay('Mikrodalga üstü raf', 'tabla', y3, 0, Dg, 'ust', true);
    const tek = { i: 0, xa: t, xb: W - t, sol: solYan, sag: sagYan, tek: true };
    raflar(m.rafSayisi, t, y1, tek, 'Alt raf');
    raflar(m.ustRafSayisi ?? 0, yTop + t, H - t, tek, 'Üst raf');
    kapaklar(0, y1 + t / 2 - g / 2, 'Alt kapak', 'ust', false, [tek]);
    kapaklar(yTop + t / 2 + g / 2, H - g / 2, 'Üst kapak', 'alt', true, [tek]);
    cihazlar.push({ tip: 'firin', x: t, y: fA, w: W - 2 * t, h: 590, d: Dg });
    if (y3) cihazlar.push({ tip: 'mikrodalga', x: t, y: y2 + t, w: W - 2 * t, h: 380, d: Dg });
    arkaliklar = [[0, fA], [yTop, H]];
  } else if (boyTur === 'buzdolabi') {
    // Buzdolabı yeri: iki boy yan, altta arka kuşak, üstte köprü dolap.
    const kh = Math.round(m.kopruH);
    yatay('Alt arka kuşak', 'kusak', 0, 0, KUSAK, 'ust', false);
    yatay('Köprü alt tabla', 'tabla', H - kh, 0, Dg, 'ust', true);
    yatay('Üst tabla', 'tabla', H - t, 0, Dg, 'ust', false);
    kapaklar(H - kh, H - g / 2, 'Köprü kapak', 'alt', true,
      [{ i: 0, xa: t, xb: W - t, sol: solYan, sag: sagYan, tek: true }]);
    cihazlar.push({ tip: 'buzdolabi', x: t + 10, y: -proje.ayakYukseklik, w: W - 2 * t - 20, h: H - kh + proje.ayakYukseklik - 10, d: Math.min(D, 650) });
    arkaliklar = [[H - kh, H]];
  } else {
    const sY = Math.round(m.sabitRaf);
    yatay('Alt tabla', 'tabla', 0, 0, Dg, 'alt', true);
    yatay('Üst tabla', 'tabla', H - t, 0, Dg, 'ust', false);
    yatay('Sabit raf', 'tabla', sY, 0, Dg, 'ust', true);
    const tek = { i: 0, xa: t, xb: W - t, sol: solYan, sag: sagYan, tek: true };
    raflar(m.rafSayisi, t, sY, tek, 'Alt raf');
    raflar(m.ustRafSayisi ?? 0, sY + t, H - t, tek, 'Üst raf');
    const bol = sY + t / 2;
    kapaklar(0, bol - g / 2, 'Alt kapak', 'ust', false, [tek]);
    kapaklar(bol + g / 2, H - g / 2, 'Üst kapak', 'alt', true, [tek]);
    // Gardırop / vestiyer: sabit rafın 60 mm altında askı borusu.
    if (m.aski) cihazlar.push({ tip: 'aski', x: t + 2, y: sY - 60, w: W - 2 * t - 4, h: 25, z: ta + Dg / 2, d: Dg });
  }

  // ---- arkalık (evye ve fırın altında yok; fırın kolonunda niş açık) ----
  arkaliklar.forEach(([a, b], i) => {
    ekle(parca(arkaliklar.length > 1 ? `Arkalık ${i + 1}` : 'Arkalık', 'arkalik', 'arkalik', ta, W, yuvarla(b - a),
      { x0: false, x1: false, y0: false, y1: false }, '—',
      { x: 0, y: a, z: 0, sx: W, sy: yuvarla(b - a), sz: ta }));
  });

  if (m.tip !== 'ust' && boyTur !== 'buzdolabi' && !(m.asmaKot > 0)) baza();
  if (ku.model === 'gola' && m.tip === 'alt' && parcalar.some((q) => q.grup === 'kapak' || q.grup === 'cekmeceOn')) {
    cihazlar.push({ tip: 'gola', x: 0, y: H - 30, w: W, h: 30, d: D, renk: ku.renk });
  }

  // Taç (üst ve boy dolabın üstünde) ve ışık bandı (üst dolabın altında):
  // kapak malzemesinden, kapakla aynı yüzde.
  if (proje.tac?.var && (m.tip === 'ust' || m.tip === 'boy') && proje.tac.h > 0) {
    ekle(parca('Taç', 'tac', 'kapak', tk, W, proje.tac.h, { x0: false, x1: false, y0: true, y1: true }, 'Fark etmez',
      { x: 0, y: H, z: D, sx: W, sy: proje.tac.h, sz: tk }));
  }
  if (proje.isikBandi?.var && m.tip === 'ust' && proje.isikBandi.h > 0) {
    ekle(parca('Işık bandı', 'tac', 'kapak', tk, W, proje.isikBandi.h, { x0: false, x1: false, y0: true, y1: true }, 'Fark etmez',
      { x: 0, y: -proje.isikBandi.h, z: D, sx: W, sy: proje.isikBandi.h, sz: tk }));
  }
  islemleriUygula(parcalar, m, proje, konum, yKaydir);
  if (yKaydir) for (const p of parcalar) p.kutu.y += yKaydir;
  // Kolon kertmesi: kolonun içine giren parçalar oyulur, kısalır ya da bölünür.
  if (konum.kertikler?.length) {
    const kertilmis = kertUygula(parcalar, konum.kertikler);
    parcalar.length = 0;
    parcalar.push(...kertilmis);
  }
  return sonuc();

  // --------------------------------------------------------------------------
  function baza() {
    if (!proje.baza || proje.ayakYukseklik <= 30) return;
    const bh = proje.ayakYukseklik;
    ekle(parca('Baza', 'baza', 'kapak', tk, W, bh,
      { x0: false, x1: false, y0: false, y1: false }, 'Fark etmez',
      { x: 0, y: -bh, z: D - 50 - tk, sx: W, sy: bh, sz: tk }));
  }

  function cekmeceler(b) {
    const n = Math.max(1, Math.min(6, Math.round(m.cekmeceSayisi || 1)));
    const fh = (H - n * g) / n;
    const rs = raySistemi(m0, proje);
    const L = rayBoyu(Dg, rs.kod);
    const LW = b.xb - b.xa;
    const bh = yuvarla(Math.max(60, Math.min(300, fh - 50)));
    const ek = nb > 1 ? ` (${b.i + 1}. bölüm)` : '';
    const ust = () => ({ x0: false, x1: false, y0: false, y1: true });
    const bantsiz = () => ({ x0: false, x1: false, y0: false, y1: false });
    for (let i = 0; i < n; i++) {
      const y0 = i * (fh + g);
      const fw = yuvarla(b.onX1 - b.onX0);
      const on = ekle(parca(`Çekmece ön ${i + 1}${ek}`, 'cekmeceOn', 'kapak', tk, fw, yuvarla(fh),
        { x0: true, x1: true, y0: true, y1: true }, 'Arka yüz',
        { x: b.onX0, y: y0, z: D, sx: fw, sy: yuvarla(fh), sz: tk }));
      const hareket = { tip: 'cekmece', no: `${b.i}-${i}`, mesafe: L * 0.75 };
      on.hareket = hareket;
      desen(on, fw, yuvarla(fh), (u, v) => [u, v]);
      // Çekmece önü çizimi: x = soldan, y = alttan; kulp ortada yatay.
      if (ku.model !== 'yok' && ku.model !== 'gola' && !(ku.model === 'cubuk' && fw < ku.aralik + 40)) {
        kulpKoy(on, [fw / 2, fh / 2], 'x', (x, y) => [x, y], 'ust', fw);
      }
      if (!L) continue;
      const kt = kutuOlculeri(rs, LW, L, rs.aile === 'metal' ? fh : bh, { t, ta });
      if (rs.aile === 'metal' ? kt.taban.en < 60 : kt.dis < 2 * t + 60) continue;
      const by = Math.max(t + 15, y0 + (fh - kt.yanH) / 2);
      const z0 = D - kt.boy;
      const ad = (s) => `Çekmece ${i + 1}${ek} ${s}`;
      let taban;
      if (rs.aile === 'metal') {
        // Metal yanlar hırdavattır (kesilmez, 3B'de görünür); levhadan taban + arka.
        for (const [yon, x] of [['sol', b.xa + 5], ['sağ', b.xb - 5 - 16]]) {
          ekle(parca(ad(`metal yan ${yon}`), 'cekmeceMetal', 'metal', 16, kt.boy, kt.yanH, bantsiz(), '—',
            { x, y: by, z: z0, sx: 16, sy: kt.yanH, sz: kt.boy })).hareket = hareket;
        }
        const tb = kt.taban, ar = kt.arka;
        const tz = D - 2 - tb.boy;
        taban = ekle(parca(ad('taban'), 'cekmeceTaban', 'govde', tb.kalinlik, tb.en, tb.boy, bantsiz(), '—',
          { x: b.xa + (LW - tb.en) / 2, y: by, z: tz, sx: tb.en, sy: tb.kalinlik, sz: tb.boy }));
        ekle(parca(ad('arka'), 'cekmeceAyna', 'govde', ar.kalinlik, ar.en, ar.h, ust(), 'Fark etmez',
          { x: b.xa + (LW - ar.en) / 2, y: by + tb.kalinlik, z: tz, sx: ar.en, sy: ar.h, sz: ar.kalinlik })).hareket = hareket;
      } else {
        const kx = b.xa + (LW - kt.dis) / 2;
        for (const [yon, x] of [['sol', kx], ['sağ', kx + kt.dis - t]]) {
          ekle(parca(ad(`yan ${yon}`), 'cekmeceYan', 'govde', t, kt.yan.boy, kt.yan.h, ust(), 'Fark etmez',
            { x, y: by, z: z0, sx: t, sy: kt.yan.h, sz: kt.yan.boy })).hareket = hareket;
        }
        const tb = kt.taban;
        const aynaY = tb.yukari > 0 ? by + tb.yukari + tb.kalinlik : by;
        for (const [yon, z] of [['ön', D - t], ['arka', z0]]) {
          ekle(parca(ad(`${yon} ayna`), 'cekmeceAyna', 'govde', t, kt.ayna.en, kt.ayna.h, ust(), 'Fark etmez',
            { x: kx + t, y: aynaY, z, sx: kt.ayna.en, sy: kt.ayna.h, sz: t })).hareket = hareket;
        }
        taban = tb.yukari > 0
          ? ekle(parca(ad('taban'), 'cekmeceTaban', 'govde', tb.kalinlik, tb.en, tb.boy, bantsiz(), 'Fark etmez',
            { x: kx + t, y: by + tb.yukari, z: z0 + t, sx: tb.en, sy: tb.kalinlik, sz: tb.boy }))
          : ekle(parca(ad('taban'), 'cekmeceTaban', 'arkalik', ta, tb.en, tb.boy, bantsiz(), '—',
            { x: kx, y: by - ta, z: z0, sx: tb.en, sy: ta, sz: tb.boy }));
      }
      taban.hareket = hareket;
      taban.ray = { sistem: rs.kod, L, harf: kt.harf || '' };
      // Ray vida delikleri: bölümün iki duvarında, önden 37 mm ve arkada.
      if (proje.ray?.delik !== false) {
        const hy = rs.delikY === 'orta' ? by + kt.yanH / 2 : by + rs.delikY;
        for (const dk of [b.sol, b.sag]) {
          for (const onden of rayDelikleri(L)) {
            const n2 = dikNokta(dk, hy, Dg - onden);
            const d = delik(n2.x, n2.y, 5, dk.dikme ? 'gecer' : 10, 'ray');
            if (!dk.delikler.some((x) => x.x === d.x && x.y === d.y && x.cap === d.cap)) dk.delikler.push(d);
          }
        }
      }
    }
  }
}

function parca(ad, grup, malzeme, kalinlik, boy, en, bant, yuz, kutu) {
  return {
    ad, grup, malzeme, kalinlik,
    boy: yuvarla(boy), en: yuvarla(en),
    bant, yuz, kutu,
    delikler: [],
    kenarDelik: [],
  };
}

function delik(x, y, cap, derinlik, tur) {
  return { x: yuvarla(x), y: yuvarla(y), cap, derinlik, tur };
}

function yuvarla(v) {
  return Math.round(v * 10) / 10;
}
