// İç kapı: modeller, renkler, pervaz, menteşe, kol, kilit; ölçü, kesim
// listesi, hırdavat ve fiyat. Tarayıcıya bağlı değildir.
//
// Kanat ön yüz koordinatı: u = soldan (kapıya karşıdan bakınca), v = alttan,
// mm. Desen iki yüzde aynıdır (arka yüz u'da aynalı).

export const KANAT_KALINLIK = 40;
export const KASA_KALINLIK = 40;       // kasa profilinin yüz eni
export const BOSLUK = 3;               // kanat ile kasa arası (yan ve üst)
export const ALT_BOSLUK = 8;           // kanat altı (zemin)

/** Kanat desenleri. kod: katalog kodu gibi kısa ad. */
export const KAPI_MODELLERI = {
  duz: { ad: 'Düz', kod: '001', aciklama: 'Düz yüzey, freze yok' },
  tekPanel: { ad: 'Tek panel', kod: '101', aciklama: 'Kenardan çerçeve, ortası cep (shaker)' },
  ikiPanel: { ad: 'Klasik 2 panel', kod: '5F2', aciklama: 'Profil bıçaklı iki panel: üst uzun, alt kısa' },
  ucPanel: { ad: 'Klasik 3 panel', kod: '5F3', aciklama: 'Profil bıçaklı üç eşit panel' },
  dortKare: { ad: 'Dört kare', kod: '704', aciklama: '2 × 2 profilli panel' },
  hatli: { ad: 'Hatlı', kod: '701', aciklama: 'Kenardan içeride tek V kanal' },
  yatay: { ad: 'Yatay çizgili', kod: '703', aciklama: 'Eşit aralıklı yatay V kanallar' },
  dikey: { ad: 'Dikey çizgili', kod: '7F2', aciklama: 'Sık dikey V kanallar' },
  ustCam: { ad: 'Üst camlı', kod: '06', aciklama: 'Üstte cam, altta cep panel' },
  serit: { ad: 'Cam şeritli', kod: '005', aciklama: 'Kol tarafında dikey ince cam' },
};

export const RENKLER = [
  { id: 'matBeyaz', ad: 'Mat Lake Beyaz', hex: '#f2f1ec', yuzey: 'mat', grup: 'Lake' },
  { id: 'ral9010', ad: 'Lake RAL 9010', hex: '#f1ede1', yuzey: 'mat', grup: 'Lake' },
  { id: 'parlakBeyaz', ad: 'Parlak Lake Beyaz', hex: '#f7f7f5', yuzey: 'parlak', grup: 'Lake' },
  { id: 'kirikBeyaz', ad: 'Kırık Beyaz', hex: '#ece6d8', yuzey: 'mat', grup: 'Lake' },
  { id: 'aytasi', ad: 'Soft Touch Aytaşı', hex: '#d9d5cd', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'vizon', ad: 'Soft Touch Vizon', hex: '#b9ada0', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'koyuVizon', ad: 'Soft Touch Koyu Vizon', hex: '#968a7d', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'kayaGri', ad: 'Soft Touch Kaya Gri', hex: '#8d8f8c', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'antrasit', ad: 'Soft Touch Antrasit', hex: '#4a4d51', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'siyah', ad: 'Soft Touch Siyah', hex: '#232427', yuzey: 'soft', grup: 'Soft touch' },
  { id: 'adacayi', ad: 'Adaçayı Yeşili', hex: '#9aa594', yuzey: 'mat', grup: 'Renkli lake' },
  { id: 'gece', ad: 'Gece Mavisi', hex: '#2f3e55', yuzey: 'mat', grup: 'Renkli lake' },
  { id: 'kiremit', ad: 'Kiremit', hex: '#a8644a', yuzey: 'mat', grup: 'Renkli lake' },
  { id: 'mese', ad: 'Doğal Meşe', hex: '#b78f62', yuzey: 'mat', grup: 'Ahşap desen', doku: 'ahsap' },
  { id: 'ceviz', ad: 'Amerikan Ceviz', hex: '#6b4a33', yuzey: 'mat', grup: 'Ahşap desen', doku: 'ahsap' },
  { id: 'tik', ad: 'Tik', hex: '#93673f', yuzey: 'mat', grup: 'Ahşap desen', doku: 'ahsap' },
  { id: 'beyazMese', ad: 'Beyaz Meşe', hex: '#d8c8b0', yuzey: 'mat', grup: 'Ahşap desen', doku: 'ahsap' },
];

export const PERVAZLAR = {
  // kademe: duvardan dışa katmanlar [en, kalınlık]; açıklık tarafına hizalı.
  duz: { ad: 'Düz', kademe: (e) => [[e, 12]] },
  pahli: { ad: 'Pahlı', kademe: (e) => [[e, 10], [e - 10, 14]] },
  basamakli: { ad: 'Basamaklı', kademe: (e) => [[e, 10], [Math.round(e * 0.6), 18]] },
  klasik: { ad: 'Klasik profil', kademe: (e) => [[e, 10], [Math.round(e * 0.78), 15], [Math.round(e * 0.45), 22]] },
};
export const PERVAZ_ENLERI = [70, 80, 90, 100];

export const METAL_RENKLER = {
  siyah: { ad: 'Mat siyah', hex: '#1f1f21', metal: 0.35 },
  nikel: { ad: 'Saten nikel', hex: '#b9bcbf', metal: 0.85 },
  krom: { ad: 'Krom', hex: '#dfe2e5', metal: 1 },
  altin: { ad: 'Altın', hex: '#c9a24f', metal: 0.9 },
  bronz: { ad: 'Bronz', hex: '#7d5c3b', metal: 0.8 },
};

export const MENTESELER = {
  yaprak: { ad: 'Yaprak menteşe' },
  gizli: { ad: 'Gizli menteşe' },
};

export const KOLLAR = {
  duz: { ad: 'Düz kol', aciklama: 'Yuvarlak rozet, düz kol' },
  kare: { ad: 'Kare rozet', aciklama: 'Kare rozetli düz kol' },
  ince: { ad: 'İnce kol', aciklama: 'Minimal ince kol' },
  kavis: { ad: 'Kavisli kol', aciklama: 'Ucu aşağı kıvrık kol' },
  topuz: { ad: 'Topuz', aciklama: 'Yuvarlak topuz' },
};

export const KILITLER = {
  manyetik: { ad: 'Manyetik kilit', aciklama: 'Sessiz dil; oda kapısı' },
  wc: { ad: 'WC kilidi', aciklama: 'Banyo / WC: içeriden döner mandal' },
  anahtar: { ad: 'Silindirli', aciklama: 'Anahtarlı (barel)' },
  yok: { ad: 'Kilitsiz', aciklama: 'Yalnız dil' },
};

export const STANDART_GENISLIK = [700, 750, 800, 850, 900];
export const STANDART_YUKSEKLIK = [1950, 2000, 2050, 2100];

export function varsayilanKapi() {
  return {
    ad: 'İç kapı',
    musteri: '',
    model: 'ikiPanel',
    renk: 'aytasi',
    pervaz: { model: 'basamakli', en: 80 },
    mentese: { model: 'yaprak', renk: 'siyah' },
    kol: { model: 'duz', renk: 'siyah' },
    kilit: 'manyetik',
    olcu: { w: 800, h: 2000, duvar: 200 },
    yon: 'sol',                 // menteşe tarafı (kapıya karşıdan bakınca)
    adet: 1,
    desen: { cerceve: 110, cepDerinlik: 5, vDerinlik: 3, profilDerinlik: 6 },
    // Fiyatlar (₺, KDV dahil).
    fiyat: {
      kanat: 4200,              // düz kanat, standart ölçü
      modelEk: { tekPanel: 600, ikiPanel: 950, ucPanel: 1100, dortKare: 1150, hatli: 450, yatay: 650, dikey: 750, ustCam: 1400, serit: 1100 },
      genisM2: 2600,            // standarttan büyük alanın m² farkı
      kasa: 1700,
      pervazM: 95,              // bir yüz, metre
      pervazModelEk: { pahli: 15, basamakli: 25, klasik: 45 },
      mentese: { yaprak: 140, gizli: 690 },
      kol: { duz: 480, kare: 540, ince: 620, kavis: 650, topuz: 320 },
      kilit: { manyetik: 470, wc: 430, anahtar: 650, yok: 160 },
      montaj: 850,
    },
  };
}

/** Eksik alanları varsayılanla tamamlar (eski kayıt, paylaşılan bağlantı). */
export function kapiBirlestir(k) {
  const v = varsayilanKapi();
  const derin = (a, b) => {
    for (const key of Object.keys(b || {})) {
      if (b[key] && typeof b[key] === 'object' && !Array.isArray(b[key]) && a[key] && typeof a[key] === 'object') derin(a[key], b[key]);
      else if (b[key] !== undefined) a[key] = b[key];
    }
    return a;
  };
  const p = derin(v, k || {});
  if (!KAPI_MODELLERI[p.model]) p.model = 'duz';
  if (!PERVAZLAR[p.pervaz.model]) p.pervaz.model = 'duz';
  if (!KOLLAR[p.kol.model]) p.kol.model = 'duz';
  if (!KILITLER[p.kilit]) p.kilit = 'manyetik';
  if (!MENTESELER[p.mentese.model]) p.mentese.model = 'yaprak';
  p.olcu.w = sinirla(p.olcu.w, 500, 1200);
  p.olcu.h = sinirla(p.olcu.h, 1700, 2600);
  p.olcu.duvar = sinirla(p.olcu.duvar, 80, 400);
  p.adet = Math.max(1, Math.round(p.adet || 1));
  return p;
}

export function renkBul(id) {
  return RENKLER.find((r) => r.id === id) || RENKLER[0];
}

const sinirla = (v, a, b) => Math.max(a, Math.min(b, Number(v) || a));
const r1 = (v) => Math.round(v * 10) / 10;

/**
 * Kanat deseni, ön yüz koordinatında.
 * @returns {{ cepler: Array, kanallar: Array, camlar: Array }}
 */
export function kanatDeseni(k) {
  const W = k.olcu.w, H = k.olcu.h, a = k.desen;
  const c = Math.min(a.cerceve, (W - 120) / 2);
  const cepler = [], kanallar = [], camlar = [];
  const dik = (u0, v0, u1, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [r1(u), r1(v)]);
  const profil = (u0, v0, u1, v1) => kanallar.push({ takim: 'profil', noktalar: dik(u0, v0, u1, v1), kapali: true, derinlik: a.profilDerinlik, en: 14 });
  const v = (noktalar, kapali = false) => kanallar.push({ takim: 'v', noktalar, kapali, derinlik: a.vDerinlik, en: 2 * a.vDerinlik });
  switch (k.model) {
    case 'tekPanel':
      cepler.push({ u0: c, v0: c, u1: r1(W - c), v1: r1(H - c), derinlik: a.cepDerinlik });
      break;
    case 'ikiPanel': {
      const orta = r1(H * 0.36);
      profil(c, c, W - c, orta - c / 2);
      profil(c, orta + c / 2, W - c, H - c);
      break;
    }
    case 'ucPanel': {
      const ic = (H - 4 * c) / 3;
      for (let i = 0; i < 3; i++) profil(c, c + i * (ic + c), W - c, c + i * (ic + c) + ic);
      break;
    }
    case 'dortKare': {
      const iw = (W - 3 * c) / 2, ih = (H - 3 * c) / 2;
      for (const i of [0, 1]) for (const j of [0, 1]) profil(c + i * (iw + c), c + j * (ih + c), c + i * (iw + c) + iw, c + j * (ih + c) + ih);
      break;
    }
    case 'hatli':
      v(dik(c * 0.8, c * 0.8, W - c * 0.8, H - c * 0.8), true);
      break;
    case 'yatay': {
      const n = Math.round(H / 250);
      for (let i = 1; i < n; i++) { const s = r1((H * i) / n); v([[-2, s], [W + 2, s]]); }
      break;
    }
    case 'dikey': {
      const n = Math.round(W / 100);
      for (let i = 1; i < n; i++) { const s = r1((W * i) / n); v([[s, -2], [s, H + 2]]); }
      break;
    }
    case 'ustCam': {
      const orta = r1(H * 0.42);
      cepler.push({ u0: c, v0: c, u1: r1(W - c), v1: r1(orta - c / 2), derinlik: a.cepDerinlik });
      camlar.push({ u0: c, v0: r1(orta + c / 2), u1: r1(W - c), v1: r1(H - c) });
      break;
    }
    case 'serit': {
      // Kol tarafında (menteşenin karşısı) dikey ince cam.
      const sw = 110, kenar = 150;
      const u0 = k.yon === 'sol' ? W - kenar - sw : kenar;
      camlar.push({ u0: r1(u0), v0: 250, u1: r1(u0 + sw), v1: r1(H - 250) });
      break;
    }
    default:
      break;
  }
  return { cepler, kanallar, camlar };
}

/** Menteşe sayısı ve konumları (alttan, mm). */
export function menteseler(k) {
  const H = k.olcu.h;
  const n = H > 2100 || k.mentese.model === 'gizli' && H > 2050 ? 4 : 3;
  const ust = H - 200, alt = 250;
  return Array.from({ length: n }, (_, i) => r1(alt + ((ust - alt) * i) / (n - 1)));
}

export const KOL_YUKSEKLIK = 1000;     // yerden kol ekseni
export const KOL_AKS = 50;             // kanat kenarından kol eksenine (backset)

/** Ölçüler, kesim listesi, hırdavat, fiyat. */
export function kapiHesapla(k) {
  const { w: W, h: H, duvar: T } = k.olcu;
  const pe = k.pervaz.en;
  const icGen = W + 2 * BOSLUK;                    // kasa iç açıklığı
  const icYuk = H + BOSLUK + ALT_BOSLUK;
  const kabaGen = icGen + 2 * KASA_KALINLIK + 20;  // duvar kaba açıklığı (10 mm köpük payı)
  const kabaYuk = icYuk + KASA_KALINLIK + 10;
  const desen = kanatDeseni(k);
  const ms = menteseler(k);
  const n = k.adet;

  const kesim = [
    { ad: 'Kanat', adet: n, boy: H, en: W, kalinlik: KANAT_KALINLIK, not: `${KAPI_MODELLERI[k.model].ad} · iki yüz${desen.camlar.length ? ' · cam yeri boydan' : ''}` },
    { ad: 'Kasa dikme', adet: 2 * n, boy: icYuk + KASA_KALINLIK, en: T, kalinlik: KASA_KALINLIK, not: 'üstte kasa başlığına geçme' },
    { ad: 'Kasa başlık', adet: n, boy: icGen + 2 * KASA_KALINLIK, en: T, kalinlik: KASA_KALINLIK, not: '' },
    { ad: 'Pervaz dikme', adet: 4 * n, boy: icYuk + pe, en: pe, kalinlik: PERVAZLAR[k.pervaz.model].kademe(pe).reduce((a, x) => Math.max(a, x[1]), 0), not: 'üst ucu 45° gönye' },
    { ad: 'Pervaz başlık', adet: 2 * n, boy: icGen + 2 * pe, en: pe, kalinlik: PERVAZLAR[k.pervaz.model].kademe(pe).reduce((a, x) => Math.max(a, x[1]), 0), not: 'iki ucu 45° gönye' },
  ];
  for (const c of desen.camlar) {
    kesim.push({ ad: 'Cam (buzlu)', adet: n, boy: r1(c.v1 - c.v0 + 16), en: r1(c.u1 - c.u0 + 16), kalinlik: 4, not: 'çıtalı; 8 mm bindirme' });
  }

  const metal = (r) => METAL_RENKLER[r]?.ad.toLocaleLowerCase('tr-TR') || '';
  const contaM = r1(((2 * icYuk + icGen) * n) / 1000);
  const hirdavat = [
    { ad: `${MENTESELER[k.mentese.model].ad} (${metal(k.mentese.renk)})`, adet: ms.length * n, anahtar: 'mentese' },
    { ad: `${KOLLAR[k.kol.model].ad} takımı (${metal(k.kol.renk)})`, adet: n, anahtar: 'kol' },
    { ad: KILITLER[k.kilit].ad + (k.kilit === 'anahtar' ? ' + barel' : ''), adet: n, anahtar: 'kilit' },
    { ad: 'Kasa contası', adet: contaM, birim: 'm', anahtar: 'conta' },
    { ad: 'Montaj köpüğü', adet: n, anahtar: 'kopuk' },
  ];

  // Fiyat: kanat (model + ölçü farkı) + kasa + pervaz + menteşe + kol + kilit + montaj.
  const f = k.fiyat;
  const stdAlan = 0.9 * 2.1;
  const fark = Math.max(0, (W * H) / 1e6 - stdAlan);
  const pervazM = ((2 * (icYuk + pe) + icGen + 2 * pe) * 2) / 1000;
  const kalem = [
    { ad: `Kanat · ${KAPI_MODELLERI[k.model].ad}`, tutar: f.kanat + (f.modelEk[k.model] || 0) + Math.round(fark * f.genisM2) },
    { ad: 'Kasa', tutar: f.kasa },
    { ad: `Pervaz · ${PERVAZLAR[k.pervaz.model].ad} ${pe} mm (iki yüz)`, tutar: Math.round(pervazM * (f.pervazM + (f.pervazModelEk[k.pervaz.model] || 0)) * (pe / 80)) },
    { ad: `${MENTESELER[k.mentese.model].ad} × ${ms.length}`, tutar: ms.length * (f.mentese[k.mentese.model] || 0) },
    { ad: KOLLAR[k.kol.model].ad, tutar: f.kol[k.kol.model] || 0 },
    { ad: KILITLER[k.kilit].ad, tutar: f.kilit[k.kilit] || 0 },
    { ad: 'Montaj', tutar: f.montaj },
  ];
  const birim = kalem.reduce((a, x) => a + x.tutar, 0);
  return {
    W, H, T, icGen, icYuk, kabaGen, kabaYuk, desen, menteseler: ms,
    kesim, hirdavat, kalem, birim, toplam: birim * n,
  };
}

/**
 * Kanat parçası (dolap CNC çıktısıyla uyumlu): çizimde x = yükseklik,
 * y = genişlik. Ön yüz frezeleri p.frezeler; arka yüz için ayrı parça
 * (u aynalı) arkaParca ile alınır. Tek cam yeri p.pencere (boydan kesilir).
 */
export function kanatParcasi(k, yuz = 'on') {
  const { w: W, h: H } = k.olcu;
  const d = kanatDeseni(k);
  const ayna = yuz === 'arka';
  const xy = (u, v) => [r1(v), r1(ayna ? W - u : u)];
  const p = {
    no: yuz === 'arka' ? 'K1-A' : 'K1', ad: yuz === 'arka' ? 'Kanat arka yüz' : 'Kanat',
    boy: H, en: W, kesimBoy: H, kesimEn: W, dx: 0, dy: 0, kalinlik: KANAT_KALINLIK,
    delikler: [], kenarDelik: [],
    frezeler: [
      ...d.cepler.map((c) => {
        const [[x0, y0], [x1, y1]] = [xy(c.u0, c.v0), xy(c.u1, c.v1)];
        return { tur: 'cep', yuz: 'on', x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1), derinlik: c.derinlik };
      }),
      ...d.kanallar.map((c) => ({ tur: 'kanal', yuz: 'on', takim: c.takim, kapali: c.kapali, derinlik: c.derinlik, en: c.en, noktalar: c.noktalar.map(([u, v]) => xy(u, v)) })),
    ],
  };
  const cam = d.camlar[0];
  if (cam) {
    const [[x0, y0], [x1, y1]] = [xy(cam.u0, cam.v0), xy(cam.u1, cam.v1)];
    p.pencere = { x0: Math.min(x0, x1), y0: Math.min(y0, y1), x1: Math.max(x0, x1), y1: Math.max(y0, y1) };
  }
  return p;
}

/** Tek parçalık "levha": kanat, kenarlarda 20 mm pay. */
export function kanatLevhasi(k, yuz = 'on') {
  const p = kanatParcasi(k, yuz);
  return { w: p.boy + 40, h: p.en + 40, yerlesim: [{ x: 20, y: 20, w: p.boy, h: p.en, dondu: false, parca: p }] };
}
