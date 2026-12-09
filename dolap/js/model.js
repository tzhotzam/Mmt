// Proje modeli: malzeme, levha, hırdavat ölçüleri ve modül şablonları.
// Bütün ölçüler milimetredir. Bu dosya tarayıcıya bağlı değildir.

import { CNC_VARSAYILAN } from './gcode.js';
import { KAPAK_DESEN_VARSAYILAN } from './kapaklar.js';
import { RAY_VARSAYILAN, raySistemi } from './raylar.js';
import { ISLEM_VARSAYILAN } from './islemler.js';

/** Hırdavat delme ölçüleri. Üretici kataloğuna göre değiştirilebilir. */
let sayac = 0;

export const HIRDAVAT = {
  minifix: {
    kamCap: 15, kamDerinlik: 13,   // yatay parçanın yüzünde eksantrik yuvası
    kamMesafe: 24,                 // kam merkezinin parça ucuna uzaklığı
    civataCap: 5, civataDerinlik: 11, // yan parçanın iç yüzünde cıvata deliği
    kenarCap: 8, kenarDerinlik: 34,   // yatay parçanın ucunda (kenar) cıvata geçişi
  },
  kavela: { cap: 8, yuzDerinlik: 12, kenarDerinlik: 28, kaydir: 32 },
  vida: { cap: 7, kenarCap: 5, kenarDerinlik: 45 },        // 7×50 konfirmat
  mentese: {
    kapCap: 35, kapDerinlik: 13,
    kapMerkez: 22,                 // çanak merkezinin kapak kenarına uzaklığı
    tabanCap: 5, tabanDerinlik: 10, tabanOn: 37, tabanAralik: 32,
    ucBosluk: 100,                 // ilk/son menteşenin kapak ucuna uzaklığı
  },
  rafPimi: { cap: 5, derinlik: 10, on: 37, arka: 37, alt: 6, adim: 32 },
  kulp: { cap: 5, kenar: 40, uc: 80 },
};

export const LEVHA_HAZIR = [
  { ad: '2800 × 2070 (sunta / MDF-lam)', w: 2800, h: 2070 },
  { ad: '3660 × 1830', w: 3660, h: 1830 },
  { ad: '2440 × 1220', w: 2440, h: 1220 },
  { ad: '2100 × 2800 (dik)', w: 2100, h: 2800 },
];

/** Örnek projede kullanılan renkler (kimlikler renkler.js'ten). */
export const RENK_VARSAYILAN = {
  govde: 'Kastamonu Entegre|Vision|D152',       // D152 Opak Beyaz
  kapak: 'Kastamonu Entegre|Evogloss|P110',     // Evogloss P110 Antrasit
  ustKapak: 'Kastamonu Entegre|Evogloss|P100',  // Evogloss P100 Beyaz
};

/**
 * Alt dolap türleri. Makine yerlerinde gövde yoktur: tezgâh üstten geçer.
 * Ankastre bulaşık makinesine yalnız ön panel kesilir (makineye vidalanır).
 */
export const ALT_TURLERI = {
  normal: { ad: 'Normal dolap', ozel: {} },
  evye: { ad: 'Evye dolabı', ozel: { ad: 'Evye dolabı', w: 800, altTur: 'evye', rafSayisi: 0 } },
  firin: { ad: 'Fırın altı (ankastre fırın + ocak)', ozel: { ad: 'Fırın + ocak', w: 600, altTur: 'firin', rafSayisi: 0 } },
  bulasik: { ad: 'Bulaşık makinesi (ankastre)', ozel: { ad: 'Bulaşık makinesi', w: 600, altTur: 'bulasik' } },
  bulasikSolo: { ad: 'Bulaşık makinesi (solo, boşluk)', ozel: { ad: 'Bulaşık makinesi', w: 600, altTur: 'bulasikSolo' } },
  camasir: { ad: 'Çamaşır makinesi (boşluk)', ozel: { ad: 'Çamaşır makinesi', w: 600, altTur: 'camasir' } },
  dolgu: { ad: 'Dolgu / pervaz (yalnız ön panel)', ozel: { ad: 'Dolgu', w: 100, altTur: 'dolgu' } },
};

/** Boy dolap türleri. */
export const BOY_TURLERI = {
  normal: { ad: 'Normal boy dolap', ozel: {} },
  firin: { ad: 'Fırın kolonu (fırın + mikrodalga)', ozel: { ad: 'Fırın kolonu', w: 600, boyTur: 'firin', rafSayisi: 1, ustRafSayisi: 1 } },
  buzdolabi: { ad: 'Buzdolabı yeri + üst dolap', ozel: { ad: 'Buzdolabı', w: 700, boyTur: 'buzdolabi' } },
};

/** Üst dolap türleri. */
export const UST_TURLERI = {
  normal: { ad: 'Normal üst dolap', ozel: {} },
  davlumbaz: { ad: 'Davlumbaz yeri (+ üstte kısa dolap)', ozel: { ad: 'Davlumbaz', w: 600, ustTur: 'davlumbaz' } },
  dolgu: { ad: 'Dolgu / pervaz (yalnız ön panel)', ozel: { ad: 'Dolgu', w: 100, ustTur: 'dolgu' } },
};

/** Duvardaki engeller: dolaplar bunlara çarpmadan dizilir. */
export const ENGEL_TURLERI = {
  kolon: { ad: 'Kolon', w: 300, y: 0, h: 9999, d: 250 },
  pencere: { ad: 'Pencere', w: 1000, y: 1000, h: 1200, d: 0 },
  kapi: { ad: 'Kapı', w: 900, y: 0, h: 2100, d: 0 },
  tesisat: { ad: 'Tesisat / priz', w: 100, y: 300, h: 150, d: 0 },
};

export function engel(tip, ozel = {}) {
  const v = ENGEL_TURLERI[tip];
  return { id: `e${Date.now().toString(36)}${(sayac++).toString(36)}`, tip, duvar: 'A', x: 0, w: v.w, y: v.y, h: v.h, d: v.d, onune: false, ...ozel };
}

/** Gövdesi olmayan makine yeri mi? */
export function makineMi(m) {
  return m.tip === 'alt' && ['bulasik', 'bulasikSolo', 'camasir'].includes(m.altTur);
}

/** Gövdesiz dolgu (pervaz) paneli mi? */
export function dolguMu(m) {
  return (m.tip === 'alt' && m.altTur === 'dolgu') || (m.tip === 'ust' && m.ustTur === 'dolgu');
}

export function evyeMi(m) {
  return m.tip === 'alt' && m.altTur === 'evye';
}

/** Ara bölme yapılabilen dolap mı? (normal alt / üst) */
export function bolmeliOlabilir(m) {
  return (m.tip === 'alt' && ['normal', 'evye'].includes(m.altTur || 'normal')) ||
    (m.tip === 'ust' && (m.ustTur || 'normal') === 'normal');
}

/** Bölüm sayısı ve her bölümün içeriği ('raf' | 'cekmece'). */
export function bolumler(m) {
  const n = bolmeliOlabilir(m) ? Math.max(0, Math.min(3, Math.round(m.bolme || 0))) + 1 : 1;
  const varsayilan = m.kapak === 'cekmece' && m.tip === 'alt' ? 'cekmece' : 'raf';
  return Array.from({ length: n }, (_, i) => {
    const b = (m.bolumler || [])[i];
    return n > 1 && (b === 'raf' || (b === 'cekmece' && m.tip === 'alt')) ? b : varsayilan;
  });
}

export function varsayilanProje() {
  const ust = RENK_VARSAYILAN.ustKapak;
  return {
    ad: 'Mutfak',
    adet: 1,                        // aynı projeden kaç daire / takım
    ekProjeler: [],                 // aynı kesim planına eklenen başka projeler
    // Mekân: duvar ölçüleri ve engeller (kolon, pencere, kapı, tesisat).
    // L mutfakta köşe A duvarının solundadır; B duvarı köşeden başlar.
    mekan: {
      tip: 'duz',
      duvarA: 3750,
      duvarB: 2400,
      tavan: 2700,
      engeller: [engel('pencere', { x: 450, w: 800 })],
    },
    malzeme: {
      govde: { ad: '18 mm beyaz sunta', kalinlik: 18, renk: RENK_VARSAYILAN.govde },
      kapak: { ad: '18 mm MDF-lam', kalinlik: 18, renk: RENK_VARSAYILAN.kapak },
      arkalik: { ad: '8 mm sunta', kalinlik: 8 },
    },
    levha: { w: 2800, h: 2070, kenarPay: 10, aralik: 10, damar: false, yontem: 'cnc', testere: 4.4 },
    bant: { kalinlik: 0.8, kesimdenDus: true },
    baglanti: 'minifix',           // minifix | kavela | minifix+kavela | vida
    kapakBosluk: 3,
    islem: JSON.parse(JSON.stringify(ISLEM_VARSAYILAN)),   // yüzey işlemleri (islemler.js)
    ray: { ...RAY_VARSAYILAN },
    etiket: { sablon: 'a4', kod: 'qr' },   // parça etiketi: a4 | rulo; qr | barkod | ikisi       // çekmece ray sistemi (raylar.js) ve ray delikleri
    kulp: { model: 'cubuk', aralik: 128, renk: 'inox' },   // kulplar.js: cubuk | dugme | profil | gola | basac | yok
    // Kapak modeli (ön yüz frezesi), kapaklar.js: duz | cerceve | klasik | hat | yatay | dikey
    kapakDesen: { ...KAPAK_DESEN_VARSAYILAN },
    ayakYukseklik: 100,
    baza: true,
    tac: { var: false, h: 60 },         // üst ve boy dolabın üstünde taç (kapak malzemesi)
    isikBandi: { var: false, h: 40 },   // üst dolabın altında ışık bandı (LED'i gizler)
    ustAltKot: 1450,                // üst dolapların yerden alt kotu
    tezgah: true,
    tezgahRenk: '',                 // boş = gri; Technotop / Neotop dekoru seçilebilir
    ozelRenkler: [],                // projede kullanılan kendi renklerim (dosyayla taşınır)
    // Camlı kapak: MDF çerçevede pencere boydan kesilir, arkaya cam lambası oyulur.
    cam: { tur: 'seffaf', cerceve: 60, lamba: 10, lambaDerinlik: 8, kalinlik: 4, bosluk: 1.5 },
    fiyat: {
      levha: 1650, kapakLevha: 2400, arkalikLevha: 650, bantMetre: 9, camM2: 650, aluminyumM2: 3200,
      // Hırdavat birim fiyatları (₺). Ray: çift fiyatı.
      hirdavat: { minifix: 4, kavela: 0.5, vida: 1.5, mentese: 55, rafPimi: 1, kulp: 75, ayak: 15, aski: 40, tepsi: 450, ray: 260, rayGizli: 950, rayMetal: 2600, boru: 120, boruTutucu: 15, kulpDugme: 45, kulpProfil: 350, gola: 420, basac: 85 },
      // Sarf ve fason
      tutkalKg: 180, tutkalGrBantM: 5, tutkalGrKavela: 2,   // bant tutkalı g/m, kavela tutkalı g/adet
      montajVidasi: 0.4,                                    // ₺/adet; %10 fire eklenir
      kapakIslem: 'yok', lakeM2: 1400, membranM2: 950,      // kapak fasonu (tek yüz m²)
      kapakFrezeM2: 300,                                    // desenli kapak frezesi (kapak m²)
      fasonLevha: 0,                                        // dışarıda ebatlama / CNC (₺/levha)
    },
    // Müşteri teklifi: işçilik modül başına, montaj götürü, kâr ve KDV yüzde.
    teklif: { musteri: '', iscilikModul: 1200, montaj: 3000, karOrani: 25, kdv: 20, gecerlilik: 15 },
    // Ebatlama yöntemi ve CNC (G-code) ayarları.
    cnc: JSON.parse(JSON.stringify(CNC_VARSAYILAN)),
    moduller: [
      modul('alt', { ad: 'Çekmeceli', w: 450, kapak: 'cekmece', cekmeceSayisi: 3 }),
      modul('alt', ALT_TURLERI.evye.ozel),
      modul('alt', ALT_TURLERI.firin.ozel),
      modul('alt', ALT_TURLERI.bulasik.ozel),
      modul('ust', { ad: 'Üst dolap', w: 450, kapakRenk: ust }),
      modul('ust', { ...UST_TURLERI.davlumbaz.ozel, kapakRenk: ust }),
      modul('ust', { ad: 'Vitrin', w: 600, kapakRenk: ust, cam: 'cerceve' }),
      modul('boy', { ad: 'Kiler', w: 600 }),
      modul('boy', BOY_TURLERI.buzdolabi.ozel),
    ],
  };
}

/** Tipine göre makul ölçülerle yeni modül. */
export function modul(tip, ozel = {}) {
  const ortak = {
    id: `m${Date.now().toString(36)}${(sayac++).toString(36)}`,
    tip,
    ad: { alt: 'Alt dolap', ust: 'Üst dolap', boy: 'Boy dolap' }[tip],
    duvar: 'A',                    // A | B (L mutfakta)
    kose: false,                   // kör köşe dolabı (L mutfakta A duvarının ilk dolabı)
    kapak: 'otomatik',             // otomatik | tek | cift | cekmece | yok
    mentese: 'sol',                // tek kapakta menteşe tarafı
    kapakRenk: '',                 // boş = projenin kapak rengi
    kulpModel: '',                 // boş = projenin kulpu
    kapakDesen: '',                // boş = projenin kapak modeli
    ray: '',                       // boş = projenin ray sistemi
    led: false,                    // üst: alt tablanın altında LED kanalı
    kabloDelik: 0,                 // kablo deliği çapı (0 = yok)
    cam: 'yok',                    // yok | cerceve (MDF + cam, CNC) | aluminyum (hazır)
    altTur: 'normal',              // alt: normal | evye | firin | bulasik | bulasikSolo | camasir
    boyTur: 'normal',              // boy: normal | firin | buzdolabi
    ustTur: 'normal',              // üst: normal | davlumbaz
    bolme: 0,                      // ara dikme sayısı (0-3)
    bolumler: [],                  // bölüm içerikleri: raf | cekmece
    asmaKot: 0,                    // alt: duvara asma, yerden alt kotu (0 = ayaklı)
    tezgahYok: false,              // alt: tezgâh gelmez (banyo, vestiyer, TV)
    ustTabla: false,               // alt: kuşak yerine tam üst tabla (üstü görünen dolap)
    aski: false,                   // boy: sabit rafın altında askı borusu (gardırop)
    cekmeceSayisi: 3,
  };
  const tipler = {
    alt: { w: 600, h: 720, d: 560, rafSayisi: 1 },
    ust: { w: 600, h: 720, d: 320, rafSayisi: 1, kisaH: 360 },
    boy: {
      w: 600, h: 2000, d: 560, rafSayisi: 2, ustRafSayisi: 1, sabitRaf: 1100,
      firinAlt: 700, mikrodalga: true, kopruH: 400,
    },
  };
  return { ...ortak, ...tipler[tip], ...ozel };
}

/** Kapağı çözülmüş hâli: 'otomatik' → genişliğe göre tek/çift. */
export function kapakTuru(m) {
  if (m.kapak === 'otomatik') return m.w > 600 ? 'cift' : 'tek';
  if (m.kapak === 'cekmece' && m.tip !== 'alt') return 'tek';
  return m.kapak;
}

export const CAM_TURU = { seffaf: 'Şeffaf', fume: 'Füme', buzlu: 'Buzlu' };

/** Modül ölçülerini mantıklı aralıkta tutar, uyarıları döner. */
export function dogrula(proje) {
  const uyarilar = [];
  const t = proje.malzeme.govde.kalinlik;
  const cam = proje.cam;
  const mh = HIRDAVAT.mentese;
  if (proje.moduller.some((m) => m.cam === 'cerceve')) {
    if (cam.cerceve - cam.lamba < mh.kapMerkez + mh.kapCap / 2 + 3) {
      uyarilar.push(`Camlı kapak: ${cam.cerceve} mm çerçevede cam lambası menteşe çanağına çok yakın; çerçeve en az ${mh.kapMerkez + mh.kapCap / 2 + 3 + cam.lamba} mm olmalı.`);
    }
    if (cam.lambaDerinlik >= proje.malzeme.kapak.kalinlik - 4) {
      uyarilar.push(`Camlı kapak: ${cam.lambaDerinlik} mm lamba ${proje.malzeme.kapak.kalinlik} mm kapakta çerçeveyi zayıflatır.`);
    }
  }
  for (const m of proje.moduller) {
    const ad = `${m.ad} (${m.w})`;
    if (dolguMu(m)) {
      if (m.w > 200) uyarilar.push(`${ad}: dolgu ${m.w} mm geniş; 200 mm üstünde dolap ya da açık raf daha uygun.`);
      continue;
    }
    if (makineMi(m)) {
      const std = m.altTur === 'camasir' ? [600] : [450, 600];
      if (!std.includes(m.w)) uyarilar.push(`${ad}: makine yeri genelde ${std.join(' ya da ')} mm; makinenin ölçüsünü kontrol edin.`);
      if (m.h + proje.ayakYukseklik < 820) uyarilar.push(`${ad}: tezgâh altı ${m.h + proje.ayakYukseklik} mm; çoğu makine 820 mm ister.`);
      continue;
    }
    if (m.w < 4 * t + 100) uyarilar.push(`${ad}: genişlik çok dar.`);
    if (m.d < 150) uyarilar.push(`${ad}: derinlik çok az.`);
    const nb = bolumler(m).length;
    const ic = (m.w - 2 * t - (nb - 1) * t) / nb;
    if (m.rafSayisi > 0 && ic > 900 && kapakTuru(m) !== 'cekmece') {
      uyarilar.push(`${ad}: ${ic} mm açıklıkta raf sehim yapar; ara dikme ya da 25 mm raf düşünün.`);
    }
    if (m.cam === 'cerceve' && ['tek', 'cift'].includes(kapakTuru(m))) {
      const kw = (kapakTuru(m) === 'cift' ? m.w / 2 : m.w) - 2 * cam.cerceve;
      if (kw < 80) uyarilar.push(`${ad}: kapak camlı çerçeve için dar; pencere ${Math.round(kw)} mm kalıyor.`);
    }
    if (kapakTuru(m) === 'tek' && m.w > 600 && nb === 1 && !m.kose) {
      uyarilar.push(`${ad}: ${m.w} mm tek kapak ağır olur; çift kapak önerilir.`);
    }
    if (m.tip === 'boy' && m.boyTur === 'firin') {
      const ust = m.firinAlt + 590 + 18 + (m.mikrodalga ? 380 + 18 : 0);
      if (m.firinAlt < 200 || ust > m.h - 150) uyarilar.push(`${ad}: fırın ve mikrodalga gövdeye sığmıyor; fırın alt kotunu ya da gövde yüksekliğini değiştirin.`);
      if (m.w < 600) uyarilar.push(`${ad}: ankastre fırın için iç genişlik en az 560 mm olmalı (dolap 600).`);
    }
    if (m.tip === 'boy' && m.boyTur === 'buzdolabi' && (m.kopruH < 200 || m.kopruH > m.h - 1500)) {
      uyarilar.push(`${ad}: buzdolabı üstü dolap ${m.kopruH} mm; buzdolabına en az 1500 mm yer kalmalı.`);
    }
    if (m.tip === 'alt' && m.altTur === 'firin' && m.w < 600) {
      uyarilar.push(`${ad}: ankastre fırın 600 mm dolap ister.`);
    }
    if (m.tip === 'boy' && (m.boyTur || 'normal') === 'normal' && (m.sabitRaf < 300 || m.sabitRaf > m.h - 300)) {
      uyarilar.push(`${ad}: sabit raf yüksekliği gövdenin içinde kalmalı (300…${m.h - 300}).`);
    }
    if (m.tip === 'alt' && (kapakTuru(m) === 'cekmece' || bolumler(m).includes('cekmece'))) {
      const rs = raySistemi(m, proje);
      const ic = m.d - proje.malzeme.arkalik.kalinlik;
      const enKisa = Math.min(...rs.boylar) + rs.derinlikPay;
      if (ic < enKisa) uyarilar.push(`${ad}: ${rs.kisa} için derinlik yetmiyor (iç derinlik en az ${enKisa} mm).`);
      if (rs.aile === 'gizli' && t > rs.yanKalinlik) {
        uyarilar.push(`${ad}: gizli ray ${rs.yanKalinlik} mm çekmece yanı ister; ${t} mm gövdeyle kutu içi ${2 * (t - rs.yanKalinlik)} mm daralır, rayın uygunluğunu kontrol edin.`);
      }
    }
  }
  return uyarilar;
}

/** Eski/eksik kayıtları güncel varsayılanlarla tamamlar. */
export function projeBirlestir(kayit) {
  const v = varsayilanProje();
  const derin = (a, b) => {
    for (const k of Object.keys(b || {})) {
      if (b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && a[k] && typeof a[k] === 'object') derin(a[k], b[k]);
      else if (b[k] !== undefined) a[k] = b[k];
    }
    return a;
  };
  const { moduller, ...geri } = kayit || {};
  const p = derin(v, geri);
  // Eski kayıt: kulp aralığı → kulp modeli (0 = kulpsuz).
  if (kayit && !kayit.kulp && kayit.kulpAraligi !== undefined) {
    p.kulp = kayit.kulpAraligi > 0 ? { model: 'cubuk', aralik: kayit.kulpAraligi, renk: 'inox' } : { model: 'yok', aralik: 128, renk: 'inox' };
  }
  // Mekân bilgisi olmayan eski kayıt: örnek pencere eklenmesin, duvar dolaplara göre.
  if (kayit && !kayit.mekan) {
    const alt = (moduller || []).filter((m) => m && m.tip !== 'ust').reduce((a, m) => a + (m.w || 0), 0);
    p.mekan = { tip: 'duz', duvarA: Math.max(1000, alt), duvarB: 2400, tavan: 2700, engeller: [] };
  }
  if (Array.isArray(moduller)) {
    p.moduller = moduller
      .filter((m) => m && ['alt', 'ust', 'boy'].includes(m.tip))
      .map((m) => ({ ...modul(m.tip), ...m }));
  }
  return p;
}
