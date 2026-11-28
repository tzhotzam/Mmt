// Müşteri tasarım ekranı: telefonda adım adım kapak modeli, kapak rengi,
// gövde, tezgâh ve kulp seçilir; 3B anında değişir, fiyat altta görünür.
//
// Proje programla aynı kayıttan okunur ve oraya yazılır (dolap-proje-1).
// Paylaşılan bağlantıyla (#p=…) açılırsa proje bağlantıdan gelir ve
// programın kaydına dokunulmaz; "Programda aç" ile aktarılır.

import { varsayilanProje, projeBirlestir } from './model.js';
import { projeyiCoz } from './govde.js';
import { uretimCoz } from './uretim.js';
import { levhaPlani, teklifHesapla } from './kesim.js';
import { gruplar, renkBul, renkCss, renkAdi, ozelRenkleriKaydet } from './renkler.js';
import { KULP_MODELLERI, KULP_RENKLERI, kulpSvg } from './kulplar.js';
import { KAPAK_MODELLERI, desenSvg } from './kapaklar.js';
import { olustur3d } from './onizleme3d.js';

const ANAHTAR = 'dolap-proje-1';
const RENKLERIM = 'dolap-renklerim';
const FIYAT = 'dolap-tasarla-fiyat';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const kac = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch { /* yer yok ya da kapalı */ } };

const ADIMLAR = {
  model: 'Kapak modeli',
  renk: 'Kapak rengi',
  govde: 'Gövde rengi',
  tezgah: 'Tezgâh',
  kulp: 'Kulp',
};
const HEDEFLER = [['hepsi', 'Tümü'], ['alt', 'Alt dolaplar'], ['ust', 'Üst dolaplar'], ['boy', 'Boy dolaplar']];

let proje = null;
let baglanti = false;           // proje paylaşılan bağlantıdan mı geldi
let adim = 'model';
let renkHedef = 'hepsi';
const seriSecimi = {};          // adım → seçili seri
let uc = null;
let acik = 0;

// ------------------------------------------------------------ yükleme

async function projeYukle() {
  const h = new URLSearchParams(location.hash.slice(1)).get('p');
  if (h) {
    try {
      proje = projeBirlestir(JSON.parse(await coz(h)));
      baglanti = true;
      return;
    } catch {
      bildir('Bağlantıdaki tasarım açılamadı; kayıtlı tasarım gösteriliyor.');
    }
  }
  try {
    const s = oku(ANAHTAR);
    proje = s ? projeBirlestir(JSON.parse(s)) : varsayilanProje();
  } catch {
    proje = varsayilanProje();
  }
}

function renkleriYukle() {
  let yerel = [];
  try { yerel = JSON.parse(oku(RENKLERIM) || '[]'); } catch { /* bozuk */ }
  const m = new Map();
  for (const r of [...yerel, ...(proje.ozelRenkler || [])]) if (r?.id) m.set(r.id, r);
  ozelRenkleriKaydet([...m.values()]);
}

// ------------------------------------------------------------ bağlantı (sıkıştırılmış proje)

const b64 = (bayt) => btoa(String.fromCharCode(...bayt)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const b64Coz = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

async function sikistir(metin) {
  const ham = new TextEncoder().encode(metin);
  if (typeof CompressionStream === 'undefined') return 'j' + b64(ham);
  const akis = new Blob([ham]).stream().pipeThrough(new CompressionStream('deflate-raw'));
  const bayt = new Uint8Array(await new Response(akis).arrayBuffer());
  // btoa için parça parça (uzun dizide yığın taşmasın).
  let s = '';
  for (let i = 0; i < bayt.length; i += 8192) s += String.fromCharCode(...bayt.subarray(i, i + 8192));
  return 'z' + btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function coz(s) {
  const bayt = b64Coz(s.slice(1));
  if (s[0] === 'j') return new TextDecoder().decode(bayt);
  const akis = new Blob([bayt]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
  return new Response(akis).text();
}

/** Paylaşılacak proje: üretime ait ağır alanlar ve fotoğraflar çıkar. */
function paylasimProjesi() {
  const p = JSON.parse(JSON.stringify(proje));
  p.ekProjeler = [];
  p.ozelRenkler = (p.ozelRenkler || []).map(({ foto, ...r }) => r);
  return p;
}

async function baglantiAl() {
  const kod = await sikistir(JSON.stringify(paylasimProjesi()));
  return `${location.origin}${location.pathname}#p=${kod}`;
}

// ------------------------------------------------------------ hesap ve çizim

let cozum = null;
function hesapla() {
  cozum = projeyiCoz(proje);
  uc?.guncelle(cozum, proje, null);
  if (!baglanti) yaz(ANAHTAR, JSON.stringify(proje));
  fiyatYaz();
  ciz();
}

function fiyatYaz() {
  const gizli = oku(FIYAT) === '0';
  $('.fiyat').hidden = gizli;
  $('#fiyat-gizle').textContent = gizli ? 'Fiyatı göster' : 'Gizle';
  if (gizli) return;
  try {
    const u = uretimCoz(proje, cozum);
    const plan = levhaPlani(u.parcalar, proje, []);
    const t = teklifHesapla(u, plan, proje).toplam;
    $('#fiyat').textContent = new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(t);
  } catch {
    $('#fiyat').textContent = '—';
  }
}

/** Seçili hedefteki kapakların rengi (ilk modülün). */
function hedefRengi() {
  if (renkHedef === 'hepsi') return proje.malzeme.kapak.renk;
  const m = proje.moduller.find((x) => x.tip === renkHedef);
  return m?.kapakRenk || proje.malzeme.kapak.renk;
}

function seciliAd() {
  switch (adim) {
    case 'model': return KAPAK_MODELLERI[proje.kapakDesen?.model || 'duz']?.ad;
    case 'renk': return renkAdi(hedefRengi());
    case 'govde': return renkAdi(proje.malzeme.govde.renk);
    case 'tezgah': return proje.tezgahRenk ? renkAdi(proje.tezgahRenk) : 'Gri (varsayılan)';
    case 'kulp': {
      const k = proje.kulp || {};
      const ad = KULP_MODELLERI[k.model]?.ad || '';
      return k.model === 'cubuk' ? `${ad} ${k.aralik} mm · ${KULP_RENKLERI[k.renk]?.ad || ''}` : ad;
    }
    default: return '';
  }
}

function ciz() {
  $('#adim-ad').innerHTML = `${kac(ADIMLAR[adim])} <span>${kac(seciliAd() || '')}</span>`;
  for (const b of $$('[data-adim]')) {
    const s = b.dataset.adim === adim;
    b.classList.toggle('secili', s);
    b.setAttribute('aria-selected', String(s));
  }
  const kap = $('#icerik');
  kap.innerHTML = '';
  if (adim === 'model') modelCiz(kap);
  else if (adim === 'kulp') kulpCiz(kap);
  else renkCiz(kap);
}

function kart(html, ad, secili, tikla, ek = '') {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `kart ${ek}${secili ? ' secili' : ''}`;
  b.setAttribute('aria-pressed', String(!!secili));
  b.innerHTML = `${html}<span>${ad}</span>`;
  b.addEventListener('click', tikla);
  return b;
}

function modelCiz(kap) {
  const izgara = document.createElement('div');
  izgara.className = 'izgara';
  const hex = renkBul(proje.malzeme.kapak.renk).hex;
  const sec = proje.kapakDesen?.model || 'duz';
  for (const [id, m] of Object.entries(KAPAK_MODELLERI)) {
    izgara.appendChild(kart(`<i class="resim">${desenSvg(id, hex)}</i>`, kac(m.ad), id === sec, () => {
      proje.kapakDesen = { ...(proje.kapakDesen || {}), model: id };
      // Müşteri tek görünüm seçer: modüllere özel modeller kalkar.
      for (const x of proje.moduller) x.kapakDesen = '';
      hesapla();
    }));
  }
  kap.appendChild(izgara);
  const not = document.createElement('p');
  not.className = 'not';
  not.textContent = KAPAK_MODELLERI[sec]?.aciklama || '';
  kap.appendChild(not);
}

function renkCiz(kap) {
  const tezgah = adim === 'tezgah';
  if (adim === 'renk') {
    // Hedef: tüm kapaklar ya da yalnız bir sıra (iki renkli mutfak).
    const var_ = new Set(proje.moduller.map((m) => m.tip));
    const hedefler = HEDEFLER.filter(([k]) => k === 'hepsi' || var_.has(k));
    if (hedefler.length > 2) {
      const sat = document.createElement('div');
      sat.className = 'cipler';
      for (const [k, ad] of hedefler) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cip' + (k === renkHedef ? ' secili' : '');
        b.textContent = ad;
        b.addEventListener('click', () => { renkHedef = k; ciz(); });
        sat.appendChild(b);
      }
      kap.appendChild(sat);
    }
  }
  const gs = gruplar({ tezgah });
  const simdiki = adim === 'renk' ? hedefRengi() : adim === 'govde' ? proje.malzeme.govde.renk : proje.tezgahRenk;
  if (!seriSecimi[adim] || !gs.some((g) => g.grup === seriSecimi[adim])) {
    seriSecimi[adim] = gs.find((g) => g.renkler.some((r) => r.id === simdiki))?.grup || gs[0]?.grup;
  }
  const seri = document.createElement('div');
  seri.className = 'cipler kaydir';
  for (const g of gs) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cip' + (g.grup === seriSecimi[adim] ? ' secili' : '');
    b.textContent = g.grup;
    b.addEventListener('click', () => { seriSecimi[adim] = g.grup; ciz(); });
    seri.appendChild(b);
  }
  kap.appendChild(seri);
  requestAnimationFrame(() => seri.querySelector('.secili')?.scrollIntoView({ block: 'nearest', inline: 'center' }));

  const izgara = document.createElement('div');
  izgara.className = 'izgara renkler';
  if (tezgah) {
    izgara.appendChild(kart('<i class="numune" style="background:#9a948a"></i>', 'Gri (varsayılan)', !proje.tezgahRenk, () => { proje.tezgahRenk = ''; hesapla(); }));
  }
  const g = gs.find((x) => x.grup === seriSecimi[adim]);
  for (const r of g?.renkler || []) {
    const ad = `${r.kod ? `<b>${kac(r.kod)}</b> ` : ''}${kac(r.ad)}`;
    izgara.appendChild(kart(`<i class="numune" style="background:${renkCss(r.id)}"></i>`, ad, r.id === simdiki, () => renkSec(r.id)));
  }
  kap.appendChild(izgara);
}

function renkSec(id) {
  if (adim === 'govde') proje.malzeme.govde.renk = id;
  else if (adim === 'tezgah') proje.tezgahRenk = id;
  else if (renkHedef === 'hepsi') {
    proje.malzeme.kapak.renk = id;
    for (const m of proje.moduller) m.kapakRenk = '';
  } else {
    for (const m of proje.moduller) if (m.tip === renkHedef) m.kapakRenk = id === proje.malzeme.kapak.renk ? '' : id;
  }
  hesapla();
}

function kulpCiz(kap) {
  const k = proje.kulp || { model: 'cubuk', aralik: 128, renk: 'inox' };
  const hex = KULP_RENKLERI[k.renk]?.hex || '#c3c7cc';
  const izgara = document.createElement('div');
  izgara.className = 'izgara';
  for (const [id, m] of Object.entries(KULP_MODELLERI)) {
    izgara.appendChild(kart(`<i class="resim">${kulpSvg(id, hex)}</i>`, kac(m.ad), id === k.model, () => {
      proje.kulp = { ...k, model: id };
      for (const x of proje.moduller) x.kulpModel = '';
      hesapla();
    }));
  }
  kap.appendChild(izgara);
  if (!['yok', 'basac', 'gola'].includes(k.model)) {
    const b = document.createElement('p');
    b.className = 'ara-baslik';
    b.textContent = 'Kulp rengi';
    kap.appendChild(b);
    const sat = document.createElement('div');
    sat.className = 'cipler';
    for (const [id, r] of Object.entries(KULP_RENKLERI)) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cip renkli' + (id === k.renk ? ' secili' : '');
      c.innerHTML = `<i style="background:${r.hex}"></i>${kac(r.ad)}`;
      c.addEventListener('click', () => { proje.kulp = { ...k, renk: id }; hesapla(); });
      sat.appendChild(c);
    }
    kap.appendChild(sat);
  }
  if (k.model === 'cubuk') {
    const b = document.createElement('p');
    b.className = 'ara-baslik';
    b.textContent = 'Boy (delik aralığı)';
    kap.appendChild(b);
    const sat = document.createElement('div');
    sat.className = 'cipler';
    for (const a of [96, 128, 160, 192, 224, 256, 320]) {
      const c = document.createElement('button');
      c.type = 'button';
      c.className = 'cip' + (a === k.aralik ? ' secili' : '');
      c.textContent = `${a} mm`;
      c.addEventListener('click', () => { proje.kulp = { ...k, aralik: a }; hesapla(); });
      sat.appendChild(c);
    }
    kap.appendChild(sat);
  }
}

// ------------------------------------------------------------ etkileşim

for (const b of $$('[data-adim]')) {
  b.addEventListener('click', () => {
    adim = b.dataset.adim;
    cekmeceAc(true);
    ciz();
    $('#icerik').scrollTop = 0;
  });
}

function cekmeceAc(ac) {
  $('#cekmece').classList.toggle('kapali', !ac);
  $('#detay').setAttribute('aria-expanded', String(ac));
  $('#tutamak').setAttribute('aria-expanded', String(ac));
}
const cekmeceDegis = () => cekmeceAc($('#cekmece').classList.contains('kapali'));
$('#detay').addEventListener('click', cekmeceDegis);
$('#tutamak').addEventListener('click', cekmeceDegis);

// Kapakları yumuşakça aç / kapat.
let animasyon = 0;
$('#kapak-ac').addEventListener('click', () => {
  const hedef = acik > 0.5 ? 0 : 1;
  const bas = acik, t0 = performance.now();
  cancelAnimationFrame(animasyon);
  const b = $('#kapak-ac');
  b.textContent = hedef ? 'Kapakları kapat' : 'Kapakları aç';
  b.setAttribute('aria-pressed', String(!!hedef));
  const adimla = (t) => {
    const x = Math.min(1, (t - t0) / 700);
    const e = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    acik = bas + (hedef - bas) * e;
    uc?.ac(acik);
    if (x < 1) animasyon = requestAnimationFrame(adimla);
  };
  animasyon = requestAnimationFrame(adimla);
});
$('#ortala').addEventListener('click', () => uc?.odakla());

$('#fiyat-gizle').addEventListener('click', () => {
  yaz(FIYAT, oku(FIYAT) === '0' ? '1' : '0');
  fiyatYaz();
});

$('#gonder').addEventListener('click', async () => {
  let url;
  try { url = await baglantiAl(); } catch { bildir('Bağlantı hazırlanamadı.'); return; }
  const metin = `${proje.ad || 'Mutfak'} tasarımım`;
  if (navigator.share) {
    try { await navigator.share({ title: metin, text: metin, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  }
  try {
    await navigator.clipboard.writeText(url);
    bildir('Bağlantı kopyalandı: WhatsApp ya da mesajla gönderebilirsiniz.');
  } catch {
    window.prompt('Bağlantıyı kopyalayın:', url);
  }
});

$('#gorsel').addEventListener('click', () => {
  const url = uc?.goruntu?.(1800, 1200);
  if (!url) { bildir('Görsel alınamadı.'); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(proje.ad || 'mutfak').replace(/[^\p{L}\p{N}]+/gu, '_')}.jpg`;
  a.click();
});

$('#aktar').addEventListener('click', () => {
  if (oku(ANAHTAR) && !confirm('Programdaki kayıtlı tasarımın yerine bu tasarım açılsın mı?')) return;
  yaz(ANAHTAR, JSON.stringify(proje));
  location.href = 'index.html';
});

let bildirimZaman = 0;
function bildir(t) {
  const b = $('#bildirim');
  b.textContent = t;
  b.classList.add('gorunur');
  clearTimeout(bildirimZaman);
  bildirimZaman = setTimeout(() => b.classList.remove('gorunur'), 3200);
}

// ------------------------------------------------------------ başlat

await projeYukle();
renkleriYukle();
$('#proje-ad').textContent = proje.ad || 'Mutfağını tasarla';
document.title = `${proje.ad || 'Mutfak'} · Tasarla`;
if (baglanti) {
  $('#aktar').hidden = false;
  $('#proje-alt').textContent = 'Paylaşılan tasarım: seçimlerinizi yapıp geri gönderin';
}
// Telefonda 3B'ye yer kalsın diye çekmece kapalı başlamaz; dar ekranda içerik kayar.
hesapla();
uc = await olustur3d($('#sahne-3d'), { arkaPlan: 0xf4f2ee });
uc.guncelle(cozum, proje, null);
