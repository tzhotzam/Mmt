// Kulp modelleri: delik düzeni, hırdavat kalemi, 3B ve çizim görünümü.
// Bu dosya tarayıcıya bağlı değildir.

export const KULP_MODELLERI = {
  cubuk: { ad: 'Çubuk kulp', delik: 2, fiyat: 'kulp', birim: 'adet' },
  dugme: { ad: 'Düğme kulp', delik: 1, fiyat: 'kulpDugme', birim: 'adet' },
  profil: { ad: 'Profil kulp (kapak kenarı)', delik: 0, fiyat: 'kulpProfil', birim: 'm' },
  gola: { ad: 'Gola kanal profil', delik: 0, fiyat: 'gola', birim: 'm' },
  basac: { ad: 'Bas-aç (kulpsuz)', delik: 0, fiyat: 'basac', birim: 'adet' },
  yok: { ad: 'Kulpsuz', delik: 0, fiyat: null, birim: '' },
};

/** Çubuk kulpta standart delik aralıkları (mm). */
export const KULP_ARALIKLARI = [96, 128, 160, 192, 224, 256, 320, 448];

export const KULP_RENKLERI = {
  inox: { ad: 'İnox', hex: '#c3c7cc', metal: 0.85 },
  siyah: { ad: 'Mat siyah', hex: '#1e1e20', metal: 0.3 },
  altin: { ad: 'Altın', hex: '#c9a24f', metal: 0.9 },
  bronz: { ad: 'Bronz', hex: '#8c6a43', metal: 0.8 },
  beyaz: { ad: 'Beyaz', hex: '#f1f1ef', metal: 0.1 },
};

/**
 * Modülün kulp ayarı: modül kendi modelini seçtiyse o, yoksa projeninki.
 * Eski projelerdeki "kulpAraligi" (0 = kulpsuz) da okunur.
 */
export function kulpAyari(m, proje) {
  const p = proje.kulp || (proje.kulpAraligi > 0
    ? { model: 'cubuk', aralik: proje.kulpAraligi, renk: 'inox' }
    : proje.kulpAraligi === 0 ? { model: 'yok', aralik: 128, renk: 'inox' } : { model: 'cubuk', aralik: 128, renk: 'inox' });
  const model = m?.kulpModel && KULP_MODELLERI[m.kulpModel] ? m.kulpModel : p.model;
  return { model, aralik: p.aralik || 128, renk: p.renk || 'inox', ...KULP_MODELLERI[model] };
}

/** "Çubuk kulp 128 mm (inox)" gibi hırdavat adı. */
export function kulpAdi(k) {
  const renk = KULP_RENKLERI[k.renk]?.ad.toLocaleLowerCase('tr-TR') || '';
  if (k.model === 'cubuk') return `Çubuk kulp ${k.aralik} mm (${renk})`;
  if (k.model === 'dugme') return `Düğme kulp (${renk})`;
  if (k.model === 'profil') return `Profil kulp (${renk}) · m`;
  if (k.model === 'gola') return 'Gola kanal profil · m';
  if (k.model === 'basac') return 'Bas-aç mekanizması';
  return 'Kulpsuz';
}

// Kulp kartı çizimi (64 × 44), açık kapak zemini üzerinde.
const KULP_SEKIL = {
  cubuk: (r) => `<rect x="6" y="19" width="52" height="6" rx="3" fill="${r}"/><rect x="12" y="25" width="4" height="9" fill="${r}"/><rect x="48" y="25" width="4" height="9" fill="${r}"/>`,
  dugme: (r) => `<circle cx="32" cy="22" r="9" fill="${r}"/>`,
  profil: (r) => `<rect x="4" y="8" width="56" height="7" fill="${r}"/><rect x="4" y="15" width="56" height="25" fill="none" stroke="#8a8f96"/>`,
  gola: (r) => `<rect x="4" y="6" width="56" height="9" fill="#111"/><rect x="4" y="14" width="56" height="2" fill="${r}"/><rect x="4" y="18" width="56" height="22" fill="none" stroke="#8a8f96"/>`,
  basac: () => `<rect x="10" y="6" width="44" height="34" fill="none" stroke="#8a8f96"/><circle cx="32" cy="23" r="6" fill="none" stroke="#6b7280" stroke-dasharray="2 2"/>`,
  yok: () => `<rect x="10" y="6" width="44" height="34" fill="none" stroke="#8a8f96"/>`,
};

export function kulpSvg(model, renk) {
  return `<svg viewBox="0 0 64 44" aria-hidden="true"><rect x="2" y="2" width="60" height="40" rx="3" fill="#e9e5dd"/>${(KULP_SEKIL[model] || KULP_SEKIL.yok)(renk)}</svg>`;
}
