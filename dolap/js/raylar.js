// Çekmece ray sistemleri ve kutu kesim formülleri.
//
// LW = çekmece bölümünün iç genişliği (iki yan / dikme arası)
// NL = ray boyu (nominal uzunluk). Ray, iç derinliğe sığan en uzun boydur.
//
// Üç aile:
//   yan    — teleskopik bilyalı ray kutunun yanına vidalanır. Kutu genişliği
//            LW − 2 × yan boşluğu; taban altan çakılır.
//   gizli  — alttan gizli (frenli, tam açılım) ray: kutunun altında kalır.
//            Kutu LW − 2 × yan boşluğu; taban yanların arasına, alt kenardan
//            yukarıda (rayın tırnağı için) oturur.
//   metal  — metal yanlı kutu (Tandembox, Legrabox, AlphaBox): yanlar
//            hırdavattır, levhadan yalnız TABAN ve ARKA kesilir. Ölçüler
//            markanın düşüm formülüyle (LW − x, NL − y).
//
// Rakamlar üreticilerin yayımladığı kesim formüllerine göre YAKLAŞIKTIR;
// kullandığınız serinin kataloğuyla karşılaştırıp gerekirse burada
// değiştirin. Bu dosya tarayıcıya bağlı değildir.

const ADIM = (a, b, s) => Array.from({ length: Math.floor((b - a) / s) + 1 }, (_, i) => a + i * s);

export const RAY_SISTEMLERI = {
  bilyali: {
    ad: 'Teleskopik bilyalı ray',
    kisa: 'Bilyalı ray',
    ornek: 'standart 45 mm bilyalı, yandan vidalı',
    aile: 'yan',
    yanBosluk: 13,          // her yanda ray payı
    boyDus: 0,              // kutu boyu = NL − boyDus
    taban: 'alt',           // altan çakma, arkalık malzemesinden
    derinlikPay: 10,        // iç derinlik ≥ NL + pay
    boylar: ADIM(250, 600, 50),
    delikY: 'orta',         // ray deliği kutu yüksekliğinin ortasında
    fiyat: 'ray',
  },
  gizli: {
    ad: 'Alttan gizli ray (frenli, tam açılım)',
    kisa: 'Gizli ray',
    ornek: 'Blum Tandem / Movento, Hettich Quadro, Samet Smart Slide',
    aile: 'gizli',
    yanBosluk: 5,           // kutu dış genişliği LW − 10
    boyDus: 10,             // kutu boyu NL − 10
    taban: 'ara',           // yanların arasına, gövde levhasından
    tabanYukari: 13,        // tabanın yan alt kenarından yüksekliği (ray tırnağı)
    derinlikPay: 13,
    boylar: [270, 300, 350, 400, 450, 500, 550, 600],
    yanKalinlik: 16,        // önerilen yan kalınlığı
    delikY: -8,             // ray deliği kutu alt kenarının 8 mm altında
    fiyat: 'rayGizli',
  },
  tandembox: {
    ad: 'Blum Tandembox (metal yan)',
    kisa: 'Tandembox',
    ornek: 'antaro / intivo, 16 mm taban ve arka',
    aile: 'metal',
    tabanEnDus: 75, tabanBoyDus: 24, arkaEnDus: 87,
    yukseklikler: { N: 68, M: 83, K: 115, D: 203 },   // yan yüksekliği
    arkaYukDus: 15,         // arka yüksekliği = yan − 15
    derinlikPay: 13,
    boylar: [270, 300, 350, 400, 450, 500, 550, 600, 650],
    delikY: -8,
    fiyat: 'rayMetal',
  },
  legrabox: {
    ad: 'Blum Legrabox (metal yan)',
    kisa: 'Legrabox',
    ornek: 'pure, 16 mm taban ve arka',
    aile: 'metal',
    tabanEnDus: 35, tabanBoyDus: 10, arkaEnDus: 38,
    yukseklikler: { N: 80, M: 90.5, K: 128.5, C: 177 },
    arkaYukDus: 20,
    derinlikPay: 13,
    boylar: [270, 300, 350, 400, 450, 500, 550, 600, 650],
    delikY: -8,
    fiyat: 'rayMetal',
  },
  alphabox: {
    ad: 'Samet AlphaBox / Hettich AvanTech (metal yan)',
    kisa: 'Metal kutu',
    ornek: '16 mm taban ve arka',
    aile: 'metal',
    tabanEnDus: 75, tabanBoyDus: 24, arkaEnDus: 87,
    yukseklikler: { S: 86, M: 118, L: 167, XL: 199 },
    arkaYukDus: 15,
    derinlikPay: 13,
    boylar: [300, 350, 400, 450, 500, 550],
    delikY: -8,
    fiyat: 'rayMetal',
  },
};

export const RAY_VARSAYILAN = { sistem: 'bilyali', delik: true };

/** Modülün ray sistemi (boş = projeninki). */
export function raySistemi(m, proje) {
  const kod = (m && m.ray) || proje.ray?.sistem || 'bilyali';
  return RAY_SISTEMLERI[kod] ? { ...RAY_SISTEMLERI[kod], kod } : { ...RAY_SISTEMLERI.bilyali, kod: 'bilyali' };
}

/** İç derinliğe sığan en uzun ray boyu (yoksa 0). */
export function rayBoyu(icDerinlik, sistem = 'bilyali') {
  const s = RAY_SISTEMLERI[sistem] || RAY_SISTEMLERI.bilyali;
  return [...s.boylar].reverse().find((r) => r <= icDerinlik - s.derinlikPay) ?? 0;
}

/** Metal kutuda çekmece önüne sığan en yüksek yan (harf, mm). */
export function metalYukseklik(s, onYukseklik) {
  const sirali = Object.entries(s.yukseklikler).sort((a, b) => a[1] - b[1]);
  let sec = sirali[0];
  for (const e of sirali) if (e[1] <= onYukseklik - 40) sec = e;
  return { harf: sec[0], h: sec[1] };
}

/**
 * Bir çekmece kutusunun kesim ölçüleri.
 * @param {object} s raySistemi() çıktısı
 * @param {number} LW bölüm iç genişliği
 * @param {number} NL ray boyu
 * @param {number} kutuH ahşap kutuda yan yüksekliği; metalde ön yüksekliği
 * @param {{t:number, ta:number}} k gövde ve arkalık kalınlığı
 */
export function kutuOlculeri(s, LW, NL, kutuH, k) {
  const { t, ta } = k;
  if (s.aile === 'metal') {
    const y = metalYukseklik(s, kutuH);
    return {
      aile: 'metal',
      harf: y.harf, yanH: y.h,
      dis: LW - 10,                                  // metal yanlar dahil dış genişlik (3B)
      boy: NL,
      taban: { en: LW - s.tabanEnDus, boy: NL - s.tabanBoyDus, kalinlik: t },
      arka: { en: LW - s.arkaEnDus, h: Math.max(40, y.h - s.arkaYukDus), kalinlik: t },
    };
  }
  const dis = LW - 2 * s.yanBosluk;
  const boy = NL - s.boyDus;
  if (s.taban === 'ara') {
    const tu = s.tabanYukari;
    return {
      aile: s.aile, dis, boy, yanH: kutuH,
      yan: { boy, h: kutuH },
      ayna: { en: dis - 2 * t, h: kutuH - tu - t },
      taban: { en: dis - 2 * t, boy: boy - 2 * t, kalinlik: t, yukari: tu },
    };
  }
  return {
    aile: s.aile, dis, boy, yanH: kutuH,
    yan: { boy, h: kutuH },
    ayna: { en: dis - 2 * t, h: kutuH },
    taban: { en: dis, boy, kalinlik: ta, yukari: -ta },
  };
}

/** Ray vida delikleri: önden 37 mm ve 32'lik sistemde rayın arka ucuna yakın. */
export function rayDelikleri(NL) {
  const arka = 37 + 32 * Math.max(1, Math.floor((NL - 100) / 32));
  return arka - 37 >= 96 ? [37, arka] : [37];
}

/** Hırdavat listesindeki ad. */
export function rayAdi(s, NL, harf) {
  if (s.aile === 'metal') return `${s.kisa}${harf ? ` ${harf}` : ''} ${NL} mm (metal yan + ray takımı)`;
  if (s.aile === 'gizli') return `Gizli ray ${NL} mm (takım, frenli)`;
  return `Çekmece rayı ${NL} mm (çift)`;
}
