// Kapak modelleri (ön yüz deseni): düz, çerçeveli (shaker), klasik profilli,
// hatlı, yatay çizgili, dikey lamel.
//
// Desen ön yüz koordinatında üretilir: u = soldan, v = alttan (mm). Parçaya
// konurken çizim koordinatına çevrilir (kapakta x = yükseklik, y = en).
// İşler ÖN yüzdedir: CNC'de levha ters çevrilip ayrı programla işlenir
// (menteşe çanağı ve kulp delikleri arka yüzde, normal programda).
//
// Bu dosya tarayıcıya bağlı değildir.

export const KAPAK_MODELLERI = {
  duz: { ad: 'Düz', aciklama: 'Freze yok' },
  cerceve: { ad: 'Çerçeveli', aciklama: 'Shaker: ortası cep frezeli' },
  klasik: { ad: 'Klasik', aciklama: 'Profil bıçaklı kabartma; uzun kapakta iki panel' },
  hat: { ad: 'Hatlı', aciklama: 'Kenardan içeride tek V kanal' },
  yatay: { ad: 'Yatay çizgili', aciklama: 'Eşit aralıklı yatay V kanallar' },
  dikey: { ad: 'Dikey lamel', aciklama: 'Sık dikey V kanallar' },
};

export const KAPAK_DESEN_VARSAYILAN = {
  model: 'duz',
  cerceve: 70,       // çerçeve / profil eni (mm)
  aralik: 100,       // yatay çizgi aralığı (mm)
  lamel: 40,         // dikey lamel aralığı (mm)
  cepDerinlik: 4,    // shaker cebi (mm)
  vDerinlik: 3,      // V kanal (mm); 90° V uçta kanal eni = 2 × derinlik
  profilDerinlik: 6, // klasik profil (mm)
};

/** Projenin ve modülün kapak deseni ayarı. */
export function desenAyari(m, proje) {
  const a = { ...KAPAK_DESEN_VARSAYILAN, ...(proje?.kapakDesen || {}) };
  if (m?.kapakDesen && KAPAK_MODELLERI[m.kapakDesen]) a.model = m.kapakDesen;
  if (!KAPAK_MODELLERI[a.model]) a.model = 'duz';
  return a;
}

const KUCUK = 60;   // panelin en dar iç ölçüsü

/** En dar iç ölçü kalsın diye çerçeveyi küçült; olmazsa null. */
function cerceveEni(a, W, H, alt = 25) {
  const c = Math.min(a.cerceve, (Math.min(W, H) - KUCUK) / 2);
  return c >= alt ? r1(c) : null;
}

/**
 * Ön yüz deseni.
 * @returns {{ cepler: Array<{u0,v0,u1,v1,derinlik}>, kanallar: Array<{takim:'v'|'profil', noktalar:number[][], kapali:boolean, derinlik:number, en:number}> } | null}
 */
export function desenUret(a, W, H) {
  const cepler = [], kanallar = [];
  const dik = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [r1(u), r1(v)]);
  switch (a.model) {
    case 'cerceve': {
      const c = cerceveEni(a, W, H);
      if (c === null) return null;
      cepler.push({ u0: c, v0: c, u1: r1(W - c), v1: r1(H - c), derinlik: a.cepDerinlik });
      break;
    }
    case 'klasik': {
      const c = cerceveEni(a, W, H, 35);
      if (c === null) return null;
      const en = 12;
      // Uzun kapakta iki panel: alt panel kısa, arada kuşak (çerçeve eni).
      if (H >= 1000 && W >= 250) {
        const orta = r1(H * 0.42);
        kanallar.push({ takim: 'profil', noktalar: dik(c, c, W - c, orta - c / 2), kapali: true, derinlik: a.profilDerinlik, en });
        kanallar.push({ takim: 'profil', noktalar: dik(c, orta + c / 2, W - c, H - c), kapali: true, derinlik: a.profilDerinlik, en });
      } else {
        kanallar.push({ takim: 'profil', noktalar: dik(c, c, W - c, H - c), kapali: true, derinlik: a.profilDerinlik, en });
      }
      break;
    }
    case 'hat': {
      const c = cerceveEni({ ...a, cerceve: a.cerceve * 0.7 }, W, H, 20);
      if (c === null) return null;
      kanallar.push({ takim: 'v', noktalar: dik(c, c, W - c, H - c), kapali: true, derinlik: a.vDerinlik, en: 2 * a.vDerinlik });
      break;
    }
    case 'yatay':
    case 'dikey': {
      const yatay = a.model === 'yatay';
      const boy = yatay ? H : W;
      const n = Math.round(boy / Math.max(15, yatay ? a.aralik : a.lamel));
      if (n < 2) return null;
      for (let i = 1; i < n; i++) {
        const s = r1((boy * i) / n);
        // Kenardan kenara açık kanal (uçlar 2 mm dışarı taşar, kenar temiz çıkar).
        const noktalar = yatay ? [[-2, s], [W + 2, s]] : [[s, -2], [s, H + 2]];
        kanallar.push({ takim: 'v', noktalar, kapali: false, derinlik: a.vDerinlik, en: 2 * a.vDerinlik });
      }
      break;
    }
    default:
      return null;
  }
  return { cepler, kanallar };
}

/**
 * Parçaya desen koy. p.desen ön yüz koordinatında (3B ve cephe çizimi),
 * p.frezeler çizim koordinatında (DXF, G-code, parça çizimi).
 * @param onden (u, v) → çizim [x, y]
 */
export function desenKoy(p, a, W, H, onden) {
  if (a.model === 'duz') return;
  const d = desenUret(a, W, H);
  if (!d) return;
  p.desen = { model: a.model, w: W, h: H, ...d };
  const xy = (u, v) => onden(u, v).map(r1);
  p.frezeler = [
    ...d.cepler.map((c) => {
      const [[x0, y0], [x1, y1]] = [xy(c.u0, c.v0), xy(c.u1, c.v1)];
      return { tur: 'cep', yuz: 'on', x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), derinlik: c.derinlik };
    }),
    ...d.kanallar.map((k) => ({ tur: 'kanal', yuz: 'on', takim: k.takim, kapali: k.kapali, derinlik: k.derinlik, en: k.en, noktalar: k.noktalar.map(([u, v]) => xy(u, v)) })),
  ];
}

/** Bir parçanın ön yüz freze yolu uzunluğu (m) ve cep alanı (m²): fiyat için. */
export function frezeOlcusu(p) {
  let m = 0, m2 = 0;
  for (const f of p.frezeler || []) {
    if (f.tur === 'cep') { m2 += ((f.x1 - f.x0) * (f.y1 - f.y0)) / 1e6; m += (2 * (f.x1 - f.x0 + f.y1 - f.y0)) / 1000; }
    else {
      const n = f.noktalar;
      for (let i = 1; i < n.length + (f.kapali ? 1 : 0); i++) {
        const a = n[i - 1], b = n[i % n.length];
        m += Math.hypot(b[0] - a[0], b[1] - a[1]) / 1000;
      }
    }
  }
  return { m, m2 };
}

function r1(v) {
  return Math.round(v * 10) / 10;
}

/** Koyu renk mi (çizgi rengini seçmek için). */
export function koyuMu(hex) {
  const n = parseInt(String(hex).slice(1), 16);
  return ((n >> 16) & 255) * 0.299 + ((n >> 8) & 255) * 0.587 + (n & 255) * 0.114 < 120;
}

/** Kapak modeli önizlemesi (SVG, 40 × 60 kapak). */
export function desenSvg(model, renk = '#e9e6df') {
  const c = koyuMu(renk) ? '#d1d5db' : '#4b5563';
  const r = (x, y, w, h, ek = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${ek}/>`;
  const cz = (x1, y1, x2, y2, w = 1.2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  let ic = '';
  if (model === 'cerceve') ic = r(9, 9, 26, 46, `fill="none" stroke="${c}" stroke-width="1.4"`) + r(11, 11, 22, 42, `fill="none" stroke="${c}" stroke-opacity=".35"`);
  else if (model === 'klasik') {
    ic = r(9, 9, 26, 18, `fill="none" stroke="${c}" stroke-width="2"`) + r(12, 12, 20, 12, `fill="none" stroke="${c}" stroke-opacity=".45"`) +
      r(9, 31, 26, 24, `fill="none" stroke="${c}" stroke-width="2"`) + r(12, 34, 20, 18, `fill="none" stroke="${c}" stroke-opacity=".45"`);
  } else if (model === 'hat') ic = r(7, 7, 30, 50, `fill="none" stroke="${c}" stroke-width="1.2"`);
  else if (model === 'yatay') ic = [1, 2, 3, 4, 5].map((i) => cz(2, 2 + i * 10, 42, 2 + i * 10)).join('');
  else if (model === 'dikey') ic = [1, 2, 3, 4, 5, 6, 7, 8].map((i) => cz(2 + i * 4.44, 2, 2 + i * 4.44, 62, 1)).join('');
  return `<svg viewBox="-12 -2 68 68" aria-hidden="true">${r(2, 2, 40, 60, `fill="${renk}" stroke="#5a6573" stroke-width="1.2"`)}${ic}</svg>`;
}
