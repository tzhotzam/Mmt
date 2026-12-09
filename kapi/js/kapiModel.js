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

/**
 * Atölyenin iş emri payları (mm; Excel'de cm: 3, 2, 7, 5, 0,2, 1,3). Ölçülen net ölçüden:
 *   kasa üst = net en − kasaUst,  kasa boy = net boy − kasaBoy
 *   kanat net = kasa üst − kanatEn  ×  kasa boy − kanatBoy
 *   kanat ebatlama = kanat net − ebatlama,  kanat kaba = kanat net + kaba
 * Varsayılanlar atölyenin Excel iş emrindeki formüllerdir.
 */
export const OLCU_PAYLARI = { kasaUst: 30, kasaBoy: 20, kanatEn: 70, kanatBoy: 50, ebatlama: 2, kaba: 13, kasaKalinlik: 35 };
// İlk sürümde paylar yanlışlıkla mm diye cm değerleriyle girilmişti.
const ESKI_PAYLAR = { kasaUst: 3, kasaBoy: 2, kanatEn: 7, kanatBoy: 5, ebatlama: 0.2, kaba: 1.3 };

/** Ölçü birimi (ekranda ve iş emrinde; hesap hep mm). */
export const BIRIMLER = { cm: { ad: 'cm', bol: 10 }, mm: { ad: 'mm', bol: 1 } };
/** mm değeri seçili birimde, ondalık virgülle. */
export function birimYaz(v, birim = 'cm') {
  if (v === '' || v == null || !Number.isFinite(Number(v))) return '';
  const b = BIRIMLER[birim] || BIRIMLER.cm;
  return String(Math.round((Number(v) / b.bol) * 100) / 100).replace('.', ',');
}
/** Seçili birimde yazılan değer (virgül de olur) → mm. */
export function birimOku(metin, birim = 'cm') {
  const b = BIRIMLER[birim] || BIRIMLER.cm;
  return Math.round(Number(String(metin).trim().replace(',', '.')) * b.bol * 10) / 10;
}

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
    // giris: 'net' → en/boy ölçülen net ölçüdür, kanat (w, h) paylardan çıkar.
    //        'kanat' → w/h doğrudan kanat ölçüsüdür.
    olcu: { giris: 'net', en: 900, boy: 2070, w: 800, h: 2000, duvar: 200 },
    pay: { ...OLCU_PAYLARI },
    birim: 'cm',                // ekranda / iş emrinde ölçü birimi (Excel'deki gibi cm)
    yon: 'sol',                 // menteşe tarafı (kapıya karşıdan bakınca)
    adet: 1,
    // İş emri: birden çok ölçü satırı (model ve renk ortak). Seçili satır
    // olcu / yon / adet'e yansır; düzenleme seçili satıra yazılır.
    liste: [],
    aktif: 0,
    isEmri: { adres: '', iletisim: '', teslim: '', projeNo: '', kasaModel: 'STANDART', contaRenk: 'UYGUN', not: '35 MM MDF KASA\n10 CM BAŞLIK', doluFiyat: 0, camliFiyat: 0 },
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
  if (!BIRIMLER[p.birim]) p.birim = 'cm';
  // İlk sürümün cm değerli payları (3, 2, 7, 5…) → mm.
  if (k?.pay && Object.entries(ESKI_PAYLAR).every(([a, x]) => Number(k.pay[a]) === x)) {
    p.pay = { ...OLCU_PAYLARI, kasaKalinlik: p.pay.kasaKalinlik };
    if (p.olcu.giris === 'net') {
      p.olcu.en = r1(p.olcu.w + OLCU_PAYLARI.kasaUst + OLCU_PAYLARI.kanatEn);
      p.olcu.boy = r1(p.olcu.h + OLCU_PAYLARI.kasaBoy + OLCU_PAYLARI.kanatBoy);
      for (const s of Array.isArray(p.liste) ? p.liste : []) {
        if (s?.giris === 'net' && Number.isFinite(s.w)) {
          s.en = r1(s.w + OLCU_PAYLARI.kasaUst + OLCU_PAYLARI.kanatEn);
          s.boy = r1(s.h + OLCU_PAYLARI.kasaBoy + OLCU_PAYLARI.kanatBoy);
        }
      }
    }
  }
  // Eski kayıt (ölçü türü yok): girilen ölçü kanattı.
  if (k?.olcu && k.olcu.giris === undefined) {
    p.olcu.giris = 'kanat';
    p.olcu.en = r1(p.olcu.w + p.pay.kasaUst + p.pay.kanatEn);
    p.olcu.boy = r1(p.olcu.h + p.pay.kasaBoy + p.pay.kanatBoy);
  }
  if (!KAPI_MODELLERI[p.model]) p.model = 'duz';
  if (!PERVAZLAR[p.pervaz.model]) p.pervaz.model = 'duz';
  if (!KOLLAR[p.kol.model]) p.kol.model = 'duz';
  if (!KILITLER[p.kilit]) p.kilit = 'manyetik';
  if (!MENTESELER[p.mentese.model]) p.mentese.model = 'yaprak';
  for (const [a, x] of Object.entries(OLCU_PAYLARI)) {
    const n = Number(p.pay[a]);
    p.pay[a] = Number.isFinite(n) ? Math.max(-50, Math.min(100, n)) : x;
  }
  olcuyuCoz(p);
  p.olcu.duvar = sinirla(p.olcu.duvar, 80, 400);
  p.adet = Math.max(1, Math.round(p.adet || 1));
  if (!Array.isArray(p.liste)) p.liste = [];
  p.liste = p.liste.filter((s) => s && typeof s === 'object');
  p.aktif = Math.max(0, Math.min(p.liste.length - 1, Math.round(p.aktif || 0)));
  return p;
}

/**
 * Kanat ölçüsünü (olcu.w, olcu.h) net ölçüden çıkarır; kanat girişinde
 * net ölçüyü kanattan geri hesaplar (ikisi hep birbirini tutar).
 */
export function olcuyuCoz(k) {
  const o = k.olcu, py = k.pay || OLCU_PAYLARI;
  const enDus = py.kasaUst + py.kanatEn, boyDus = py.kasaBoy + py.kanatBoy;
  if (o.giris === 'net') {
    o.en = sinirla(o.en, 500 + enDus, 1200 + enDus);
    o.boy = sinirla(o.boy, 1700 + boyDus, 2600 + boyDus);
    o.w = r1(o.en - enDus);
    o.h = r1(o.boy - boyDus);
  } else {
    o.giris = 'kanat';
    o.w = sinirla(o.w, 500, 1200);
    o.h = sinirla(o.h, 1700, 2600);
    o.en = r1(o.w + enDus);
    o.boy = r1(o.h + boyDus);
  }
  return k;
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
  const py = k.pay || OLCU_PAYLARI;
  const net = k.olcu.giris === 'net';
  const pe = k.pervaz.en;
  // Atölye usulü (iş emri): kasa ve kanat net ölçüden paylarla.
  const kasaUst = r1(W + py.kanatEn), kasaBoy = r1(H + py.kanatBoy);
  // Kasa iç açıklığı: net girişte kasa üst / boy dış ölçüdür (gönyeli),
  // içi kasa kalınlığı kadar dar; kanat girişinde kanat + 3 mm yan/üst,
  // 8 mm alt boşluk.
  const kk = py.kasaKalinlik;
  const icGen = net ? Math.max(W, r1(kasaUst - 2 * kk)) : W + 2 * BOSLUK;
  const icYuk = net ? Math.max(H, r1(kasaBoy - kk)) : H + BOSLUK + ALT_BOSLUK;
  const altBosluk = net ? Math.max(0, r1(icYuk - H - BOSLUK)) : ALT_BOSLUK;
  // Duvar kaba açıklığı: net girişte ölçülen net ölçünün kendisi.
  const kabaGen = net ? k.olcu.en : icGen + 2 * KASA_KALINLIK + 20;  // (10 mm köpük payı)
  const kabaYuk = net ? k.olcu.boy : icYuk + KASA_KALINLIK + 10;
  const desen = kanatDeseni(k);
  const ms = menteseler(k);
  const n = k.adet;
  const pervazKal = PERVAZLAR[k.pervaz.model].kademe(pe).reduce((a, x) => Math.max(a, x[1]), 0);
  const uretim = {
    net: { en: k.olcu.en, boy: k.olcu.boy },
    kanat: { en: W, boy: H },
    ebatlama: { en: r1(W - py.ebatlama), boy: r1(H - py.ebatlama) },
    kaba: { en: r1(W + py.kaba), boy: r1(H + py.kaba) },
    kasaUst, kasaBoy, kasaDer: T,
    pervazBoy: r1(icYuk + pe),          // dıştan ölçü
    pervazUst: r1(icGen),               // içten ölçü
  };

  const kanatNot = `${KAPI_MODELLERI[k.model].ad} · iki yüz${desen.camlar.length ? ' · cam yeri boydan' : ''}`;
  const kesim = net ? [
    { ad: 'Kanat', adet: n, boy: H, en: W, kalinlik: KANAT_KALINLIK, not: `net · ebatlama ${uretim.ebatlama.boy} × ${uretim.ebatlama.en} · kaba ${uretim.kaba.boy} × ${uretim.kaba.en} · ${kanatNot}` },
    { ad: 'Kasa boy', adet: 2 * n, boy: kasaBoy, en: T, kalinlik: py.kasaKalinlik, not: 'kasa net' },
    { ad: 'Kasa üst', adet: n, boy: kasaUst, en: T, kalinlik: py.kasaKalinlik, not: 'kasa net' },
    { ad: 'Pervaz boy', adet: 4 * n, boy: uretim.pervazBoy, en: pe, kalinlik: pervazKal, not: 'dıştan ölçü · üst ucu 45°' },
    { ad: 'Pervaz üst', adet: 2 * n, boy: uretim.pervazUst, en: pe, kalinlik: pervazKal, not: 'içten ölçü · iki ucu 45°' },
  ] : [
    { ad: 'Kanat', adet: n, boy: H, en: W, kalinlik: KANAT_KALINLIK, not: kanatNot },
    { ad: 'Kasa dikme', adet: 2 * n, boy: icYuk + KASA_KALINLIK, en: T, kalinlik: KASA_KALINLIK, not: 'üstte kasa başlığına geçme' },
    { ad: 'Kasa başlık', adet: n, boy: icGen + 2 * KASA_KALINLIK, en: T, kalinlik: KASA_KALINLIK, not: '' },
    { ad: 'Pervaz dikme', adet: 4 * n, boy: icYuk + pe, en: pe, kalinlik: pervazKal, not: 'üst ucu 45° gönye' },
    { ad: 'Pervaz başlık', adet: 2 * n, boy: icGen + 2 * pe, en: pe, kalinlik: pervazKal, not: 'iki ucu 45° gönye' },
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
    W, H, T, icGen, icYuk, kabaGen, kabaYuk, altBosluk, desen, menteseler: ms, uretim,
    kesim, hirdavat, kalem, birim, toplam: birim * n,
  };
}

// ------------------------------------------------------------ iş emri satırları

const OLCU_ALANLARI = ['giris', 'en', 'boy', 'w', 'h', 'duvar'];

/** Seçili kapının ölçü satırı (iş emrindeki bir satır). */
export function satirYap(k, cam = kanatDeseni(k).camlar.length > 0) {
  const s = { yon: k.yon, adet: k.adet, cam };
  for (const a of OLCU_ALANLARI) s[a] = k.olcu[a];
  return s;
}

/** Seçili satırı kapının şimdiki ölçüsüyle günceller (liste boşsa kurar). */
export function listeSenkron(k) {
  if (!k.liste.length) {
    k.liste = [satirYap(k)];
    k.aktif = 0;
    return k;
  }
  const s = k.liste[k.aktif];
  k.liste[k.aktif] = { ...satirYap(k, s.cam), not: s.not };
  return k;
}

/** i. satırı seçer: ölçüsü, yönü ve adedi kapıya geçer. */
export function satirSec(k, i) {
  const s = k.liste[i];
  if (!s) return k;
  k.aktif = i;
  for (const a of OLCU_ALANLARI) if (s[a] !== undefined) k.olcu[a] = s[a];
  k.yon = s.yon === 'sag' ? 'sag' : 'sol';
  k.adet = Math.max(1, Math.round(s.adet || 1));
  return olcuyuCoz(k);
}

/** Satırın ölçüsüyle kapının kopyası (hesap için). */
export function satirKapi(k, s) {
  const c = { ...k, olcu: { ...k.olcu }, yon: s.yon === 'sag' ? 'sag' : 'sol', adet: Math.max(1, Math.round(s.adet || 1)) };
  for (const a of OLCU_ALANLARI) if (s[a] !== undefined) c.olcu[a] = s[a];
  return olcuyuCoz(c);
}

/**
 * Bütün iş emri: satır satır hesap, toplam adet (sağ / sol, dolu / camlı),
 * iş tutarı, birleşik kesim listesi ve hırdavat.
 * Birim fiyat: isEmri.doluFiyat / camliFiyat girildiyse o, yoksa hesap.
 */
export function isHesapla(k) {
  const liste = k.liste?.length ? k.liste : [satirYap(k)];
  const ie = k.isEmri || {};
  const satirlar = liste.map((s, i) => {
    const kk = satirKapi(k, s);
    const h = kapiHesapla(kk);
    const sabit = s.cam ? Number(ie.camliFiyat) : Number(ie.doluFiyat);
    const birim = sabit > 0 ? sabit : h.birim;
    return { no: i + 1, s, k: kk, h, birim, tutar: birim * kk.adet };
  });
  const top = (f) => satirlar.reduce((a, x) => a + f(x), 0);
  const kesim = new Map(), hirdavat = new Map();
  for (const x of satirlar) {
    for (const p of x.h.kesim) {
      const a = `${p.ad}|${p.boy}|${p.en}|${p.kalinlik}`;
      const v = kesim.get(a);
      if (v) v.adet += p.adet; else kesim.set(a, { ...p });
    }
    for (const p of x.h.hirdavat) {
      const v = hirdavat.get(p.ad);
      if (v) v.adet = r1(v.adet + p.adet); else hirdavat.set(p.ad, { ...p });
    }
  }
  const dolu = satirlar.filter((x) => !x.s.cam), camli = satirlar.filter((x) => x.s.cam);
  const grup = (l) => ({ adet: l.reduce((a, x) => a + x.k.adet, 0), tutar: l.reduce((a, x) => a + x.tutar, 0) });
  return {
    satirlar,
    adet: top((x) => x.k.adet),
    sag: top((x) => (x.k.yon === 'sag' ? x.k.adet : 0)),
    sol: top((x) => (x.k.yon === 'sol' ? x.k.adet : 0)),
    dolu: grup(dolu),
    camli: grup(camli),
    toplam: top((x) => x.tutar),
    kesim: [...kesim.values()],
    hirdavat: [...hirdavat.values()],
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
