// Kapak, gövde ve tezgâh renk kataloğu.
//
// Kastamonu Entegre: ürün kataloğundan (kastamonu.js) otomatik çıkarılan 314
// dekor; ortalama renk ve numune dokusu (assets/kastamonu-dekor.jpg). AGT:
// bayi ve dağıtıcı listelerinden derlenen adlar, ton yaklaşık. "Kendi
// renklerim": kullanıcının eklediği renk ya da numune fotoğrafı.
// Ekrandaki ton YAKLAŞIKTIR: müşteriye göstermeden önce gerçek numuneyle
// karşılaştırın.
//
// yuzey: 'parlak' | 'mat'                → 3B'de yansıma
// doku:  'ahsap' | 'mermer' | 'foto'     → 3B'de ve renk kartında desen
//        (foto: karo = sprite karo numarası ya da foto = data URL)

import { DEKORLAR, KARO } from './kastamonu.js';

const G = (marka, grup) => (kod, ad, hex, yuzey = 'mat', doku = null) =>
  ({ id: `${marka}|${kod || ad}|${yuzey}`, marka, grup, kod, ad, hex, yuzey, doku, gizli: true });

const egParlak = G('Kastamonu Entegre', 'Evogloss · parlak');
const egMat = G('Kastamonu Entegre', 'Evogloss · soft mat');
const kDuz = G('Kastamonu Entegre', 'MDFLam / Suntalam · düz renk');
const kAhsap = G('Kastamonu Entegre', 'MDFLam / Suntalam · ahşap');
const kFantazi = G('Kastamonu Entegre', 'MDFLam / Suntalam · fantazi');
const genel = (ad, hex, yuzey = 'mat', doku = null) =>
  ({ id: ad, marka: 'Genel', grup: 'Genel', kod: '', ad, hex, yuzey, doku });

export const KATALOG = [
  egParlak('', 'Beyaz', '#f4f4f1', 'parlak'),
  egParlak('', 'Bianco', '#f7f5ee', 'parlak'),
  egParlak('', 'Galaksi Beyaz', '#eeedea', 'parlak'),
  egParlak('', 'Beyaz İnci', '#f1eee6', 'parlak'),
  egParlak('', 'Krem', '#ece2cc', 'parlak'),
  egParlak('', 'Vizon', '#b5a594', 'parlak'),
  egParlak('', 'Açık Oksit Gri', '#a7a5a0', 'parlak'),
  egParlak('', 'Koyu Oksit Gri', '#5c5b59', 'parlak'),
  egParlak('', 'Antrasit', '#3a3d42', 'parlak'),
  egParlak('', 'Siyah İnci', '#1e1e22', 'parlak'),
  egParlak('', 'Siyah', '#141416', 'parlak'),

  egMat('', 'Lake Beyaz', '#f1f0eb'),
  egMat('', 'Krem', '#e8dfcb'),
  egMat('', 'Fırtına Gri', '#7c8186'),
  egMat('', 'Koyu Gri', '#4a4d52'),
  egMat('', 'Siyah', '#1b1b1d'),

  kDuz('D152', 'Opak Beyaz', '#f2f1ec'),
  kDuz('D104', 'Fildişi', '#ece4d0'),
  kDuz('D162', 'Sedef', '#e4ddd0'),
  kDuz('D216', 'Latte', '#c9b49a'),
  kDuz('D143', 'Antrasit', '#45484d'),
  kDuz('D107', 'Siyah', '#1c1c1e'),

  kAhsap('A351', 'Huş', '#d9c3a0', 'mat', 'ahsap'),
  kAhsap('A393', 'Doğal Huş', '#d4b98f', 'mat', 'ahsap'),
  kAhsap('A303', 'N. Kayın', '#d2a77a', 'mat', 'ahsap'),
  kAhsap('A339', 'Yenice Meşe', '#b88f5f', 'mat', 'ahsap'),
  kAhsap('A353', 'Teak', '#9a6a3f', 'mat', 'ahsap'),
  kAhsap('A364', 'Marbella Kiraz', '#9c5a3c', 'mat', 'ahsap'),
  kAhsap('A354', 'Bosfor', '#8a6a4f', 'mat', 'ahsap'),
  kAhsap('A316', 'Wenge', '#3e2e24', 'mat', 'ahsap'),

  kFantazi('F255', 'Carrara', '#ecebe8', 'mat', 'mermer'),
  kFantazi('F239', 'Trend Bej', '#cbbfa9'),
  kFantazi('F251', 'Vegas Bej', '#c4b39b'),
  kFantazi('F238', 'Trend Gri', '#8f8d88'),

  // Eski projelerle uyum için genel renkler (ilk sürümde bunlar vardı).
  genel('Beyaz', '#eeeeea'),
  genel('Krem', '#e9dfc8'),
  genel('Açık meşe', '#c9a46c', 'mat', 'ahsap'),
  genel('Ceviz', '#7a5234', 'mat', 'ahsap'),
  genel('Antrasit', '#3c4046'),
  genel('Adaçayı', '#8da38a'),
  genel('Lacivert', '#24324d'),
];

// ---- Kastamonu Entegre (katalogdan) ----
const tr = (s) => s.toLocaleLowerCase('tr-TR').replace(/(^|[\s.\-/])(\p{L})/gu, (_, a, b) => a + b.toLocaleUpperCase('tr-TR'));
const TEZGAH_SERI = new Set(['Neotop (tezgâh)', 'Technotop (tezgâh)']);
for (const [seri, kod, ad, hex, karo, ps] of DEKORLAR) {
  const soft = /SOFT MAT|S\. TOUCH/.test(ad);
  const parlak = seri === 'Evogloss' ? !soft : seri.startsWith('Glossmax') || ps === 'PS80' || ps === 'PS12';
  // Desenli olanlar numune dokusuyla, düz renkler ortalama renkle.
  const desenli = /^[AF]/.test(kod) || (seri === 'Evogloss' && /^P[23]/.test(kod)) || /GALAXY|GALAKSİ|MATRİKS|OKSİT|BRUSH|INOX|METAL/.test(ad);
  let grup;
  if (seri === 'Vision') grup = { D: 'Vision · düz renk', A: 'Vision · ahşap', F: 'Vision · fantazi' }[kod[0]];
  else if (seri === 'Evogloss') grup = parlak ? 'Evogloss · parlak' : 'Evogloss · soft mat';
  else grup = seri;
  KATALOG.push({
    id: `Kastamonu Entegre|${seri}|${kod}`, marka: 'Kastamonu Entegre', seri, grup, kod,
    ad: tr(ad), hex, yuzey: parlak ? 'parlak' : 'mat', doku: desenli ? 'foto' : null, karo,
    tezgah: TEZGAH_SERI.has(seri), ps,
  });
}

// ---- AGT (bayi / dağıtıcı listelerinden; kod yok, ton yaklaşık) ----
const agt = (ad, hex, yuzey = 'mat', doku = null) =>
  ({ id: `AGT|${ad}|${yuzey}`, marka: 'AGT', grup: 'AGT', kod: '', ad, hex, yuzey, doku });
KATALOG.push(
  agt('Polar White', '#f3f3f1'), agt('Bianco', '#f4f1ea'), agt('Krem', '#efe6d2'), agt('Sahara Krem', '#e3d6bd'),
  agt('Yeni Gri', '#9a9894'), agt('Elite Grey', '#8e9091'), agt('Slate Grey', '#6f7377'), agt('Croco Grey', '#7b7b78'),
  agt('Antrasit', '#3e4043'), agt('London Blues', '#3c4b5e'), agt('Light Grey (Akrilux HG)', '#c9cbcc', 'parlak'),
  agt('Antrasit (Akrilux HG)', '#3a3c3f', 'parlak'), agt('Krem (Akrilux HG)', '#efe5cf', 'parlak'),
  agt('Timber Light', '#cdb79a', 'mat', 'ahsap'), agt('Peru Meşe', '#b38a5e', 'mat', 'ahsap'),
  agt('Açık Ceviz', '#8a6446', 'mat', 'ahsap'), agt('Natural Touch', '#a88a6a', 'mat', 'ahsap'),
);

// Genel ve AGT gruplarını sona al: kartelada önce Kastamonu görünsün.
KATALOG.sort((a, b) => (a.marka === 'Kastamonu Entegre' ? 0 : a.marka === 'AGT' ? 1 : 2) - (b.marka === 'Kastamonu Entegre' ? 0 : b.marka === 'AGT' ? 1 : 2));

const SOZLUK = new Map(KATALOG.map((r) => [r.id, r]));

// ---- Kendi renklerim ----
// Kullanıcının eklediği renkler: { id, marka, kod, ad, hex, yuzey, doku, foto? }.
// Projede kullanılan özel renkler proje dosyasına da gömülür (başka
// bilgisayarda açılınca kaybolmasın).
const OZEL_GRUP = 'Kendi renklerim';
export function ozelRenkleriKaydet(liste = []) {
  for (const [id, r] of SOZLUK) if (r.ozel) SOZLUK.delete(id);
  for (let i = KATALOG.length - 1; i >= 0; i--) if (KATALOG[i].ozel) KATALOG.splice(i, 1);
  for (const r of liste) {
    if (!r?.id) continue;
    const g = { ...r, grup: OZEL_GRUP, ozel: true, yuzey: r.yuzey || 'mat', doku: r.foto ? 'foto' : r.doku || null };
    KATALOG.push(g);
    SOZLUK.set(g.id, g);
  }
}

/** Arama: kod, ad, marka ya da seri içinde geçen (Türkçe büyük/küçük harf duyarsız). */
export function renkAra(metin, { tezgah = false } = {}) {
  const q = String(metin || '').toLocaleLowerCase('tr-TR').trim();
  return KATALOG.filter((r) => !r.gizli && (tezgah ? r.tezgah || r.marka === 'Genel' || r.ozel : !r.tezgah) &&
    (!q || `${r.kod} ${r.ad} ${r.marka} ${r.seri || ''} ${r.grup}`.toLocaleLowerCase('tr-TR').includes(q)));
}

/** Kimliğe göre renk; bilinmeyen kimlik için yedek. */
export function renkBul(id, yedek = 'Beyaz') {
  return SOZLUK.get(id) || SOZLUK.get(yedek) || KATALOG[0];
}

/** Kısa, insanın okuyacağı ad: "Evogloss Antrasit (parlak)", "A339 Yenice Meşe". */
export function renkAdi(id) {
  const r = renkBul(id);
  if (r.marka === 'Genel') return r.ad;
  if (r.ozel) return [r.marka, r.kod, r.ad].filter(Boolean).join(' ');
  if (r.marka === 'AGT') return `AGT ${r.ad}${r.yuzey === 'parlak' ? ' (parlak)' : ''}`;
  if (r.gizli && r.grup.startsWith('Evogloss')) return `Evogloss ${r.ad} (${r.yuzey === 'parlak' ? 'parlak' : 'mat'})`;
  if (r.seri === 'Evogloss') return `Evogloss ${r.kod} ${r.ad}${/soft mat/i.test(r.ad) ? '' : r.yuzey === 'parlak' ? ' (parlak)' : ''}`;
  if (r.seri && r.seri !== 'Vision') return `${r.seri.replace(/ \(tezgâh\)/, '')} ${r.kod} ${r.ad}`;
  return `${r.kod} ${r.ad}`.trim();
}

/** Gruplara ayrılmış katalog (arayüzdeki kartela için). */
export function gruplar({ tezgah = false } = {}) {
  const m = new Map();
  for (const r of KATALOG) {
    if (r.gizli || (tezgah ? !(r.tezgah || r.marka === 'Genel' || r.ozel) : r.tezgah)) continue;
    if (!m.has(r.grup)) m.set(r.grup, []);
    m.get(r.grup).push(r);
  }
  return [...m].map(([grup, renkler]) => ({ grup, renkler }));
}

export { KARO };

/** Renk kartı için CSS arka planı: düz, parlak (ışık yansıması), ahşap, mermer. */
export function renkCss(id) {
  const r = renkBul(id);
  const katman = [];
  if (r.yuzey === 'parlak') {
    katman.push('linear-gradient(135deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.08) 38%, rgba(255,255,255,0) 55%, rgba(0,0,0,0.12) 100%)');
  }
  if (r.doku === 'ahsap') {
    katman.push('repeating-linear-gradient(92deg, rgba(0,0,0,0.10) 0 2px, rgba(0,0,0,0) 2px 7px, rgba(255,255,255,0.06) 7px 9px, rgba(0,0,0,0) 9px 15px)');
  }
  // Tek tırnak: bu metin HTML'de style="…" içine yazılıyor.
  if (r.doku === 'foto' && r.foto) katman.push(`url('${r.foto}') center / cover`);
  else if (r.doku === 'foto' && r.karo !== undefined) {
    const k = r.karo % KARO.kolon, s = Math.floor(r.karo / KARO.kolon);
    katman.push(`url('assets/kastamonu-dekor.jpg') ${(k / (KARO.kolon - 1)) * 100}% ${(s / (KARO.satir - 1)) * 100}% / ${KARO.kolon * 100}% ${KARO.satir * 100}%`);
  }
  if (r.doku === 'mermer') {
    katman.push('linear-gradient(120deg, rgba(0,0,0,0) 30%, rgba(120,120,125,0.35) 32%, rgba(0,0,0,0) 34%, rgba(0,0,0,0) 62%, rgba(140,140,145,0.25) 63.5%, rgba(0,0,0,0) 65%)');
  }
  katman.push(`linear-gradient(${r.hex}, ${r.hex})`);
  return katman.join(', ');
}
