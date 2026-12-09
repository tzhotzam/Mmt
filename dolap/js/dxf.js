// Levha planından R12 DXF.
//
// Katman düzeni CAM'de işlem atamayı kolaylaştırmak için:
//   KESIM                 parça dış konturu (boydan boya kesim)
//   DELIK_D35_Z13         Ø35, 13 mm derin (menteşe çanağı) — her çap/derinlik ayrı
//   DELIK_D5_GECER        boydan geçen delik (kulp, konfirmat)
//   KENAR_DELIK           kenardan delinecek yer işareti (3 eksende delinmez)
//   ETIKET                parça numarası (bilgi; kesilmez)
//   LEVHA                 levha sınırı (bilgi; kesilmez)
// Delikler CIRCLE varlığıdır; çoğu CAM programı çemberi doğrudan "delme"ye
// çevirir.
//
// Kapak modeli (çerçeveli, klasik, çizgili) ön yüzdedir; ayrı "ön yüz"
// DXF'inde, levha boyuna ters çevrilmiş hâliyle (Y aynalı) verilir:
//   ON_CEP_Z4             shaker cebi (kapalı kontur, içi boşaltılır)
//   ON_V_Z3               V kanal (yol üzerinde)
//   ON_PROFIL_Z6          klasik profil bıçağı (yol üzerinde)
//   ON_KANAL_Z8           düz kanal (LED), genişliğiyle kapalı kontur
// Baca / kablo deliği ve tesisat oyuğu arka yüz DXF'inde KESIM içinde iç kontur.

import { levhaNoktasi } from './yerlesim.js';
import { kesimKonturu } from './kertme.js';

const RENK = { mentese: 4, minifix: 30, raf: 5, kavela: 3, kulp: 6, vida: 6, ray: 140 };

export function delikKatmani(d) {
  return d.derinlik === 'gecer' ? `DELIK_D${d.cap}_GECER` : `DELIK_D${d.cap}_Z${d.derinlik}`;
}

class Dxf {
  constructor() { this.k = []; this.katman = new Map(); this.varlik = []; }
  kat(ad, renk) { if (!this.katman.has(ad)) this.katman.set(ad, renk); return ad; }
  p(...a) { for (let i = 0; i < a.length; i += 2) this.varlik.push(String(a[i]), String(a[i + 1])); }
  cizgi(noktalar, kat, kapali) {
    this.p(0, 'POLYLINE', 8, kat, 66, 1, 70, kapali ? 1 : 0, 10, 0, 20, 0, 30, 0);
    for (const [x, y] of noktalar) this.p(0, 'VERTEX', 8, kat, 10, n(x), 20, n(y), 30, 0);
    this.p(0, 'SEQEND', 8, kat);
  }
  daire(x, y, r, kat) { this.p(0, 'CIRCLE', 8, kat, 10, n(x), 20, n(y), 30, 0, 40, n(r)); }
  yazi(s, x, y, h, kat, aci = 0) {
    this.p(0, 'TEXT', 8, kat, 10, n(x), 20, n(y), 30, 0, 40, n(h), 1, s);
    if (aci) this.p(50, n(aci));
    this.p(72, 1, 73, 2, 11, n(x), 21, n(y), 31, 0);
  }
  bitir() {
    const o = [];
    const q = (...a) => { for (let i = 0; i < a.length; i += 2) o.push(String(a[i]), String(a[i + 1])); };
    q(0, 'SECTION', 2, 'HEADER', 9, '$ACADVER', 1, 'AC1009', 9, '$INSUNITS', 70, 4, 9, '$MEASUREMENT', 70, 1, 0, 'ENDSEC');
    q(0, 'SECTION', 2, 'TABLES', 0, 'TABLE', 2, 'LAYER', 70, this.katman.size);
    for (const [ad, renk] of this.katman) q(0, 'LAYER', 2, ad, 70, 0, 62, renk, 6, 'CONTINUOUS');
    q(0, 'ENDTAB', 0, 'ENDSEC', 0, 'SECTION', 2, 'ENTITIES');
    o.push(...this.varlik);
    q(0, 'ENDSEC', 0, 'EOF');
    return o.join('\r\n') + '\r\n';
  }
}

function n(v) { return Number(v).toFixed(3); }

/** Levhada ön yüz işi olan parça var mı? */
export function onYuzVar(levha) {
  return levha.yerlesim.some((y) => y.parca.frezeler?.length);
}

/** Ön yüz katmanı adı. */
export function frezeKatmani(f) {
  if (f.tur === 'cep') return `ON_CEP_Z${f.derinlik}`;
  return `ON_${f.takim === 'profil' ? 'PROFIL' : f.takim === 'duz' ? 'KANAL' : 'V'}_Z${f.derinlik}`;
}

function levhaCiz(b, levha, ox, oy, opts) {
  if (opts.levhaSiniri !== false) {
    b.cizgi([[ox, oy], [ox + levha.w, oy], [ox + levha.w, oy + levha.h], [ox, oy + levha.h]], b.kat('LEVHA', 8), true);
  }
  if (opts.yuz === 'on') return onYuzCiz(b, levha, ox, oy, opts);
  for (const yer of levha.yerlesim) {
    const p = yer.parca;
    const x0 = ox + yer.x, y0 = oy + yer.y;
    const nk = (px, py) => { const [sx, sy] = levhaNoktasi(yer, p, px, py); return [ox + sx, oy + sy]; };
    b.cizgi(kesimKonturu(p).map(([px, py]) => nk(px, py)), b.kat('KESIM', 1), true);
    const nokta = (px, py) => {
      const [sx, sy] = levhaNoktasi(yer, p, px, py);
      return [ox + sx, oy + sy];
    };
    for (const d of p.delikler) {
      const [x, y] = nokta(d.x - p.dx, d.y - p.dy);
      b.daire(x, y, d.cap / 2, b.kat(delikKatmani(d), RENK[d.tur] || 7));
    }
    // Camlı kapak: pencere boydan kesilir (KESIM içinde iç kontur), arka
    // yüzde cam lambası cep olarak oyulur. Parça arka yüzü yukarı dizildiği
    // için ikisi de aynı kurulumda işlenir.
    const dikdortgen = (r) => [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]]
      .map(([px, py]) => nokta(px - p.dx, py - p.dy));
    if (p.lamba) b.cizgi(dikdortgen(p.lamba), b.kat(`CEP_Z${p.lamba.derinlik}`, 5), true);
    if (p.pencere) b.cizgi(dikdortgen(p.pencere), b.kat('KESIM', 1), true);
    // Yüzey işlemleri: boydan oyuk (iç kontur, KESIM katmanında).
    for (const o of p.oyuklar || []) {
      if (o.tip === 'daire') { const [x, y] = nokta(o.x - p.dx, o.y - p.dy); b.daire(x, y, o.r, b.kat('KESIM', 1)); }
      else b.cizgi(dikdortgen(o), b.kat('KESIM', 1), true);
    }
    for (const k of p.kenarDelik) {
      const L = 15;
      let a, c;
      if (k.kenar === 'x0') { a = [0, k.konum - p.dy]; c = [L, k.konum - p.dy]; }
      else if (k.kenar === 'x1') { a = [p.kesimBoy, k.konum - p.dy]; c = [p.kesimBoy - L, k.konum - p.dy]; }
      else if (k.kenar === 'y0') { a = [k.konum - p.dx, 0]; c = [k.konum - p.dx, L]; }
      else { a = [k.konum - p.dx, p.kesimEn]; c = [k.konum - p.dx, p.kesimEn - L]; }
      b.cizgi([nokta(...a), nokta(...c)], b.kat(opts.kenarDetay ? `KENAR_D${k.cap}_Z${k.derinlik}` : 'KENAR_DELIK', 6), false);
    }
    if (opts.etiket !== false) {
      const h = Math.max(8, Math.min(30, Math.min(yer.w, yer.h) / 6));
      b.yazi(`${p.no} ${ascii(p.ad)}`, x0 + yer.w / 2, y0 + yer.h / 2, h, b.kat('ETIKET', 2), yer.w < yer.h ? 90 : 0);
    }
  }
}

/** Ön yüz: levha boyuna ters çevrilmiş (y → levha.h − y); kesim konturu bilgi amaçlı. */
function onYuzCiz(b, levha, ox, oy, opts) {
  for (const yer of levha.yerlesim) {
    const p = yer.parca;
    const nk = (px, py) => { const [sx, sy] = levhaNoktasi(yer, p, px, py); return [ox + sx, oy + levha.h - sy]; };
    b.cizgi(kesimKonturu(p).map(([px, py]) => nk(px, py)), b.kat('PARCA_SINIRI', 8), true);
    for (const f of p.frezeler || []) {
      const kat = b.kat(frezeKatmani(f), f.tur === 'cep' ? 5 : f.takim === 'profil' ? 30 : f.takim === 'duz' ? 140 : 3);
      if (f.tur === 'cep') {
        b.cizgi([[f.x0, f.y0], [f.x1, f.y0], [f.x1, f.y1], [f.x0, f.y1]].map(([x, y]) => nk(x - p.dx, y - p.dy)), kat, true);
      } else if (f.takim === 'duz' && f.en) {
        // Düz kanal: genişliğiyle dikdörtgen (içi boşaltılır).
        const [a, c] = [f.noktalar[0], f.noktalar[f.noktalar.length - 1]];
        const yatay = Math.abs(c[1] - a[1]) < Math.abs(c[0] - a[0]);
        const e = f.en / 2;
        const k4 = yatay ? [[a[0], a[1] - e], [c[0], c[1] - e], [c[0], c[1] + e], [a[0], a[1] + e]]
          : [[a[0] - e, a[1]], [a[0] + e, a[1]], [c[0] + e, c[1]], [c[0] - e, c[1]]];
        b.cizgi(k4.map(([x, y]) => nk(x - p.dx, y - p.dy)), kat, true);
      } else {
        b.cizgi(f.noktalar.map(([x, y]) => nk(x - p.dx, y - p.dy)), kat, f.kapali);
      }
    }
    if (opts.etiket !== false && p.frezeler?.length) {
      const [x, y] = nk(p.kesimBoy / 2, p.kesimEn / 2);
      b.yazi(`${p.no} ON YUZ`, x, y, Math.max(8, Math.min(30, Math.min(yer.w, yer.h) / 8)), b.kat('ETIKET', 2), yer.w < yer.h ? 90 : 0);
    }
  }
}

/** Tek levha. */
export function levhaDxf(levha, opts = {}) {
  const b = new Dxf();
  if (opts.yuz !== 'on') b.kat('KESIM', 1);
  levhaCiz(b, levha, 0, 0, opts);
  return b.bitir();
}

/** Birden çok levha yan yana tek dosyada (aralarında 200 mm). */
export function levhalarDxf(levhalar, opts = {}) {
  const b = new Dxf();
  if (opts.yuz !== 'on') b.kat('KESIM', 1);
  let ox = 0;
  for (const lv of levhalar) {
    levhaCiz(b, lv, ox, 0, opts);
    ox += lv.w + 200;
  }
  return b.bitir();
}

// Eski CAM programları R12 TEXT içindeki Türkçe harfleri bozuk gösteriyor.
function ascii(s) {
  return String(s).replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => ({
    ç: 'c', Ç: 'C', ğ: 'g', Ğ: 'G', ı: 'i', İ: 'I', ö: 'o', Ö: 'O', ş: 's', Ş: 'S', ü: 'u', Ü: 'U',
  })[c]);
}

/**
 * Tek parçanın DXF'i (delik makinesi / parça bazlı CNC). Sıfır parçanın
 * sol-alt köşesi, delinen yüz yukarı. Kenar delikleri çap ve derinlikle
 * ayrı katmanda: KENAR_D8_Z34. yuz: 'on' ise ters yüz (ön yüz) işleri.
 */
export function parcaDxf(p, opts = {}) {
  const lv = { w: p.kesimBoy, h: p.kesimEn, yerlesim: [{ x: 0, y: 0, w: p.kesimBoy, h: p.kesimEn, dondu: false, parca: p }] };
  return levhaDxf(lv, { levhaSiniri: false, kenarDetay: true, ...opts });
}

/**
 * Üretime gönder: her levha parçası için ayrı DXF (+ ters yüz işi varsa
 * "_ON_YUZ.dxf") ve parça listesi (CSV). Zip'e konacak dosyalar.
 * @returns {Array<{ad:string, veri:string}>}
 */
export function parcaDosyalari(parcalar, proje) {
  const sade = (t) => ascii(String(t)).replace(/[^A-Za-z0-9._-]+/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');
  const dosyalar = [];
  const satir = [['No', 'Parça', 'Kesim boy', 'Kesim en', 'Kalınlık', 'Malzeme', 'Delinen yüz', 'Yüz delik', 'Kenar delik', 'Dosya', 'Ön yüz dosyası'].join(';')];
  const say = (v) => String(v).replace('.', ',');
  for (const p of parcalar) {
    if (!['govde', 'kapak', 'arkalik'].includes(p.malzeme)) continue;
    const ad = `${sade(p.no)}_${sade(p.ad)}`;
    dosyalar.push({ ad: `${ad}.dxf`, veri: parcaDxf(p) });
    let on = '';
    if (p.frezeler?.length) {
      on = `${ad}_ON_YUZ.dxf`;
      dosyalar.push({ ad: on, veri: parcaDxf(p, { yuz: 'on' }) });
    }
    satir.push([p.no, p.ad, say(p.kesimBoy), say(p.kesimEn), say(p.kalinlik), p.malzeme, p.yuz, p.delikler.length, p.kenarDelik.length, `${ad}.dxf`, on]
      .map((v) => (/[;"]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : v)).join(';'));
  }
  dosyalar.unshift({ ad: '00_PARCA_LISTESI.csv', veri: '\ufeff' + satir.join('\r\n') + '\r\n' });
  dosyalar.unshift({
    ad: '00_OKU.txt',
    veri: [
      `${proje?.ad || 'Proje'} - parca bazli DXF (delik makinesi / parca CNC)`,
      '',
      'Her parca ayri dosya. Sifir: parcanin sol-alt kosesi, birim mm.',
      'Parca DELINEN YUZ yukari bakacak sekilde cizilmistir (00_PARCA_LISTESI.csv: Delinen yuz).',
      'Katmanlar:',
      '  KESIM               parca konturu (ebatli parcada bilgi amacli) ve ic oyuklar',
      '  DELIK_D35_Z13       yuz deligi: cap 35, derinlik 13 (her cap/derinlik ayri)',
      '  DELIK_D5_GECER      boydan delik',
      '  KENAR_D8_Z34        kenar deligi: cap 8, derinlik 34 (cizgi kenardan iceri)',
      '  CEP_Z8              cep (cam lambasi)',
      '  ON_*                *_ON_YUZ.dxf: ters yuz isleri (kapak deseni, LED kanali)',
      '',
      'Delik makinenizin programi DXF katmanindan islem atayabiliyorsa dogrudan alin;',
      'olcu ve deliklerini ilk parcada deneyip kontrol edin.',
    ].join('\r\n'),
  });
  return dosyalar;
}
