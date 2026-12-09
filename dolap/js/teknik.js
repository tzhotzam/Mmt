// Teknik çizim: duvar duvar ölçülü önden görünüş (SVG) ve parça etiketleri.
// Çizim beyaz kâğıt üstüne siyah çizgidir: ekranda da yazıcıda da aynı görünür.
// Bu dosya tarayıcıya bağlı değildir; SVG ve HTML metin döner.

import { siralar, tezgahVar } from './mekan.js';
import { makineMi } from './model.js';
import { renkAdi } from './renkler.js';
import { MALZEME_ADI, hirdavatListesi, bantSvg, bantYazi, bantMetraji } from './kesim.js';
import { RAY_SISTEMLERI } from './raylar.js';
import { qrSvg } from './qr.js';
import { kesimKonturu } from './kertme.js';

const LEVHALIK = new Set(['govde', 'kapak', 'arkalik']);

/**
 * Bir duvarın önden görünüşü. B duvarı ona bakan kişinin gördüğü gibi
 * çizilir: köşe sağdadır.
 * @returns {string} SVG (birim mm)
 */
export function cepheSvg(cozum, proje, duvar = 'A') {
  const mk = proje.mekan;
  const L = duvar === 'B' ? mk.duvarB : mk.duvarA;
  const T = mk.tavan;
  const a = proje.ayakYukseklik;
  const PAD = 520;               // ölçü zincirleri için kenar boşluğu
  const W = L + 2 * PAD, Hs = T + 2 * PAD;
  const X = (x) => PAD + x;
  const Y = (y) => PAD + T - y;
  const sol = (k, m) => (duvar === 'B' ? L - k.s - m.w : k.s);
  const o = [];
  const yaz = (s) => o.push(s);

  yaz(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${Hs}" font-family="Helvetica, Arial, sans-serif">`);
  yaz(`<defs><pattern id="tarama" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <line x1="0" y1="0" x2="0" y2="40" stroke="#777" stroke-width="3"/></pattern></defs>`);
  yaz(`<rect x="0" y="0" width="${W}" height="${Hs}" fill="#fff"/>`);
  // Duvar ve döşeme
  yaz(`<rect x="${X(0)}" y="${Y(T)}" width="${L}" height="${T}" fill="#f6f5f2" stroke="#999" stroke-width="3"/>`);
  yaz(`<line x1="${X(-200)}" y1="${Y(0)}" x2="${X(L + 200)}" y2="${Y(0)}" stroke="#000" stroke-width="6"/>`);

  // Engeller
  const engeller = (mk.engeller || []).filter((e) => (mk.tip === 'L' ? e.duvar : 'A') === duvar);
  for (const e of engeller) {
    const x = duvar === 'B' ? L - e.x - e.w : e.x;
    const h = Math.min(e.h, T - e.y);
    if (e.tip === 'kolon') {
      yaz(`<rect x="${X(x)}" y="${Y(e.y + h)}" width="${e.w}" height="${h}" fill="url(#tarama)" stroke="#333" stroke-width="4"/>`);
      yaz(etiket(X(x + e.w / 2), Y(e.y + h) + 70, `KOLON ${e.w}×${e.d}${e.onune ? ' (önünde dolap)' : ''}`, 46, '#333'));
    } else if (e.tip === 'pencere') {
      yaz(`<rect x="${X(x)}" y="${Y(e.y + h)}" width="${e.w}" height="${h}" fill="#eaf4f8" stroke="#333" stroke-width="4"/>`);
      yaz(`<line x1="${X(x + e.w / 2)}" y1="${Y(e.y + h)}" x2="${X(x + e.w / 2)}" y2="${Y(e.y)}" stroke="#333" stroke-width="3"/>`);
      yaz(etiket(X(x + e.w / 2), Y(e.y + h) + 60, `PENCERE ${e.w}×${h} · denizlik ${e.y}`, 43, '#333'));
    } else if (e.tip === 'kapi') {
      yaz(`<rect x="${X(x)}" y="${Y(e.y + h)}" width="${e.w}" height="${h}" fill="#f1ebe3" stroke="#333" stroke-width="4"/>`);
      yaz(etiket(X(x + e.w / 2), Y(e.y + h / 2), `KAPI ${e.w}×${h}`, 49, '#333'));
    } else {
      yaz(`<circle cx="${X(x + e.w / 2)}" cy="${Y(e.y + e.h / 2)}" r="${Math.max(25, Math.min(e.w, e.h) / 2)}" fill="none" stroke="#c0392b" stroke-width="4"/>`);
      yaz(etiket(X(x + e.w / 2), Y(e.y + e.h) - 20, `tesisat (y ${e.y})`, 38, '#c0392b'));
    }
  }

  // Modüller
  const modul = cozum.moduller.filter(({ konum }) => konum.duvar === duvar);
  for (const { m, no, konum, parcalar, cihazlar } of modul) {
    const x0 = sol(konum, m);
    const y0 = konum.y;
    if (makineMi(m) && m.altTur !== 'bulasik') {
      yaz(`<rect x="${X(x0 + 4)}" y="${Y(m.h + a - 5)}" width="${m.w - 8}" height="${m.h + a - 5}" fill="none" stroke="#555" stroke-width="3" stroke-dasharray="20 12"/>`);
      yaz(etiket(X(x0 + m.w / 2), Y((m.h + a) / 2), m.altTur === 'camasir' ? 'ÇAMAŞIR M.' : 'BULAŞIK M.', 46, '#555'));
    } else if (!(m.tip === 'ust' && m.ustTur === 'davlumbaz' && !(m.kisaH >= 150))) {
      // Gövde dış çizgisi (davlumbaz kısa dolabında yalnız dolap kısmı)
      const gy = m.tip === 'ust' && m.ustTur === 'davlumbaz' ? y0 + m.h - m.kisaH : y0;
      const gh = m.tip === 'ust' && m.ustTur === 'davlumbaz' ? m.kisaH : m.h;
      yaz(`<rect x="${X(x0)}" y="${Y(gy + gh)}" width="${m.w}" height="${gh}" fill="#fff" stroke="#000" stroke-width="4"/>`);
    }
    for (const c of cihazlar || []) {
      const cx = x0 + c.x, cy = y0 + c.y;
      if (c.tip === 'firin' || c.tip === 'mikrodalga') {
        yaz(`<rect x="${X(cx + 10)}" y="${Y(cy + c.h - 10)}" width="${c.w - 20}" height="${c.h - 20}" fill="#e9e9e9" stroke="#333" stroke-width="3"/>`);
        yaz(etiket(X(cx + c.w / 2), Y(cy + c.h / 2), c.tip === 'firin' ? 'FIRIN' : 'MİKRODALGA', 46, '#333'));
      } else if (c.tip === 'buzdolabi') {
        yaz(`<rect x="${X(cx)}" y="${Y(cy + c.h)}" width="${c.w}" height="${c.h}" fill="#eef0f2" stroke="#333" stroke-width="3" stroke-dasharray="20 12"/>`);
        yaz(etiket(X(cx + c.w / 2), Y(cy + c.h / 2), 'BUZDOLABI', 54, '#333'));
      } else if (c.tip === 'davlumbaz') {
        const gw = Math.min(c.w - 10, 600), sw = Math.min(260, c.w * 0.45);
        yaz(`<rect x="${X(x0 + (m.w - gw) / 2)}" y="${Y(y0 + 70)}" width="${gw}" height="70" fill="#e9e9e9" stroke="#333" stroke-width="3"/>`);
        yaz(`<rect x="${X(x0 + (m.w - sw) / 2)}" y="${Y(y0 + c.h)}" width="${sw}" height="${c.h - 70}" fill="#e9e9e9" stroke="#333" stroke-width="3"/>`);
        yaz(etiket(X(x0 + m.w / 2), Y(y0 + 35) + 12, 'DAVLUMBAZ', 40, '#333'));
      } else if (c.tip === 'ocak') {
        yaz(etiket(X(x0 + m.w / 2), Y(y0 + m.h + 40) - 18, 'OCAK', 38, '#333'));
      }
    }
    // Ön yüzler: kapak, çekmece önü, panel, baza
    for (const p of parcalar) {
      if (!['kapak', 'cekmeceOn', 'baza', 'dolgu'].includes(p.grup)) continue;
      const k = p.kutu;
      const px = x0 + k.x, py = y0 + k.y;
      yaz(`<rect x="${X(px)}" y="${Y(py + k.sy)}" width="${k.sx}" height="${k.sy}" fill="none" stroke="#000" stroke-width="3"/>`);
      if (p.desen) {
        // Kapak modeli: cep / profil / V kanallar (ön yüz koordinatı, sol-alttan).
        for (const cp of p.desen.cepler) {
          yaz(`<rect x="${X(px + cp.u0)}" y="${Y(py + cp.v1)}" width="${cp.u1 - cp.u0}" height="${cp.v1 - cp.v0}" fill="none" stroke="#000" stroke-width="2"/>`);
          yaz(`<rect x="${X(px + cp.u0 + 8)}" y="${Y(py + cp.v1 - 8)}" width="${Math.max(0, cp.u1 - cp.u0 - 16)}" height="${Math.max(0, cp.v1 - cp.v0 - 16)}" fill="none" stroke="#777" stroke-width="1.5"/>`);
        }
        for (const kn of p.desen.kanallar) {
          const nn = kn.noktalar.map(([u, v]) => `${X(px + Math.max(0, Math.min(k.sx, u)))},${Y(py + Math.max(0, Math.min(k.sy, v)))}`).join(' ');
          const sw = kn.takim === 'profil' ? 2 : 1.6;
          yaz(`<${kn.kapali ? 'polygon' : 'polyline'} points="${nn}" fill="none" stroke="#000" stroke-width="${sw}"/>`);
          if (kn.takim === 'profil' && kn.kapali) {
            const us = kn.noktalar.map((q) => q[0]), vs = kn.noktalar.map((q) => q[1]);
            const [u0, u1, v0, v1] = [Math.min(...us) + 14, Math.max(...us) - 14, Math.min(...vs) + 14, Math.max(...vs) - 14];
            if (u1 > u0 && v1 > v0) yaz(`<rect x="${X(px + u0)}" y="${Y(py + v1)}" width="${u1 - u0}" height="${v1 - v0}" fill="none" stroke="#777" stroke-width="1.5"/>`);
          }
        }
      }
      if (p.pencere) {
        const c = proje.cam.cerceve;
        yaz(`<rect x="${X(px + c)}" y="${Y(py + k.sy - c)}" width="${k.sx - 2 * c}" height="${k.sy - 2 * c}" fill="#eaf4f8" stroke="#000" stroke-width="2"/>`);
      }
      if (p.hareket?.tip === 'kapak') {
        // Açılış işareti: menteşe tarafının ortasına giden kesik üçgen.
        const mx = p.hareket.mentese === 'sol' ? px : px + k.sx;
        const ox = p.hareket.mentese === 'sol' ? px + k.sx : px;
        yaz(`<polyline points="${X(ox)},${Y(py + k.sy)} ${X(mx)},${Y(py + k.sy / 2)} ${X(ox)},${Y(py)}" fill="none" stroke="#888" stroke-width="2" stroke-dasharray="14 10"/>`);
      } else if (p.hareket?.tip === 'devril') {
        yaz(`<polyline points="${X(px)},${Y(py + k.sy)} ${X(px + k.sx / 2)},${Y(py)} ${X(px + k.sx)},${Y(py + k.sy)}" fill="none" stroke="#888" stroke-width="2" stroke-dasharray="14 10"/>`);
      }
      const ku = p.kulp;
      if (ku?.noktalar?.length === 2) {
        const [[a, b], [c, d]] = ku.noktalar;
        yaz(`<line x1="${X(px + a)}" y1="${Y(py + b)}" x2="${X(px + c)}" y2="${Y(py + d)}" stroke="#000" stroke-width="7" stroke-linecap="round"/>`);
      } else if (ku?.noktalar?.length === 1) {
        const [[a, b]] = ku.noktalar;
        yaz(`<circle cx="${X(px + a)}" cy="${Y(py + b)}" r="14" fill="#000"/>`);
      } else if (ku?.model === 'profil') {
        const yy = ku.kenar === 'alt' ? py + 12 : py + k.sy - 12;
        yaz(`<line x1="${X(px + 6)}" y1="${Y(yy)}" x2="${X(px + k.sx - 6)}" y2="${Y(yy)}" stroke="#000" stroke-width="10"/>`);
      }
    }
    if (tezgahVar(m, proje)) {
      yaz(`<rect x="${X(x0)}" y="${Y(y0 + m.h + 38)}" width="${m.w}" height="38" fill="#ddd" stroke="#000" stroke-width="3"/>`);
    }
    // Modül numarası
    const ny = m.tip === 'ust' ? y0 + m.h + 70 : y0 + m.h - 70;
    yaz(`<circle cx="${X(x0 + m.w / 2)}" cy="${Y(ny)}" r="58" fill="#fff" stroke="#000" stroke-width="3"/>`);
    yaz(etiket(X(x0 + m.w / 2), Y(ny), `M${no}`, 46, '#000', true));
  }

  // Ölçü zincirleri: alt sıra altta, üst sıra üstte, toplam en altta.
  const zincir = (sira, yCizgi, yon) => {
    const parcalar = [];
    for (const { m, konum } of modul) if (siralar(m).includes(sira)) parcalar.push([sol(konum, m), sol(konum, m) + m.w]);
    for (const e of engeller) {
      if (e.tip === 'tesisat') continue;
      const x = duvar === 'B' ? L - e.x - e.w : e.x;
      parcalar.push([x, x + e.w]);
    }
    if (!parcalar.length) return;
    const noktalar = new Set([0, L]);
    for (const [p, q] of parcalar) { noktalar.add(Math.round(p)); noktalar.add(Math.round(q)); }
    const n = [...noktalar].filter((v) => v >= 0 && v <= L).sort((p, q) => p - q);
    for (let i = 0; i < n.length - 1; i++) yaz(olcu(X(n[i]), X(n[i + 1]), yCizgi, n[i + 1] - n[i], yon));
  };
  zincir('alt', Y(0) + 150, 1);
  zincir('ust', Y(T) - 150, -1);
  yaz(olcu(X(0), X(L), Y(0) + 330, L, 1));

  // Dikey kotlar (solda): ayak, gövde, tezgâh, ara, üst dolap, tavan.
  const altH = Math.max(0, ...modul.filter(({ m }) => m.tip === 'alt').map(({ m }) => m.h));
  const ustH = Math.max(0, ...modul.filter(({ m }) => m.tip === 'ust').map(({ m }) => m.h));
  const kot = [0];
  if (altH) kot.push(a, a + altH, a + altH + (proje.tezgah ? 38 : 0));
  if (ustH) kot.push(proje.ustAltKot, proje.ustAltKot + ustH);
  kot.push(T);
  const k = [...new Set(kot.map(Math.round))].sort((p, q) => p - q);
  for (let i = 0; i < k.length - 1; i++) yaz(olcuDikey(X(0) - 170, Y(k[i]), Y(k[i + 1]), k[i + 1] - k[i]));
  yaz(olcuDikey(X(0) - 360, Y(0), Y(T), T));

  // Başlık
  yaz(etiket(X(0), PAD / 2 - 40, `${esc(proje.ad || 'Mutfak')} · ${duvar} duvarı önden görünüş`, 84, '#000', true, 'start'));
  yaz(etiket(X(0), PAD / 2 + 40, `Ölçüler mm · duvar ${L} · tavan ${T}${mk.tip === 'L' ? (duvar === 'A' ? ' · köşe solda' : ' · köşe sağda') : ''}`, 46, '#555', false, 'start'));
  yaz('</svg>');
  return o.join('\n');
}

function etiket(x, y, s, boy, renk = '#000', kalin = false, hiza = 'middle') {
  return `<text x="${x}" y="${y}" font-size="${boy}" fill="${renk}" text-anchor="${hiza}" dominant-baseline="middle"${kalin ? ' font-weight="700"' : ''}>${esc(s)}</text>`;
}

/** Yatay ölçü: uzatma çizgileri, eğik işaretler, ortada değer. yon: 1 alta, -1 üste. */
function olcu(x1, x2, y, deger, yon) {
  if (x2 - x1 < 1) return '';
  const t = 16;
  const yaziY = y - 30;
  const kisa = x2 - x1 < 140;
  return `<g stroke="#000" stroke-width="2">
    <line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}"/>
    <line x1="${x1}" y1="${y - 40 * yon}" x2="${x1}" y2="${y + 20 * yon}"/>
    <line x1="${x2}" y1="${y - 40 * yon}" x2="${x2}" y2="${y + 20 * yon}"/>
    <line x1="${x1 - t}" y1="${y + t}" x2="${x1 + t}" y2="${y - t}"/>
    <line x1="${x2 - t}" y1="${y + t}" x2="${x2 + t}" y2="${y - t}"/>
  </g>${etiket((x1 + x2) / 2, kisa ? yaziY - 30 * (yon > 0 ? -1 : 1) - 30 : yaziY, sayi(deger), kisa ? 34 : 46)}`;
}

function olcuDikey(x, y1, y2, deger) {
  if (Math.abs(y2 - y1) < 1) return '';
  const t = 16;
  const ym = (y1 + y2) / 2;
  return `<g stroke="#000" stroke-width="2">
    <line x1="${x}" y1="${y1}" x2="${x}" y2="${y2}"/>
    <line x1="${x - t}" y1="${y1 + t}" x2="${x + t}" y2="${y1 - t}"/>
    <line x1="${x - t}" y1="${y2 + t}" x2="${x + t}" y2="${y2 - t}"/>
  </g><text x="${x - 24}" y="${ym}" font-size="42" text-anchor="middle" transform="rotate(-90 ${x - 24} ${ym})">${sayi(deger)}</text>`;
}

function sayi(v) {
  return String(Math.round(v * 10) / 10).replace('.', ',');
}

function esc(s) {
  return String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
}

// Code 39: her karakter 9 öge (5 çubuk + 4 boşluk), 3'ü kalın. Sıra: ç b ç b ç b ç b ç.
const C39 = {
  '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw',
  '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
  A: 'wnnnnwnnw', B: 'nnwnnwnnw', C: 'wnwnnwnnn', D: 'nnnnwwnnw', E: 'wnnnwwnnn', F: 'nnwnwwnnn',
  G: 'nnnnnwwnw', H: 'wnnnnwwnn', I: 'nnwnnwwnn', J: 'nnnnwwwnn', K: 'wnnnnnnww', L: 'nnwnnnnww',
  M: 'wnwnnnnwn', N: 'nnnnwnnww', O: 'wnnnwnnwn', P: 'nnwnwnnwn', Q: 'nnnnnnwww', R: 'wnnnnnwwn',
  S: 'nnwnnnwwn', T: 'nnnnwnwwn', U: 'wwnnnnnnw', V: 'nwwnnnnnw', W: 'wwwnnnnnn', X: 'nwnnwnnnw',
  Y: 'wwnnwnnnn', Z: 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn',
};

/**
 * Code 39 barkod (SVG). Okuyucular başta ve sonda '*' bekler; desteklenmeyen
 * karakter '-' olur.
 * @returns {string}
 */
export function barkodSvg(metin, { yukseklik = 40, dar = 1.4, oran = 2.5 } = {}) {
  const s = `*${String(metin).toUpperCase().replace(/[^0-9A-Z. -]/g, '-')}*`;
  let x = 10 * dar;                 // sessiz bölge
  const cubuk = [];
  for (const ch of s) {
    const desen = C39[ch];
    for (let i = 0; i < 9; i++) {
      const w = desen[i] === 'w' ? dar * oran : dar;
      if (i % 2 === 0) cubuk.push(`<rect x="${x.toFixed(2)}" y="0" width="${w.toFixed(2)}" height="${yukseklik}"/>`);
      x += w;
    }
    x += dar;                        // karakter arası boşluk
  }
  x += 9 * dar;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${x.toFixed(2)} ${yukseklik}" preserveAspectRatio="none" class="barkod"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${cubuk.join('')}</g></svg>`;
}

/**
 * Parçanın küçük şeması (etiket için): kesim konturu, bantlı kenarlar kalın,
 * delikler nokta, oyuklar boş, ters yüz işi kesik. Delinen yüz yukarıdan.
 */
export function parcaSemaSvg(p, { en = 120, boy = 60 } = {}) {
  const pad = 4;
  const s = Math.min((en - 2 * pad) / p.kesimBoy, (boy - 2 * pad) / p.kesimEn);
  const W = p.kesimBoy * s, H = p.kesimEn * s;
  const ox = (en - W) / 2, oy = (boy - H) / 2;
  const X = (x) => (ox + x * s).toFixed(1), Y = (y) => (oy + H - y * s).toFixed(1);
  const k = kesimKonturu(p).map(([x, y]) => `${X(x)},${Y(y)}`).join(' ');
  let g = `<polygon points="${k}" fill="#fff" stroke="#000" stroke-width="0.8"/>`;
  const b = p.bant;
  const kenar = (x1, y1, x2, y2) => `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="#000" stroke-width="3"/>`;
  if (b.y0) g += kenar(0, 0, p.kesimBoy, 0);
  if (b.y1) g += kenar(0, p.kesimEn, p.kesimBoy, p.kesimEn);
  if (b.x0) g += kenar(0, 0, 0, p.kesimEn);
  if (b.x1) g += kenar(p.kesimBoy, 0, p.kesimBoy, p.kesimEn);
  for (const o of p.oyuklar || []) {
    g += o.tip === 'daire'
      ? `<circle cx="${X(o.x - p.dx)}" cy="${Y(o.y - p.dy)}" r="${(o.r * s).toFixed(1)}" fill="#fff" stroke="#000" stroke-width="0.6"/>`
      : `<rect x="${X(o.x0 - p.dx)}" y="${Y(o.y1 - p.dy)}" width="${((o.x1 - o.x0) * s).toFixed(1)}" height="${((o.y1 - o.y0) * s).toFixed(1)}" fill="#fff" stroke="#000" stroke-width="0.6"/>`;
  }
  if (p.pencere) {
    const r = p.pencere;
    g += `<rect x="${X(r.x0 - p.dx)}" y="${Y(r.y1 - p.dy)}" width="${((r.x1 - r.x0) * s).toFixed(1)}" height="${((r.y1 - r.y0) * s).toFixed(1)}" fill="#fff" stroke="#000" stroke-width="0.6"/>`;
  }
  for (const f of p.frezeler || []) {
    const nn = f.tur === 'cep' ? [[f.x0, f.y0], [f.x1, f.y0], [f.x1, f.y1], [f.x0, f.y1], [f.x0, f.y0]] : f.noktalar;
    const pts = nn.map(([x, y]) => `${X(Math.max(0, Math.min(p.boy, x)) - p.dx)},${Y(Math.max(0, Math.min(p.en, y)) - p.dy)}`).join(' ');
    g += `<polyline points="${pts}" fill="none" stroke="#555" stroke-width="0.7" stroke-dasharray="2 1.5"/>`;
  }
  for (const d of p.delikler) {
    g += `<circle cx="${X(d.x - p.dx)}" cy="${Y(d.y - p.dy)}" r="${Math.max(0.8, (d.cap / 2) * s).toFixed(1)}" fill="#000"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${en} ${boy}" class="et-sema">${g}</svg>`;
}

/** Etiketteki QR'ın içeriği: proje, parça no, ad, kesim ölçüsü, modül. */
export function etiketKodu(p, proje) {
  return [proje.ad || 'Proje', p.no, p.ad, `${p.kesimBoy}x${p.kesimEn}x${p.kalinlik}`, `${p.projeOnEk || ''}M${p.modulNo}`].join(' | ');
}

/**
 * Yazdırılacak parça etiketleri. Her levha parçası için bir etiket: numara,
 * ölçü, parça şeması (bantlı kenar kalın), modül, bant, delinen yüz, renk,
 * QR ve/veya barkod. İki yüzü işlenen parçada "A/B YÜZ" uyarısı.
 * @param {{sablon?:'a4'|'rulo', kod?:'qr'|'barkod'|'ikisi'}} ayar
 *   a4: 3 × 8 yapışkanlı A4; rulo: 100 × 50 mm termal rulo (her etiket bir sayfa)
 * @returns {string} HTML
 */
export function etiketlerHtml(cozum, proje, ayar = {}) {
  const sablon = ayar.sablon === 'rulo' ? 'rulo' : 'a4';
  const kod = ['qr', 'barkod', 'ikisi'].includes(ayar.kod) ? ayar.kod : 'qr';
  const bantYaz = (p) => {
    const b = p.bant;
    const boy = +b.y0 + +b.y1, en = +b.x0 + +b.x1;
    return boy || en ? `Bant: boy ${boy} · en ${en}` : 'Bantsız';
  };
  const kartlar = cozum.parcalar.filter((p) => LEVHALIK.has(p.malzeme)).map((p) => {
    const ikiYuz = p.frezeler?.length;
    const notlar = [
      p.delikler.length ? `delik: ${p.yuz}` : '',
      p.pencere ? 'camlı' : '', p.kontur ? 'kertmeli' : '',
      p.oyuklar?.length ? p.oyuklar.map((o) => o.ad).join(', ') : '',
    ].filter(Boolean).join(' · ');
    return `
    <div class="etiket et-${sablon}">
      <div class="et-metin">
        <div class="et-ust"><b>${esc(p.no)}</b><span>${esc(MALZEME_ADI[p.malzeme])} ${p.kalinlik} mm</span></div>
        <div class="et-ad">${esc(p.ad)}</div>
        <div class="et-olcu">${sayi(p.kesimBoy)} × ${sayi(p.kesimEn)}</div>
        <div class="et-alt">${p.projeOnEk ? esc(p.projeOnEk) : ''}M${p.modulNo} ${esc(p.modulAd)}${p.daire ? ` · daire ${p.daire}` : ''} · ${esc(bantYaz(p))}</div>
        ${notlar ? `<div class="et-alt">${esc(notlar)}</div>` : ''}
        ${p.renk ? `<div class="et-alt">${esc(renkAdi(p.renk))}</div>` : ''}
        ${ikiYuz ? '<div class="et-iki">A/B YÜZ · önce ön yüz programı</div>' : ''}
      </div>
      <div class="et-yan">
        ${parcaSemaSvg(p)}
        ${kod !== 'barkod' ? qrSvg(etiketKodu(p, proje)) : ''}
      </div>
      ${kod !== 'qr' ? barkodSvg(p.no) : ''}
    </div>`;
  }).join('');
  const sayfa = sablon === 'rulo'
    ? '<style>@page { size: 100mm 50mm; margin: 0; }</style>'
    : '';
  return `${sayfa}<div class="etiket-sayfa sayfa-${sablon} kod-${kod}">${kartlar}</div>`;
}

/**
 * Müşteriye verilecek teklif: modül listesi, önden görünüş, tek toplam.
 * İç maliyet kırılımı (malzeme, kâr) müşteri teklifinde gösterilmez.
 * @returns {string} HTML
 */
export function teklifHtml(cozum, proje, hesap, tarih = new Date(), ek = {}) {
  const t = proje.teklif || {};
  const para = (v) => `${Math.round(v).toLocaleString('tr-TR')} ₺`;
  const gun = (d) => d.toLocaleDateString('tr-TR', { day: '2-digit', month: 'long', year: 'numeric' });
  const son = new Date(tarih.getTime() + (t.gecerlilik || 15) * 864e5);
  // Modül fiyatı: tek daire (ilk kopya, ana proje).
  const fiyat = new Map((ek.modulFiyat?.moduller || []).filter((x) => !x.projeOnEk && x.daire <= 1).map((x) => [x.no, x.fiyat]));
  const fiyatVar = fiyat.size > 0;
  // Satırlar ve çizim tek daireden (tasarım); üretim listesi kopyaları içerir.
  const tasarim = cozum.tasarim || cozum;
  const satirlar = tasarim.moduller.filter(({ parcalar, m }) => parcalar.length || makineMi(m)).map(({ m, no }) => {
    const renk = m.kapakRenk || proje.malzeme.kapak.renk;
    const tur = makineMi(m) ? 'Makine yeri' : { alt: 'Alt dolap', ust: 'Üst dolap', boy: 'Boy dolap' }[m.tip];
    return `<tr><td>M${no}</td><td>${esc(m.ad)}</td><td>${tur}</td><td>${m.w} × ${m.h} × ${m.d}</td><td>${makineMi(m) && m.altTur !== 'bulasik' ? '—' : esc(renkAdi(renk))}</td>` +
      (fiyatVar ? `<td class="tk-sag">${fiyat.get(no) ? para(fiyat.get(no)) : '—'}</td>` : '') + '</tr>';
  }).join('');
  const daire = cozum.daireSayisi || 1;
  const ekIs = (cozum.isler || []).slice(1);
  const duvarlar = proje.mekan?.tip === 'L' ? ['A', 'B'] : ['A'];
  return `<div class="teklif">
    <div class="tk-bas"><div><h1>Teklif</h1><div>${esc(proje.ad || '')}${t.musteri ? ` · ${esc(t.musteri)}` : ''}</div></div>
      <div class="tk-tarih">${gun(tarih)}<br>Geçerlilik: ${gun(son)}</div></div>
    ${ek.gorsel ? `<img class="tk-gorsel" src="${ek.gorsel}" alt="">` : ''}
    ${duvarlar.map((d) => `<div class="tk-cizim">${cepheSvg(tasarim, proje, d)}</div>`).join('')}
    <table class="tk-tablo"><thead><tr><th>No</th><th>Modül</th><th>Tür</th><th>G × Y × D (mm)</th><th>Kapak</th>${fiyatVar ? '<th class="tk-sag">Fiyat</th>' : ''}</tr></thead><tbody>${satirlar}</tbody></table>
    <table class="tk-toplam">
      <tr><td>Gövde: ${esc(proje.malzeme.govde.ad)}, ${esc(renkAdi(proje.malzeme.govde.renk))}</td><td></td></tr>
      <tr><td>Kapak: ${esc(proje.malzeme.kapak.ad)}</td><td></td></tr>
      ${proje.adet > 1 ? `<tr><td>Adet: ${proje.adet} daire / takım${daire > proje.adet ? ` + ${ekIs.map((x) => `${esc(x.ad)} × ${x.adet}`).join(', ')}` : ''}</td><td></td></tr>` : ekIs.length ? `<tr><td>Ek: ${ekIs.map((x) => `${esc(x.ad)} × ${x.adet}`).join(', ')}</td><td></td></tr>` : ''}
      ${ek.modulFiyat?.montaj ? `<tr><td>Montaj</td><td>${para(ek.modulFiyat.montaj)}</td></tr>` : ''}
      <tr><td>Malzeme, hırdavat, üretim${t.montaj ? ' ve montaj' : ''} (KDV hariç)</td><td>${para(hesap.ara)}</td></tr>
      <tr><td>KDV %${t.kdv || 0}</td><td>${para(hesap.kdv)}</td></tr>
      ${daire > 1 ? `<tr><td>Daire başı (KDV dahil)</td><td>${para(hesap.toplam / daire)}</td></tr>` : ''}
      <tr class="tk-genel"><td>Toplam (KDV dahil)</td><td>${para(hesap.toplam)}</td></tr>
    </table>
    <p class="tk-not">Modül fiyatları KDV dahildir${daire > 1 ? ' ve bir daire içindir' : ''}. Tezgâh, evye, ankastre cihazlar ve tesisat işleri fiyata dahil değildir. Ölçüler yerinde son kez alınır.</p>
  </div>`;
}

/** Yazdırılabilir kesim listesi (modül modül ya da toplu). */
export function kesimListesiHtml(satirlar, proje, bilgi = {}) {
  const sayi2 = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  let html = '', grup = null;
  for (const s of satirlar) {
    if (s.modulNo && s.modulEtiket !== grup) {
      grup = s.modulEtiket;
      html += `<tr class="kl-grup"><td colspan="8">${esc(s.modulEtiket)} · ${esc(s.modulAd)}</td></tr>`;
    }
    html += `<tr><td>${esc(s.ad)}${s.camli ? ' (camlı)' : ''}${s.kertikli ? ' (kertmeli)' : ''}${s.desen ? ` (${esc(s.desen.toLowerCase())})` : ''}</td><td>${s.adet}</td>` +
      `<td><span class="bt bt${s.boyBant}">${sayi2(s.boy)}</span></td><td><span class="bt bt${s.enBant}">${sayi2(s.en)}</span></td>` +
      `<td>${s.kalinlik}</td><td>${esc(proje.malzeme[s.malzeme]?.ad || s.malzeme)}${s.renk ? ` · ${esc(renkAdi(s.renk))}` : ''}</td>` +
      `<td class="bant-hucre">${bantSvg(s.boyBant, s.enBant)}<span>${bantYazi(s.boyBant, s.enBant)}</span></td><td>${s.nolar.slice(0, 6).join(' ')}${s.nolar.length > 6 ? ' …' : ''}</td></tr>`;
  }
  const top = satirlar.reduce((a, s) => a + s.adet, 0);
  const bk = String(proje.bant?.kalinlik ?? 0.8).replace('.', ',');
  const metraj = bantMetraji(satirlar);
  const mToplam = Math.round(metraj.reduce((a, x) => a + x.m, 0) * 10) / 10;
  const mYaz = (v) => String(v).replace('.', ',');
  return `<div class="kl">
    <h1>Kesim listesi · ${esc(proje.ad || '')}</h1>
    <p>${bilgi.daire > 1 ? `${bilgi.daire} daire / takım · ` : ''}${top} parça · ölçüler kesim ölçüsü${proje.bant?.kesimdenDus === false ? '' : ' (bant kalınlığı düşülmüş)'} · bant ${bk} mm, parça rengiyle aynı</p>
    <p class="kl-bant-aciklama">${bantSvg(1, 0)} <b>Bant:</b> çizimde kalın çizgi = bantlı kenar (üst / alt: boy kenarı, sol / sağ: en kenarı).
      Ölçünün altında çizgi = o yönde 1 kenar bantlı, altında ve üstünde çizgi = 2 kenar bantlı.</p>
    <table><thead><tr><th>Parça</th><th>Adet</th><th>Boy</th><th>En</th><th>Kal.</th><th>Malzeme</th><th>Bant</th><th>Parça no</th></tr></thead><tbody>${html}</tbody></table>
    ${metraj.length ? `<h2>Bant metrajı (${bk} mm, fire hariç)</h2>
    <table class="kl-metraj"><tbody>${metraj.map((x) => `<tr><td>${esc(renkAdi(x.renk) || MALZEME_ADI[x.renk] || x.renk)}</td><td>${mYaz(x.m)} m</td></tr>`).join('')}
      <tr><td><b>Toplam</b> (%10 fireyle ${mYaz(Math.ceil(mToplam * 1.1))} m)</td><td><b>${mYaz(mToplam)} m</b></td></tr></tbody></table>` : ''}
  </div>`;
}

/** İç maliyet raporu: kalemler, hırdavat, modül başı, teklif özeti. */
export function maliyetRaporuHtml(proje, { maliyet, hirdavat, hesap, modulFiyat, daire }) {
  const para = (v) => `${Math.round(v).toLocaleString('tr-TR')} ₺`;
  const t = proje.teklif || {};
  const tablo = (bas, satirlar) => `<table><thead><tr>${bas.map((b) => `<th>${b}</th>`).join('')}</tr></thead><tbody>${satirlar.join('')}</tbody></table>`;
  return `<div class="kl">
    <h1>Maliyet raporu · ${esc(proje.ad || '')}</h1>
    <p>${daire > 1 ? `${daire} daire / takım · ` : ''}${new Date().toLocaleDateString('tr-TR')} · iç kullanım içindir</p>
    <h2>Malzeme, sarf ve fason</h2>
    ${tablo(['Kalem', 'Miktar', 'Tutar'], maliyet.kalemler.map((k) => `<tr><td>${esc(k.ad)}</td><td>${esc(k.miktar)}</td><td>${para(k.tutar)}</td></tr>`))}
    <h2>Hırdavat</h2>
    ${tablo(['Hırdavat', 'Adet', 'Birim', 'Tutar'], hirdavat.map((h) => `<tr><td>${esc(h.ad)}</td><td>${String(h.adet).replace('.', ',')}</td><td>${para(h.birim)}</td><td>${para(h.tutar)}</td></tr>`))}
    <h2>Özet</h2>
    ${tablo(['', ''], [
      `<tr><td>Malzeme + sarf + fason</td><td>${para(hesap.malz)}</td></tr>`,
      `<tr><td>Hırdavat</td><td>${para(hesap.hird)}</td></tr>`,
      `<tr><td>İşçilik (${hesap.modulSay} modül × ${para(t.iscilikModul || 0)}) + montaj</td><td>${para(hesap.iscilik)}</td></tr>`,
      `<tr><td><b>Maliyet</b></td><td><b>${para(hesap.maliyetToplam)}</b></td></tr>`,
      `<tr><td>Kâr %${t.karOrani || 0}</td><td>${para(hesap.kar)}</td></tr>`,
      `<tr><td>KDV %${t.kdv || 0}</td><td>${para(hesap.kdv)}</td></tr>`,
      `<tr><td><b>Müşteriye fiyat</b></td><td><b>${para(hesap.toplam)}</b></td></tr>`,
    ])}
    <h2>Modül başına fiyat (KDV dahil${daire > 1 ? ', bir daire' : ''})</h2>
    ${tablo(['Modül', 'Fiyat'], modulFiyat.moduller.filter((x) => x.daire <= 1).map((x) => `<tr><td>${esc(x.projeOnEk)}M${x.no} ${esc(x.ad)}</td><td>${para(x.fiyat)}</td></tr>`))}
  </div>`;
}

/** Modülün önden (x-y) ya da yandan (z-y) şeması; parça kısa numaralarıyla. */
function modulSemaSvg(x, yon) {
  const ps = x.parcalar.filter((p) => p.kutu && p.malzeme !== 'cam');
  if (!ps.length) return '';
  const yat = yon === 'on' ? 'x' : 'z', yS = yon === 'on' ? 'sx' : 'sz';
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const p of ps) {
    a0 = Math.min(a0, p.kutu[yat]); a1 = Math.max(a1, p.kutu[yat] + p.kutu[yS]);
    b0 = Math.min(b0, p.kutu.y); b1 = Math.max(b1, p.kutu.y + p.kutu.sy);
  }
  const pad = 40, W = a1 - a0 + 2 * pad, H = b1 - b0 + 2 * pad;
  const X = (v) => (v - a0 + pad).toFixed(1), Y = (v) => (b1 - v + pad).toFixed(1);
  const on = (p) => p.grup === 'kapak' || p.grup === 'cekmeceOn' || p.grup === 'dolgu';
  // Önden: arkadan öne sırayla, kapaklar en üstte kesik çizgi. Yandan: soldan sağa.
  const sira = [...ps].sort((p, q) => (yon === 'on' ? p.kutu.z - q.kutu.z : p.kutu.x - q.kutu.x));
  let g = '';
  for (const p of sira) {
    const k = p.kutu;
    const x0 = X(k[yat]), y0 = Y(k.y + k.sy), w = (k[yS]).toFixed(1), h = k.sy.toFixed(1);
    if (yon === 'on' && on(p)) {
      g += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="none" stroke="#666" stroke-width="2" stroke-dasharray="14 8"/>`;
      continue;
    }
    const dolgu = p.malzeme === 'metal' ? '#c9ced4' : p.grup === 'arkalik' ? '#f3f0ea' : on(p) ? '#e8eef5' : '#fff';
    g += `<rect x="${x0}" y="${y0}" width="${w}" height="${h}" fill="${dolgu}" stroke="#000" stroke-width="2"/>`;
  }
  // Numaralar: görünür büyüklükteki parçalar (kısa no: 01, 02 …).
  for (const p of sira) {
    const k = p.kutu;
    if ((yon === 'on' && on(p)) || p.grup === 'arkalik' || p.malzeme === 'metal') continue;
    const w = k[yS], h = k.sy;
    if (Math.max(w, h) < 60) continue;
    const kisa = String(p.no).split('-').pop();
    const fs = Math.max(22, Math.min(46, Math.min(Math.max(w, h) / 4, 46)));
    const dik = h > w * 2;
    const cx = X(k[yat] + w / 2), cy = Y(k.y + h / 2);
    g += `<text x="${cx}" y="${cy}" font-size="${fs}" text-anchor="middle" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif"${dik ? ` transform="rotate(-90 ${cx} ${cy})"` : ''} paint-order="stroke" stroke="#fff" stroke-width="6">${kisa}</text>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" class="mf-sema">${g}</svg>`;
}

/** Modülün montaj sırası (gövdeye ve donanıma göre). */
function montajAdimlari(x, proje) {
  const { m, parcalar: ps } = x;
  const var_ = (g) => ps.some((p) => p.grup === g);
  const no = (f) => ps.filter(f).map((p) => String(p.no).split('-').pop()).join(', ');
  const ad = { minifix: 'minifix (cıvatalar yanlara, kamlar yatay parçalara)', 'minifix+kavela': 'kavela + minifix', kavela: 'tutkallı kavela', vida: 'konfirmat vida (7×50)' }[proje.baglanti] || proje.baglanti;
  const a = [];
  if (var_('yan')) a.push(`Yanları (${no((p) => p.grup === 'yan')}) iç yüzleri yukarı bakacak şekilde yatırın; ${ad} hazırlayın.`);
  const yatay = no((p) => p.grup === 'tabla' || p.grup === 'kusak');
  if (yatay) a.push(`Tabla ve kuşakları (${yatay}) yanlara bağlayın; ön kenarlar (bantlı) aynı hizada.`);
  if (var_('dikme')) a.push(`Ara dikmeleri (${no((p) => p.grup === 'dikme')}) üst ve alttan konfirmatla bağlayın.`);
  if (var_('arkalik')) a.push('Köşegenleri ölçün (eşit olmalı), gövde gönyedeyken arkalığı çakın / vidalayın.');
  if (ps.some((p) => p.oyuklar?.length)) a.push(`Oyuklu parçalar: ${ps.filter((p) => p.oyuklar?.length).map((p) => `${String(p.no).split('-').pop()} (${p.oyuklar.map((o) => o.ad).join(', ')})`).join('; ')}.`);
  if (m.tip === 'ust' || m.asmaKot > 0) a.push('Askı takımlarını üst köşelere takın; duvar rayını terazide vidalayın.');
  else if (var_('baza') || m.tip !== 'ust') a.push('Ayakları takın, dolabı yerine koyup terazileyin; komşu dolaplarla birbirine vidalayın.');
  const taban = ps.filter((p) => p.ray);
  if (taban.length) {
    const rs = RAY_SISTEMLERI[taban[0].ray.sistem] || RAY_SISTEMLERI.bilyali;
    a.push(`Rayları (${rs.kisa}, ${taban[0].ray.L} mm) yanlardaki önden 37 mm deliklere vidalayın.`);
    a.push(rs.aile === 'metal'
      ? `Çekmece kutuları: metal yanları taban ve arkaya takın (${taban.length} adet), rayına oturtun.`
      : `Çekmece kutularını kurun: yan + ön/arka ayna${rs.taban === 'ara' ? ', taban yanların arasına' : ', taban alta çakma'} (${taban.length} adet).`);
    a.push('Çekmece önlerini kutuya vidalayın; fugaları eşitleyin.');
  }
  if (var_('raf')) a.push(`Raf pimlerini takıp rafları (${no((p) => p.grup === 'raf')}) yerleştirin.`);
  if (ps.some((p) => p.grup === 'kapak' && p.hareket?.tip === 'kapak')) a.push(`Menteşeleri kapaklara çakın, kapakları takın; ${proje.kapakBosluk} mm fugayla ayarlayın.`);
  if (ps.some((p) => p.kulp?.noktalar)) a.push('Kulpları takın.');
  if (m.led) a.push('LED profilini alt tablanın altındaki kanala yerleştirin; kabloyu arkadan alın.');
  if (var_('tac')) a.push('Taç / ışık bandını içeriden vidalayın.');
  return a;
}

// ------------------------------------------------------------ delik yerleri

/** Delik türleri: ad ve baskıda (siyah-beyaz) ayırt edilen işaret. */
const DELIK_TURU = {
  minifix: { ad: 'Minifix', sira: 1 },
  kavela: { ad: 'Kavela', sira: 2 },
  vida: { ad: 'Konfirmat', sira: 3 },
  mentese: { ad: 'Menteşe kapı (Ø35)', sira: 4 },
  menteseTaban: { ad: 'Menteşe tabanı', sira: 5 },
  ray: { ad: 'Ray', sira: 5 },
  raf: { ad: 'Raf pimi', sira: 6 },
  kulp: { ad: 'Kulp', sira: 7 },
};
const turAdi = (t) => DELIK_TURU[t]?.ad || t;
/** Menteşe: kapaktaki Ø35 kap ile yandaki taban vidası ayrı gösterilir. */
const delikTuru = (d) => (d.tur === 'mentese' && d.cap < 20 ? 'menteseTaban' : d.tur);

/** Deliğin işareti (parça koordinatında, s = ölçek). */
function delikIsareti(t, cx, cy, r) {
  const c = `cx="${cx}" cy="${cy}"`;
  switch (t) {
    case 'mentese': return `<circle ${c} r="${r}" fill="#fff" stroke="#000" stroke-width="${r / 6}"/><path d="M${cx - r} ${cy}h${2 * r}M${cx} ${cy - r}v${2 * r}" stroke="#000" stroke-width="${r / 10}"/>`;
    case 'minifix': return `<circle ${c} r="${r}" fill="#000"/><circle ${c} r="${r * 0.45}" fill="#fff"/>`;
    case 'kavela': return `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="#000"/>`;
    case 'raf': return `<circle ${c} r="${r}" fill="#fff" stroke="#000" stroke-width="${r / 3}"/>`;
    case 'ray': return `<path d="M${cx} ${cy - r}L${cx + r} ${cy + r}L${cx - r} ${cy + r}Z" fill="#000"/>`;
    case 'menteseTaban': return `<circle ${c} r="${r}" fill="#fff" stroke="#000" stroke-width="${r / 4}"/><circle ${c} r="${r * 0.35}" fill="#000"/>`;
    case 'kulp': return `<path d="M${cx - r} ${cy - r}L${cx + r} ${cy + r}M${cx + r} ${cy - r}L${cx - r} ${cy + r}" stroke="#000" stroke-width="${r / 2.5}"/>`;
    default: return `<circle ${c} r="${r}" fill="#000"/>`;
  }
}

/** Sıralı değerleri üst üste binmeyecek şekilde satırlara dağıtır. */
function kademele(degerler, aralik) {
  const sira = [];
  const son = [];
  for (const v of degerler) {
    let k = son.findIndex((s) => v - s >= aralik);
    if (k < 0) { k = son.length; son.push(-Infinity); }
    son[k] = v;
    sira.push([v, k]);
  }
  return sira;
}

/**
 * Parçanın delik yerleri: düz çizim, x = boy (sola 0), y = en (alta 0).
 * Delikler türüne göre işaretli; kenar delikleri kenardan içe çizgi.
 * Alt kenarda x, sol kenarda y ölçüleri (köşeden, mm). Bantlı kenar kalın.
 */
export function delikYerleriSvg(p, k = 110 / Math.max(p.boy, p.en)) {
  // k: kâğıtta mm / parçada mm. Yazı kâğıtta hep 2,6 mm.
  const L = p.boy, E = p.en;
  const fs = 2.6 / k;                        // yazı boyu (parça biriminde)
  const pad = fs * 1.2;
  const yuz = (p.delikler || []).filter((d) => d.tur);
  const kenar = (p.kenarDelik || []).filter((d) => d.tur);
  const xs = [...new Set(yuz.map((d) => Math.round(d.x * 10) / 10).concat(kenar.filter((d) => d.kenar[0] === 'y').map((d) => d.konum)))].sort((a, b) => a - b);
  const ys = [...new Set(yuz.map((d) => Math.round(d.y * 10) / 10).concat(kenar.filter((d) => d.kenar[0] === 'x').map((d) => d.konum)))].sort((a, b) => a - b);
  const xKad = kademele(xs, fs * 3.2), yKad = kademele(ys, fs * 1.3);
  const xSatir = Math.max(1, ...xKad.map(([, k]) => k + 1)), ySutun = Math.max(1, ...yKad.map(([, k]) => k + 1));
  const sol = pad + ySutun * fs * 3.4, ust = pad + fs * 1.6, alt = pad + xSatir * fs * 1.5 + fs * 0.6;
  const W = sol + L + pad, H = ust + E + alt;
  const X = (x) => +(sol + x).toFixed(1), Y = (y) => +(ust + E - y).toFixed(1);
  const lw = fs / 9;
  let g = `<rect x="${X(0)}" y="${Y(E)}" width="${L}" height="${E}" fill="#fff" stroke="#000" stroke-width="${lw}"/>`;
  const b = p.bant || {};
  const kalin = (x1, y1, x2, y2) => `<line x1="${X(x1)}" y1="${Y(y1)}" x2="${X(x2)}" y2="${Y(y2)}" stroke="#000" stroke-width="${lw * 4}"/>`;
  if (b.y0) g += kalin(0, 0, L, 0);
  if (b.y1) g += kalin(0, E, L, E);
  if (b.x0) g += kalin(0, 0, 0, E);
  if (b.x1) g += kalin(L, 0, L, E);
  // Kılavuz çizgileri (ince kesik): delikten ölçü eksenine.
  const kesik = `stroke="#888" stroke-width="${lw * 0.6}" stroke-dasharray="${fs * 0.4} ${fs * 0.3}"`;
  for (const v of xs) g += `<line x1="${X(v)}" y1="${Y(E)}" x2="${X(v)}" y2="${Y(0) + fs * 0.4}" ${kesik}/>`;
  for (const v of ys) g += `<line x1="${X(0) - fs * 0.4}" y1="${Y(v)}" x2="${X(L)}" y2="${Y(v)}" ${kesik}/>`;
  // Kenar delikleri: kenardan içe, derinliği kadar.
  for (const d of kenar) {
    const dr = Math.min(Number(d.derinlik) || 20, Math.min(L, E) / 3);
    const [a, bb] = d.kenar === 'x0' ? [[0, d.konum], [dr, d.konum]] : d.kenar === 'x1' ? [[L, d.konum], [L - dr, d.konum]]
      : d.kenar === 'y0' ? [[d.konum, 0], [d.konum, dr]] : [[d.konum, E], [d.konum, E - dr]];
    g += `<line x1="${X(a[0])}" y1="${Y(a[1])}" x2="${X(bb[0])}" y2="${Y(bb[1])}" stroke="#000" stroke-width="${Math.max(lw * 2.5, d.cap * 0.9)}" stroke-linecap="butt"${d.tur === 'kavela' ? ` stroke-dasharray="${fs * 0.35} ${fs * 0.2}"` : ''}/>`;
  }
  // Yüz delikleri.
  for (const d of yuz) {
    const t = delikTuru(d);
    const r = Math.max(d.cap / 2, fs * (t === 'mentese' ? 0.55 : 0.32));
    g += delikIsareti(t, X(d.x), Y(d.y), +r.toFixed(1));
  }
  // Ölçüler: köşe (0) sol altta.
  const yazi = (x, y, s, hiza = 'middle', boy = fs) => `<text x="${x}" y="${y}" font-size="${boy.toFixed(1)}" text-anchor="${hiza}" dominant-baseline="middle" font-family="Helvetica, Arial, sans-serif">${s}</text>`;
  for (const [v, k] of xKad) g += yazi(X(v), Y(0) + fs * 1.2 + k * fs * 1.5, sayi(v));
  for (const [v, k] of yKad) g += yazi(X(0) - fs * 0.7 - k * fs * 3.4, Y(v), sayi(v), 'end');
  g += yazi(X(0) - fs * 0.5, Y(0) + fs * 0.9, '0', 'end', fs * 0.8);
  g += yazi(X(L / 2), Y(E) - fs * 0.8, `${sayi(L)} × ${sayi(E)}`, 'middle', fs * 0.9);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" width="${(W * k).toFixed(1)}mm" height="${(H * k).toFixed(1)}mm" class="mf-delik-svg">${g}</svg>`;
}

/** Parçanın delik özeti: tür → adet, çap × derinlik. */
function delikOzeti(p) {
  const m = new Map();
  for (const d of p.delikler || []) {
    if (!d.tur) continue;
    const a = `${delikTuru(d)}|${d.cap}|${d.derinlik}|yuz`;
    m.set(a, (m.get(a) || 0) + 1);
  }
  for (const d of p.kenarDelik || []) {
    if (!d.tur) continue;
    const a = `${d.tur}|${d.cap}|${d.derinlik}|kenar`;
    m.set(a, (m.get(a) || 0) + 1);
  }
  return [...m].map(([a, n]) => {
    const [t, cap, der, yer] = a.split('|');
    const ad = t === 'mentese' ? 'Menteşe kapı' : turAdi(t);
    return { tur: t, adet: n, metin: `${ad} ${yer === 'kenar' ? 'kenarda' : ''} Ø${sayi(+cap)}${der === 'gecer' ? ' geçer' : ` × ${der}`}`.replace('  ', ' ') };
  }).sort((a, b) => (DELIK_TURU[a.tur]?.sira || 9) - (DELIK_TURU[b.tur]?.sira || 9));
}

/** Modülün delikli parçaları; aynı ölçü ve delik düzenindekiler tek çizim. */
function delikliParcalar(x) {
  const gruplar = new Map();
  for (const p of x.parcalar) {
    if (p.malzeme === 'cam' || p.malzeme === 'metal') continue;
    if (!(p.delikler || []).some((d) => d.tur) && !(p.kenarDelik || []).some((d) => d.tur)) continue;
    const imza = [p.boy, p.en, ...(p.delikler || []).map((d) => `${d.tur}${d.x},${d.y},${d.cap}`).sort(), ...(p.kenarDelik || []).map((d) => `${d.kenar}${d.konum}${d.tur}`).sort()].join('|');
    const g = gruplar.get(imza);
    if (g) g.nolar.push(String(p.no).split('-').pop()), g.adlar.add(p.ad);
    else gruplar.set(imza, { p, nolar: [String(p.no).split('-').pop()], adlar: new Set([p.ad]) });
  }
  return [...gruplar.values()];
}

/** Montaj föyünün "Delik yerleri" sayfası (modülde delikli parça yoksa boş). */
function delikYerleriSayfasi(x, proje) {
  const gs = delikliParcalar(x);
  if (!gs.length) return '';
  const lejant = Object.entries(DELIK_TURU)
    .filter(([t]) => gs.some((g) => (g.p.delikler || []).some((d) => delikTuru(d) === t) || (g.p.kenarDelik || []).some((d) => d.tur === t)))
    .map(([t, v]) => `<span><svg viewBox="-6 -6 12 12" width="11" height="11">${delikIsareti(t, 0, 0, t === 'mentese' ? 5 : 4)}</svg> ${v.ad}</span>`).join('');
  // Bütün parçalar aynı ölçekte: en büyüğü üçte bir sayfa eni, 34 mm boy.
  const k = Math.min(0.3, ...gs.map((g) => Math.min(80 / g.p.boy, 34 / g.p.en)));
  const kartlar = gs.map((g) => {
    const ad = [...g.adlar].join(' / ');
    const oz = delikOzeti(g.p).map((o) => `${o.metin}: <b>${o.adet}</b>`).join(' · ');
    return `<figure class="mf-delik">${delikYerleriSvg(g.p, k)}<figcaption><b>${esc(g.nolar.join(', '))} · ${esc(ad)}</b>${g.nolar.length > 1 ? ` (${g.nolar.length} adet, aynı)` : ''}<br>${oz}</figcaption></figure>`;
  }).join('');
  // Montaj sayfasının boş kalan altına akar; sığmayan sonraki sayfaya geçer.
  return `<section class="mf-delik-bolum">
    <div class="mf-delik-bas"><h2>Delik yerleri · M${x.no} ${esc(x.m.ad)}</h2><div class="mf-lejant">${lejant}</div></div>
    <p class="mf-delik-not">Ölçüler mm, parçanın sol alt köşesinden (0): alttaki sayılar soldan, soldaki sayılar alttan. Kalın kenar = bantlı kenar. Kenar delikleri kenardan içe çizgi. Parçalar aynı ölçekte (1:${Math.round(1 / k)}).</p>
    <div class="mf-delikler">${kartlar}</div>
  </section>`;
}

/**
 * Montaj föyü: her modül bir sayfa. Önden ve yandan şema (parça
 * numaralarıyla), parça tablosu, hırdavat ve montaj sırası.
 */
export function montajFoyuHtml(cozum, proje) {
  const tasarim = cozum.tasarim || cozum;
  const tur = { alt: 'Alt dolap', ust: 'Üst dolap', boy: 'Boy dolap' };
  const sayfalar = tasarim.moduller.filter((x) => x.parcalar.length).map((x) => {
    const { m, no } = x;
    const satir = x.parcalar.filter((p) => p.malzeme !== 'cam').map((p) => `<tr><td>${esc(String(p.no).split('-').pop())}</td><td>${esc(p.ad)}</td>` +
      `<td>${p.malzeme === 'metal' ? 'hırdavat' : `${sayi(p.boy)} × ${sayi(p.en)} × ${p.kalinlik}`}</td><td>${esc(MALZEME_ADI[p.malzeme] || p.malzeme)}</td></tr>`).join('');
    const hird = hirdavatListesi({ parcalar: x.parcalar, moduller: [x] }, proje).map((h) => `<li>${esc(h.ad)}: <b>${h.adet}</b></li>`).join('');
    const adimlar = montajAdimlari(x, proje).map((s) => `<li>${esc(s)}</li>`).join('');
    // Sayfalar dolap dolap akar (küçük dolaplar bir sayfaya iki tane sığar);
    // dolabın üst bloğu bölünmez, delik çizimleri hemen altından devam eder.
    return `<div class="montaj">
      <div class="mf-ust">
      <div class="mf-bas"><h1>M${no} · ${esc(m.ad)}</h1><span>${tur[m.tip]} · ${m.w} × ${m.h} × ${m.d} mm · duvar ${esc(m.duvar || 'A')}</span>
        <span class="mf-proje">${esc(proje.ad || '')} · Montaj föyü</span></div>
      <div class="mf-govde">
        <div class="mf-cizimler"><figure>${modulSemaSvg(x, 'on')}<figcaption>Önden (kapaklar kesik çizgi)</figcaption></figure>
          <figure>${modulSemaSvg(x, 'yan')}<figcaption>Yandan</figcaption></figure></div>
        <div class="mf-alt"><h3>Montaj sırası</h3><ol>${adimlar}</ol>${hird ? `<h3>Hırdavat</h3><ul>${hird}</ul>` : ''}</div>
        <table class="tk-tablo"><thead><tr><th>No</th><th>Parça</th><th>Net ölçü (mm)</th><th>Malzeme</th></tr></thead><tbody>${satir}</tbody></table>
      </div>
      </div>
      ${delikYerleriSayfasi(x, proje)}
    </div>`;
  });
  return sayfalar.join('');
}
