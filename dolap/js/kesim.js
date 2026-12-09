// Kesim listesi, levha planı, hırdavat listesi ve maliyet.

import { HIRDAVAT } from './model.js';
import { bantUzunlugu } from './govde.js';
import { RAY_SISTEMLERI, rayAdi } from './raylar.js';
import { yerlestirLevha } from './yerlesim.js';
import { renkAdi } from './renkler.js';
import { kulpAdi, KULP_MODELLERI } from './kulplar.js';
import { KAPAK_MODELLERI } from './kapaklar.js';
import { CAM_TURU, makineMi, evyeMi, dolguMu } from './model.js';

export const MALZEME_ADI = { govde: 'Gövde', kapak: 'Kapak', arkalik: 'Arkalık', cam: 'Cam', aluminyum: 'Alüminyum', metal: 'Metal (hırdavat)' };
const LEVHALIK = new Set(['govde', 'kapak', 'arkalik']);

/**
 * Aynı ölçü + malzeme + bant düzenindeki parçaları tek satırda toplar.
 * @param {'modul'|'toplu'} mod modül modül ya da bütün proje için tek liste
 */
export function kesimListesi(parcalar, mod = 'modul') {
  const satirlar = new Map();
  for (const p of parcalar) {
    if (!LEVHALIK.has(p.malzeme)) continue;     // cam ve alüminyum kapak ayrı listede
    const b = p.bant;
    const anahtar = [
      mod === 'modul' ? `${p.projeOnEk || ''}${p.modulNo}` : '', p.malzeme, p.renk, p.kalinlik, p.kesimBoy, p.kesimEn,
      +b.y0 + +b.y1, +b.x0 + +b.x1, mod === 'modul' ? p.grup : '', p.pencere ? 'cam' : '', p.kontur ? JSON.stringify(p.kontur) : '', p.desen?.model || '',
    ].join('|');
    let s = satirlar.get(anahtar);
    if (!s) {
      s = {
        modulNo: mod === 'modul' ? p.modulNo : null,
        modulAd: mod === 'modul' ? p.modulAd : null,
        modulEtiket: mod === 'modul' ? `${p.projeOnEk || ''}M${p.modulNo}` : '',
        projeAd: p.projeOnEk ? p.projeAd : '',
        adlar: [], nolar: [], adet: 0,
        malzeme: p.malzeme, renk: p.renk, kalinlik: p.kalinlik,
        boy: p.kesimBoy, en: p.kesimEn, netBoy: p.boy, netEn: p.en,
        boyBant: +b.y0 + +b.y1, enBant: +b.x0 + +b.x1,
        delik: 0,
        camli: !!p.pencere,
        kertikli: !!p.kontur,
        desen: p.desen ? KAPAK_MODELLERI[p.desen.model]?.ad : '',
      };
      satirlar.set(anahtar, s);
    }
    s.adet++;
    s.nolar.push(p.no);
    if (!s.adlar.includes(p.ad)) s.adlar.push(p.ad);
    s.delik += p.delikler.length;
  }
  return [...satirlar.values()].map((s) => ({ ...s, ad: kisaAd(s.adlar) }));
}

/**
 * Bantlı kenarları gösteren küçük çizim: uzun kenarlar (boy) üstte / altta,
 * kısa kenarlar (en) solda / sağda; bantlı kenar kalın siyah, bantsız ince
 * kesik gri. Yazıcıda renksiz de okunur.
 */
export function bantSvg(boyBant, enBant, gen = 44, yuk = 20) {
  const k = 3, x0 = k, y0 = k, x1 = gen - k, y1 = yuk - k;
  const cizgi = (ax, ay, bx, by, var_) => var_
    ? `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#000" stroke-width="3" stroke-linecap="square"/>`
    : `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#999" stroke-width="0.8" stroke-dasharray="2 1.5"/>`;
  return `<svg class="bant-svg" viewBox="0 0 ${gen} ${yuk}" width="${gen}" height="${yuk}" aria-hidden="true">` +
    `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="#fff" stroke="none"/>` +
    cizgi(x0, y0, x1, y0, boyBant >= 1) + cizgi(x0, y1, x1, y1, boyBant >= 2) +
    cizgi(x0, y0, x0, y1, enBant >= 1) + cizgi(x1, y0, x1, y1, enBant >= 2) + '</svg>';
}

/** Bant yazısı: "2 boy + 1 en", "1 boy", "bantsız". */
export function bantYazi(boyBant, enBant) {
  const p = [];
  if (boyBant) p.push(`${boyBant} boy`);
  if (enBant) p.push(`${enBant} en`);
  return p.length ? p.join(' + ') : 'bantsız';
}

/** Kesim listesi satırlarından bant metrajı (m, renge göre; fire hariç). */
export function bantMetraji(satirlar) {
  const m = new Map();
  for (const s of satirlar) {
    const mm = s.adet * (s.boyBant * s.netBoy + s.enBant * s.netEn);
    if (!mm) continue;
    const a = s.renk || s.malzeme;
    m.set(a, (m.get(a) || 0) + mm);
  }
  return [...m].map(([renk, mm]) => ({ renk, m: Math.round(mm / 100) / 10 }));
}

/** "Sol yan", "Sağ yan" → "Sol + sağ yan" gibi kısa bir ad. */
function kisaAd(adlar) {
  if (adlar.length === 1) return adlar[0];
  if (adlar.length === 2 && /^Sol /.test(adlar[0]) && /^Sağ /.test(adlar[1])) {
    return `Sol + sağ ${adlar[0].slice(4)}`;
  }
  // "Çekmece 1 yan sol", "Çekmece 2 yan sağ" → "Çekmece yan"
  const sade = [...new Set(adlar.map(genelAd))];
  const ilk = sade.slice(0, 3).join(', ');
  return sade.length > 3 ? `${ilk} …` : ilk;
}

function genelAd(ad) {
  const s = ad.split(/\s+/).filter((k) => !/^\d+$/.test(k) && !/^(sol|sağ)$/i.test(k)).join(' ');
  return s.charAt(0).toLocaleUpperCase('tr-TR') + s.slice(1);
}

/** Excel'in Türkçe ayarında doğrudan açılan CSV (noktalı virgül, virgüllü sayı, BOM). */
export function kesimCsv(satirlar, proje) {
  const sayi = (v) => String(v).replace('.', ',');
  const bas = ['No', 'Modül', 'Parça', 'Adet', 'Boy', 'En', 'Kalınlık', 'Malzeme', 'Renk',
    'Boy bant', 'En bant', 'Net boy', 'Net en', 'Delikli', 'Not', 'Parça no'];
  const satir = satirlar.map((s, i) => [
    i + 1,
    s.modulNo ? `${s.modulEtiket} ${s.modulAd}` : '',
    s.ad, s.adet, sayi(s.boy), sayi(s.en), sayi(s.kalinlik),
    proje.malzeme[s.malzeme].ad, s.renk ? renkAdi(s.renk) : '',
    s.boyBant, s.enBant, sayi(s.netBoy), sayi(s.netEn),
    s.delik ? 'evet' : '', [s.camli ? 'camlı: pencere boydan kesilir, arkada cam lambası, iç kenar bantlı' : '', s.kertikli ? 'kolon kertmeli: kontur DXF\'te' : '', s.desen ? `${s.desen} kapak: ön yüz frezeli` : ''].filter(Boolean).join('; '),
    s.nolar.join(' '),
  ]);
  const kac = (v) => {
    const t = String(v);
    return /[;"\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
  };
  return '﻿' + [bas, ...satir].map((r) => r.map(kac).join(';')).join('\r\n') + '\r\n';
}

/**
 * Malzemeye göre levha planı. Damar açıksa gövde ve kapak parçaları
 * dönmez (boy, levhanın uzun kenarı boyunca kalır).
 */
// Yerleşim pahalı (25 daire = binlerce parça): aynı girdiye aynı sonuç
// döner, ölçü değişmeyen düzenlemelerde (renk adı, fiyat…) yeniden hesaplanmaz.
const ONBELLEK = new Map();
function onbellekliYerlestir(ogeler, levha, stok) {
  const anahtar = JSON.stringify([ogeler, levha.w, levha.h, levha.kenarPay, levha.aralik, levha.yontem, levha.testere, stok]);
  if (ONBELLEK.has(anahtar)) return kopyala(ONBELLEK.get(anahtar));
  const r = yerlestirLevha(ogeler, levha, stok);
  ONBELLEK.set(anahtar, r);
  if (ONBELLEK.size > 40) ONBELLEK.delete(ONBELLEK.keys().next().value);
  return kopyala(r);
}
function kopyala(r) {
  return {
    sigmayan: r.sigmayan,
    levhalar: r.levhalar.map((lv) => ({ ...lv, yerlesim: lv.yerlesim.map((y) => ({ ...y })) })),
  };
}

/** Artık stoğunda eşleşme anahtarı: aynı malzeme, renk ve kalınlık. */
export function stokAnahtari(malzeme, renk, kalinlik) {
  return `${malzeme}|${renk || ''}|${kalinlik}`;
}

/**
 * @param {Array} [artiklar] stoktaki artıklar [{id, anahtar, w, h}]; eşleşenler tam levhadan önce kullanılır
 */
export function levhaPlani(parcalar, proje, artiklar = []) {
  const sonuc = {};
  // Her malzeme ayrı levha; kapakta her renk ayrı levha.
  const gruplar = [];
  for (const malzeme of ['govde', 'kapak', 'arkalik']) {
    const liste = parcalar.filter((p) => p.malzeme === malzeme);
    if (!liste.length) continue;
    if (malzeme !== 'kapak') {
      gruplar.push({ anahtar: malzeme, malzeme, renk: malzeme === 'govde' ? proje.malzeme.govde.renk : '', liste });
      continue;
    }
    const renkler = [...new Set(liste.map((p) => p.renk))];
    for (const renk of renkler) {
      gruplar.push({
        anahtar: renkler.length > 1 ? `kapak:${renk}` : 'kapak',
        malzeme, renk, liste: liste.filter((p) => p.renk === renk),
      });
    }
  }
  for (const { anahtar, malzeme, renk, liste } of gruplar) {
    const donebilir = !(proje.levha.damar && malzeme !== 'arkalik');
    const kalinlik = proje.malzeme[malzeme].kalinlik;
    const sa = stokAnahtari(malzeme, renk, kalinlik);
    const kimlik = (p) => p.uid ?? p.no;
    const ogeler = liste.map((p) => ({ id: kimlik(p), w: p.kesimBoy, h: p.kesimEn, donebilir }));
    const stok = artiklar.filter((a) => a.anahtar === sa);
    const r = onbellekliYerlestir(ogeler, proje.levha, stok);
    const bul = new Map(liste.map((p) => [kimlik(p), p]));
    for (const lv of r.levhalar) for (const y of lv.yerlesim) y.parca = bul.get(y.id);
    for (const lv of r.levhalar) delete lv.gcode;      // önbellekten gelen levhada eski G-code kalmasın
    sonuc[anahtar] = {
      anahtar,
      malzeme,
      renk,
      ad: proje.malzeme[malzeme].ad + (malzeme === 'kapak' && renk ? ` · ${renkAdi(renk)}` : ''),
      kalinlik,
      stokAnahtar: sa,
      levhalar: r.levhalar,
      sigmayan: r.sigmayan.map((x) => bul.get(x.id)),
    };
  }
  return sonuc;
}

/** Hırdavat listesi: deliklerden ve modüllerden sayılır. */
export function hirdavatListesi(cozum, proje, hir = HIRDAVAT) {
  const say = { minifix: 0, kavela: 0, vida: 0, mentese: 0, rafPimi: 0, kulp: 0, ayak: 0, aski: 0 };
  const raylar = new Map();
  const kulplar = new Map();
  for (const p of cozum.parcalar) {
    for (const d of p.delikler) {
      if (d.tur === 'minifix' && d.cap === hir.minifix.kamCap) say.minifix++;
      if (d.tur === 'mentese' && d.cap === hir.mentese.kapCap) say.mentese++;
    }
    for (const k of p.kenarDelik) {
      if (k.tur === 'kavela') say.kavela++;
      if (k.tur === 'vida') say.vida++;
    }
    if (p.grup === 'raf') say.rafPimi += 4;
    // Kulp: modele göre adet ya da metre.
    if (p.kulp && p.kulp.model !== 'yok' && p.kulp.model !== 'gola') {
      const k = { ...p.kulp, ...KULP_MODELLERI[p.kulp.model] };
      if ((k.model === 'cubuk' || k.model === 'dugme') && !p.kulp.noktalar) continue;
      const ad = kulpAdi(k);
      const v = kulplar.get(ad) || { adet: 0, anahtar: k.fiyat, metre: k.birim === 'm' };
      v.adet += k.birim === 'm' ? (p.kulp.uzunluk || 0) / 1000 : 1;
      kulplar.set(ad, v);
    }
  }
  for (const { m, parcalar, cihazlar } of cozum.moduller) {
    if (m.tip === 'ust' || (m.tip === 'alt' && m.asmaKot > 0)) say.aski += 2;
    else if (!makineMi(m) && !dolguMu(m)) say.ayak += m.w > 600 ? 6 : 4;
    for (const c of (cihazlar || []).filter((x) => x.tip === 'gola')) {
      const v = kulplar.get('Gola kanal profil · m') || { adet: 0, anahtar: 'gola', metre: true };
      v.adet += c.w / 1000;
      kulplar.set('Gola kanal profil · m', v);
    }
    for (const c of (cihazlar || []).filter((x) => x.tip === 'aski')) {
      say.boruMm = (say.boruMm || 0) + c.w;
      say.boruTutucu = (say.boruTutucu || 0) + 2;
    }
    if (evyeMi(m)) say.tepsi = (say.tepsi || 0) + 1;
    for (const p of parcalar) {
      if (!p.ray) continue;
      const rs = RAY_SISTEMLERI[p.ray.sistem] || RAY_SISTEMLERI.bilyali;
      const ad = rayAdi(rs, p.ray.L, p.ray.harf);
      const v = raylar.get(ad) || { adet: 0, anahtar: rs.fiyat, L: p.ray.L };
      v.adet++;
      raylar.set(ad, v);
    }
  }
  const liste = [
    ['Minifix (takım)', say.minifix, 'minifix'],
    ['Kavela Ø8', say.kavela, 'kavela'],
    ['Konfirmat vida 7×50', say.vida, 'vida'],
    ['Menteşe (bindirme, frenli)', say.mentese, 'mentese'],
    ['Raf pimi', say.rafPimi, 'rafPimi'],
    ['Dolap ayağı', say.ayak, 'ayak'],
    ['Askı takımı (duvara asma)', say.aski, 'aski'],
    ['Evye altı alüminyum tepsi', say.tepsi || 0, 'tepsi'],
    ['Askı borusu (m)', Math.ceil((say.boruMm || 0) / 100) / 10, 'boru'],
    ['Askı borusu tutucu', say.boruTutucu || 0, 'boruTutucu'],
  ];
  for (const [ad, v] of [...raylar].sort((a, b) => b[1].L - a[1].L)) liste.push([ad, v.adet, v.anahtar]);
  for (const [ad, v] of kulplar) liste.push([ad, v.metre ? Math.ceil(v.adet * 10) / 10 : v.adet, v.anahtar]);
  const bf = proje.fiyat?.hirdavat || {};
  return liste.filter(([, n]) => n > 0).map(([ad, adet, anahtar]) => ({ ad, adet, anahtar, birim: bf[anahtar] ?? 0, tutar: adet * (bf[anahtar] ?? 0) }));
}

/**
 * Cam ve hazır alınacak kapaklar: camcıya / profilciye gidecek liste.
 * Aynı ölçü ve türdekiler tek satırda toplanır.
 */
export function camListesi(parcalar, proje) {
  const satir = new Map();
  for (const p of parcalar) {
    let tur, boy, en;
    if (p.malzeme === 'cam') { tur = `${CAM_TURU[p.camTuru] || p.camTuru} cam ${p.kalinlik} mm`; boy = p.boy; en = p.en; }
    else if (p.malzeme === 'aluminyum') { tur = `Alüminyum çerçeveli cam kapak (${CAM_TURU[proje.cam.tur]})`; boy = p.boy; en = p.en; }
    else continue;
    const k = `${p.malzeme}|${tur}|${boy}|${en}`;
    let s = satir.get(k);
    if (!s) { s = { malzeme: p.malzeme, tur, boy, en, adet: 0, nolar: [] }; satir.set(k, s); }
    s.adet++;
    s.nolar.push(p.no);
  }
  return [...satir.values()].map((s) => ({ ...s, m2: Math.round((s.boy * s.en * s.adet) / 1e4) / 100 }));
}

/** Bant metrajı (fire payı %10) ve kaba maliyet. */
export function maliyet(cozum, plan, proje) {
  const bantMm = cozum.parcalar.reduce((a, p) => a + bantUzunlugu(p), 0);
  const bantM = Math.ceil((bantMm / 1000) * 1.1);
  const f = proje.fiyat;
  const fiyatlar = { govde: f.levha, kapak: f.kapakLevha, arkalik: f.arkalikLevha };
  const kalemler = [];
  for (const k of Object.keys(plan)) {
    // Stoktan kullanılan artık levha bedava sayılır (zaten ödenmiş).
    const n = plan[k].levhalar.filter((l) => !l.artik).length;
    const a = plan[k].levhalar.length - n;
    kalemler.push({ ad: `${plan[k].ad} levha`, miktar: `${n} adet${a ? ` + ${a} artık` : ''}`, tutar: n * (fiyatlar[plan[k].malzeme] || 0) });
  }
  kalemler.push({ ad: `PVC bant ${proje.bant.kalinlik} mm`, miktar: `${bantM} m`, tutar: bantM * f.bantMetre });
  for (const [malz, ad, fiyat] of [['cam', 'Cam', f.camM2 || 0], ['aluminyum', 'Alüminyum cam kapak', f.aluminyumM2 || 0]]) {
    const m2 = camListesi(cozum.parcalar, proje).filter((s) => s.malzeme === malz).reduce((a, s) => a + s.m2, 0);
    if (m2 > 0) kalemler.push({ ad, miktar: `${sayiYaz(m2)} m²`, tutar: Math.round(m2 * fiyat) });
  }
  // Sarf: bant ve kavela tutkalı (gram), montaj vidası (%10 fireli).
  const s = sarfHesapla(cozum, proje);
  if (s.tutkalGr > 0) kalemler.push({ ad: 'Tutkal', miktar: `${Math.round(s.tutkalGr)} g`, tutar: Math.round((s.tutkalGr / 1000) * (f.tutkalKg || 0)) });
  if (s.vida > 0) kalemler.push({ ad: 'Montaj vidası (%10 fireli)', miktar: `${s.vida} adet`, tutar: Math.round(s.vida * (f.montajVidasi || 0)) });
  // Fason: kapak lake / membran (tek yüz m²), dışarıda ebatlama / CNC.
  if (f.kapakIslem === 'lake' || f.kapakIslem === 'membran') {
    const m2 = cozum.parcalar.filter((p) => p.malzeme === 'kapak').reduce((a, p) => a + (p.boy * p.en) / 1e6, 0);
    const bf = f.kapakIslem === 'lake' ? f.lakeM2 : f.membranM2;
    kalemler.push({ ad: `Kapak ${f.kapakIslem === 'lake' ? 'lake boya' : 'membran'} (fason)`, miktar: `${sayiYaz(m2)} m²`, tutar: Math.round(m2 * (bf || 0)) });
  }
  // Desenli kapak frezesi (shaker, klasik, çizgili): frezeli kapakların m²'si.
  const frezeli = cozum.parcalar.filter((p) => p.desen && p.frezeler?.length);
  if (frezeli.length) {
    const m2 = frezeli.reduce((a, p) => a + (p.boy * p.en) / 1e6, 0);
    kalemler.push({ ad: `Kapak frezesi (${frezeli.length} ön yüz)`, miktar: `${sayiYaz(m2)} m²`, tutar: Math.round(m2 * (f.kapakFrezeM2 ?? 0)) });
  }
  if (f.fasonLevha > 0) {
    const n = Object.values(plan).reduce((a, x) => a + x.levhalar.length, 0);
    kalemler.push({ ad: 'Ebatlama / CNC fason', miktar: `${n} levha`, tutar: n * f.fasonLevha });
  }
  return { bantM, kalemler, toplam: kalemler.reduce((a, k) => a + k.tutar, 0) };
}

function sayiYaz(v) {
  return String(Math.round(v * 100) / 100).replace('.', ',');
}

/** Tutkal (g) ve montaj vidası (adet, %10 fireli). */
export function sarfHesapla(cozum, proje) {
  const f = proje.fiyat || {};
  const bantM = cozum.parcalar.reduce((a, p) => a + bantUzunlugu(p), 0) / 1000;
  const h = Object.fromEntries(hirdavatListesi(cozum, proje).map((x) => [x.anahtar, x.adet]));
  const tutkalGr = bantM * (f.tutkalGrBantM ?? 5) + (h.kavela || 0) * (f.tutkalGrKavela ?? 2);
  // Menteşe 4 (çanak 2 + taban 2), ray çifti 8, askı takımı 4, boru tutucu 2.
  const ham = (h.mentese || 0) * 4 + ((h.ray || 0) + (h.rayGizli || 0) + (h.rayMetal || 0)) * 8 + (h.aski || 0) * 4 + (h.boruTutucu || 0) * 2;
  return { tutkalGr, vida: Math.ceil(ham * 1.1) };
}

/**
 * Modül başına fiyat (proje analizi): levha bedeli parçaların alanına,
 * bant metresine, hırdavat ve cam modülün kendisine göre paylaştırılır;
 * toplam teklif bu paylara göre bölünür, yani modül fiyatlarının toplamı
 * montaj hariç teklif toplamına eşittir.
 */
export function modulFiyatlari(cozum, plan, proje, hesap) {
  const f = proje.fiyat || {};
  const fiyatlar = { govde: f.levha, kapak: f.kapakLevha, arkalik: f.arkalikLevha };
  // Levha grubunun m² başı gerçek maliyeti (fire dahil).
  const m2Fiyat = new Map();
  for (const x of Object.values(plan)) {
    const levhaBedeli = x.levhalar.filter((l) => !l.artik).length * (fiyatlar[x.malzeme] || 0);
    const alan = x.levhalar.reduce((a, l) => a + l.yerlesim.reduce((b, y) => b + y.w * y.h, 0), 0) / 1e6;
    m2Fiyat.set(`${x.malzeme}|${x.renk}`, alan > 0 ? levhaBedeli / alan : 0);
  }
  const t = proje.teklif || {};
  const dogrudan = cozum.moduller.map((x) => {
    let malz = 0, bant = 0;
    for (const p of x.parcalar) {
      const anahtar = p.malzeme === 'govde' ? `govde|${proje.malzeme.govde.renk}` : p.malzeme === 'kapak' ? `kapak|${p.renk}` : `${p.malzeme}|`;
      malz += ((p.kesimBoy * p.kesimEn) / 1e6) * (m2Fiyat.get(anahtar) || 0);
      bant += (bantUzunlugu(p) / 1000) * 1.1 * (f.bantMetre || 0);
    }
    const tek = { parcalar: x.parcalar, moduller: [x] };
    const hird = hirdavatListesi(tek, proje).reduce((a, h) => a + h.tutar, 0);
    const cam = camListesi(x.parcalar, proje).reduce((a, s) => a + s.m2 * (s.malzeme === 'cam' ? f.camM2 || 0 : f.aluminyumM2 || 0), 0);
    const isc = x.parcalar.length && !(makineMi(x.m) && x.m.altTur !== 'bulasik') ? t.iscilikModul || 0 : 0;
    return malz + bant + hird + cam + isc;
  });
  const toplamDogrudan = dogrudan.reduce((a, v) => a + v, 0) || 1;
  // Montaj modüllere dağıtılmaz; kâr ve KDV ile ayrı satır.
  const kat = (1 + (t.karOrani || 0) / 100) * (1 + (t.kdv || 0) / 100);
  const montaj = (t.montaj || 0) * (cozum.daireSayisi || 1) * kat;
  const dagitilacak = hesap.toplam - montaj;
  return {
    moduller: cozum.moduller.map((x, i) => ({ no: x.no, ad: x.m.ad, projeOnEk: x.projeOnEk || '', daire: x.daire || 0, fiyat: Math.round((dogrudan[i] / toplamDogrudan) * dagitilacak) })),
    montaj: Math.round(montaj),
  };
}

/**
 * Teklif: malzeme + hırdavat + işçilik, üstüne kâr ve KDV.
 * İşçilik modül başına (makine boşluğu sayılmaz) + montaj.
 */
export function teklifHesapla(cozum, plan, proje) {
  const t = proje.teklif || {};
  const malz = maliyet(cozum, plan, proje).toplam;
  const hird = hirdavatListesi(cozum, proje).reduce((a, h) => a + h.tutar, 0);
  const modulSay = cozum.moduller.filter(({ m, parcalar }) => parcalar.length && !(makineMi(m) && m.altTur !== 'bulasik')).length;
  // Montaj daire başınadır.
  const iscilik = modulSay * (t.iscilikModul || 0) + (t.montaj || 0) * (cozum.daireSayisi || 1);
  const maliyetToplam = malz + hird + iscilik;
  const kar = Math.round(maliyetToplam * (t.karOrani || 0) / 100);
  const ara = maliyetToplam + kar;
  const kdv = Math.round(ara * (t.kdv || 0) / 100);
  return { malz, hird, iscilik, modulSay, maliyetToplam, kar, ara, kdv, toplam: ara + kdv };
}
