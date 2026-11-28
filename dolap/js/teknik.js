// Teknik çizim: duvar duvar ölçülü önden görünüş (SVG) ve parça etiketleri.
// Çizim beyaz kâğıt üstüne siyah çizgidir: ekranda da yazıcıda da aynı görünür.
// Bu dosya tarayıcıya bağlı değildir; SVG ve HTML metin döner.

import { siralar, tezgahVar } from './mekan.js';
import { makineMi } from './model.js';
import { renkAdi } from './renkler.js';
import { MALZEME_ADI } from './kesim.js';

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
 * Yazdırılacak parça etiketleri (A4'e 3 × 8 etiket). Her levha parçası için
 * bir etiket: numara, modül, ölçü, bant, delinen yüz, renk.
 * @returns {string} HTML
 */
export function etiketlerHtml(cozum, proje) {
  const bantYaz = (p) => {
    const b = p.bant;
    const boy = +b.y0 + +b.y1, en = +b.x0 + +b.x1;
    return boy || en ? `Bant: boy ${boy} · en ${en}` : 'Bantsız';
  };
  const kartlar = cozum.parcalar.filter((p) => LEVHALIK.has(p.malzeme)).map((p) => `
    <div class="etiket">
      <div class="et-ust"><b>${esc(p.no)}</b><span>${esc(MALZEME_ADI[p.malzeme])} ${p.kalinlik} mm</span></div>
      <div class="et-ad">${esc(p.ad)}</div>
      <div class="et-olcu">${sayi(p.kesimBoy)} × ${sayi(p.kesimEn)}</div>
      <div class="et-alt">${p.projeOnEk ? esc(p.projeOnEk) : ''}M${p.modulNo} ${esc(p.modulAd)}${p.daire ? ` · daire ${p.daire}` : ''} · ${esc(bantYaz(p))}${p.delikler.length ? ` · delik: ${esc(p.yuz)}` : ''}${p.pencere ? ' · camlı' : ''}${p.kontur ? ' · kertmeli' : ''}</div>
      ${p.renk ? `<div class="et-alt">${esc(renkAdi(p.renk))}</div>` : ''}
      ${barkodSvg(p.no)}
    </div>`).join('');
  return `<div class="etiket-sayfa">${kartlar}</div>`;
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
    html += `<tr><td>${esc(s.ad)}${s.camli ? ' (camlı)' : ''}${s.kertikli ? ' (kertmeli)' : ''}${s.desen ? ` (${esc(s.desen.toLowerCase())})` : ''}</td><td>${s.adet}</td><td>${sayi2(s.boy)}</td><td>${sayi2(s.en)}</td>` +
      `<td>${s.kalinlik}</td><td>${esc(proje.malzeme[s.malzeme]?.ad || s.malzeme)}${s.renk ? ` · ${esc(renkAdi(s.renk))}` : ''}</td><td>${s.boyBant}/${s.enBant}</td><td>${s.nolar.slice(0, 6).join(' ')}${s.nolar.length > 6 ? ' …' : ''}</td></tr>`;
  }
  const top = satirlar.reduce((a, s) => a + s.adet, 0);
  return `<div class="kl">
    <h1>Kesim listesi · ${esc(proje.ad || '')}</h1>
    <p>${bilgi.daire > 1 ? `${bilgi.daire} daire / takım · ` : ''}${top} parça · ölçüler kesim ölçüsü (bant düşülmüş) · bant: kaç uzun / kaç kısa kenar</p>
    <table><thead><tr><th>Parça</th><th>Adet</th><th>Boy</th><th>En</th><th>Kal.</th><th>Malzeme</th><th>Bant</th><th>Parça no</th></tr></thead><tbody>${html}</tbody></table>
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
