// Kapı Tasarla: adım adım iç kapı (model, yüzey, pervaz, menteşe, kol,
// kilit, ölçü). 3B anında değişir, fiyat altta. Detay penceresinde kaba
// açıklık, kesim listesi, hırdavat, fiyat dökümü, kanat DXF ve G-code.
//
// Kayıt: tarayıcıda "kapi-tasarim-1". Paylaşılan bağlantıyla (#p=…)
// açılırsa kayda dokunulmaz; "Kaydet" ile alınır.

import {
  KAPI_MODELLERI, RENKLER, PERVAZLAR, PERVAZ_ENLERI, METAL_RENKLER, MENTESELER, KOLLAR, KILITLER,
  STANDART_GENISLIK, STANDART_YUKSEKLIK, varsayilanKapi, kapiBirlestir, renkBul, kapiHesapla, kanatDeseni, kanatLevhasi,
  OLCU_PAYLARI, BIRIMLER, birimYaz, birimOku, listeSenkron, satirSec, isHesapla,
} from './kapiModel.js';
import { isEmriHtml, isEmriCsv } from './isEmri.js';
import { olustur } from './kapi3d.js';
import { levhaGcode, CNC_VARSAYILAN, POSTLAR, sureYaz } from '../../dolap/js/gcode.js';
import { levhaDxf } from '../../dolap/js/dxf.js';
import { yedekPaneli } from '../../dolap/js/yedek.js';

const ANAHTAR = 'kapi-tasarim-1';
const FIYAT = 'kapi-fiyat-goster';
const CNC = 'kapi-cnc';
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const kac = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const oku = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const yaz = (k, v) => { try { localStorage.setItem(k, v); } catch { /* yer yok ya da kapalı */ } };
const para = (v) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(v);
const mm = (v) => `${String(Math.round(v * 10) / 10).replace('.', ',')}`;
// Ölçü adımı ve iş emri seçili birimde (cm / mm); hesap ve CNC hep mm.
const by = (v) => birimYaz(v, kapi.birim);
const br = () => BIRIMLER[kapi.birim]?.ad || 'cm';

const ADIMLAR = { model: 'Model', renk: 'Yüzey', pervaz: 'Pervaz modelleri', mentese: 'Menteşeler', kol: 'Kapı kolları', kilit: 'Kilit', olcu: 'Ölçü ve yön' };

let kapi = null;
let baglanti = false;
let adim = 'model';
let uc = null;
let acik = 0;

// ------------------------------------------------------------ bağlantı

const b64 = (s) => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function sikistir(metin) {
  const ham = new TextEncoder().encode(metin);
  let bayt = ham, on = 'j';
  if (typeof CompressionStream !== 'undefined') {
    bayt = new Uint8Array(await new Response(new Blob([ham]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer());
    on = 'z';
  }
  let s = '';
  for (let i = 0; i < bayt.length; i += 8192) s += String.fromCharCode(...bayt.subarray(i, i + 8192));
  return on + b64(s);
}
async function coz(s) {
  const bayt = Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  if (s[0] === 'j') return new TextDecoder().decode(bayt);
  return new Response(new Blob([bayt]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
}

async function yukle() {
  const h = new URLSearchParams(location.hash.slice(1)).get('p');
  if (h) {
    try { kapi = kapiBirlestir(JSON.parse(await coz(h))); baglanti = true; return; } catch { bildir('Bağlantıdaki tasarım açılamadı.'); }
  }
  try { const s = oku(ANAHTAR); kapi = s ? kapiBirlestir(JSON.parse(s)) : varsayilanKapi(); } catch { kapi = varsayilanKapi(); }
}

// ------------------------------------------------------------ çizimler (kart resimleri)

/** Kanat önizlemesi: seçili renk ve modelle küçük SVG. */
function kapiSvg(k) {
  const d = kanatDeseni(k);
  const r = renkBul(k.renk);
  const W = k.olcu.w, H = k.olcu.h;
  const s = Math.min(46 / W, 92 / H);
  const ox = (60 - W * s) / 2, oy = 4;
  const X = (u) => ox + u * s, Y = (v) => oy + (H - v) * s;
  const koyu = parseInt(r.hex.slice(1), 16);
  const cizgi = (((koyu >> 16) & 255) * 0.3 + ((koyu >> 8) & 255) * 0.59 + (koyu & 255) * 0.11) < 120 ? '#d8d8d8' : '#55595f';
  let o = `<rect x="${X(0)}" y="${Y(H)}" width="${W * s}" height="${H * s}" fill="${r.hex}" stroke="#4b4f55" stroke-width="0.8"/>`;
  for (const c of d.cepler) o += `<rect x="${X(c.u0)}" y="${Y(c.v1)}" width="${(c.u1 - c.u0) * s}" height="${(c.v1 - c.v0) * s}" fill="none" stroke="${cizgi}" stroke-width="0.9"/>`;
  for (const c of d.camlar) o += `<rect x="${X(c.u0)}" y="${Y(c.v1)}" width="${(c.u1 - c.u0) * s}" height="${(c.v1 - c.v0) * s}" fill="#dceaee" stroke="${cizgi}" stroke-width="0.8"/>`;
  for (const kn of d.kanallar) {
    const nn = kn.noktalar.map(([u, v]) => `${X(Math.max(0, Math.min(W, u)))},${Y(Math.max(0, Math.min(H, v)))}`).join(' ');
    o += `<${kn.kapali ? 'polygon' : 'polyline'} points="${nn}" fill="none" stroke="${cizgi}" stroke-width="${kn.takim === 'profil' ? 1.4 : 0.8}"/>`;
  }
  const kx = k.yon === 'sol' ? X(W - 60) : X(60);
  o += `<rect x="${kx - (k.yon === 'sol' ? 5 : 0)}" y="${Y(1000) - 0.8}" width="5" height="1.6" fill="#1f1f21"/>`;
  return `<svg viewBox="0 0 60 100" aria-hidden="true">${o}</svg>`;
}

function pervazSvg(model, en, hex) {
  const kd = PERVAZLAR[model].kademe(en);
  const s = 0.55;
  let o = '<line x1="4" y1="34" x2="60" y2="34" stroke="#9aa0a6" stroke-width="1"/>';
  for (const [e, t] of kd) o += `<rect x="${8}" y="${34 - t * s * 1.6}" width="${e * s}" height="${t * s * 1.6}" fill="${hex}" stroke="#4b4f55" stroke-width="0.8"/>`;
  return `<svg viewBox="0 0 64 44" aria-hidden="true">${o}</svg>`;
}

function menteseSvg(model, hex) {
  const o = model === 'yaprak'
    ? `<rect x="14" y="8" width="16" height="28" rx="1" fill="${hex}"/><rect x="34" y="8" width="16" height="28" rx="1" fill="${hex}"/><rect x="29" y="6" width="6" height="32" rx="3" fill="${hex}" stroke="#00000033"/>`
      + [12, 22, 32].map((y) => `<circle cx="22" cy="${y}" r="1.6" fill="#00000055"/><circle cx="42" cy="${y}" r="1.6" fill="#00000055"/>`).join('')
    : `<rect x="20" y="6" width="24" height="32" rx="2" fill="${hex}"/><rect x="26" y="10" width="12" height="24" rx="1" fill="#00000033"/><path d="M28 14 L36 22 L28 30" stroke="${hex}" stroke-width="2" fill="none"/>`;
  return `<svg viewBox="0 0 64 44" aria-hidden="true">${o}</svg>`;
}

function kolSvg(model, hex) {
  const roz = model === 'kare' ? `<rect x="10" y="12" width="20" height="20" rx="1" fill="${hex}"/>` : `<circle cx="20" cy="22" r="10" fill="${hex}"/>`;
  let kol = `<rect x="18" y="19" width="36" height="6" rx="3" fill="${hex}"/>`;
  if (model === 'ince') kol = `<rect x="18" y="20.5" width="38" height="3" rx="1.5" fill="${hex}"/>`;
  if (model === 'kavis') kol = `<path d="M18 22 H50 q4 0 4 4 v6" stroke="${hex}" stroke-width="6" fill="none" stroke-linecap="round"/>`;
  if (model === 'topuz') return `<svg viewBox="0 0 64 44" aria-hidden="true"><circle cx="32" cy="22" r="10" fill="${hex}" opacity=".55"/><circle cx="32" cy="22" r="13" fill="none" stroke="${hex}" stroke-width="3"/><circle cx="32" cy="22" r="8" fill="${hex}"/></svg>`;
  return `<svg viewBox="0 0 64 44" aria-hidden="true">${roz}${kol}</svg>`;
}

function kilitSvg(model, hex) {
  const roz = `<circle cx="32" cy="22" r="13" fill="${hex}"/>`;
  const ic = {
    manyetik: '<rect x="30.5" y="14" width="3" height="12" rx="1.5" fill="#111"/><path d="M26 30 h12" stroke="#111" stroke-width="2"/>',
    wc: '<rect x="23" y="20" width="18" height="4" rx="2" fill="#111"/><rect x="29" y="11" width="6" height="4" rx="1" fill="#d23b2b"/>',
    anahtar: '<circle cx="32" cy="19" r="3" fill="#111"/><path d="M32 19 v9" stroke="#111" stroke-width="3"/>',
    yok: '',
  }[model];
  return `<svg viewBox="0 0 64 44" aria-hidden="true">${model === 'yok' ? '<circle cx="32" cy="22" r="13" fill="none" stroke="#9aa0a6" stroke-dasharray="3 3"/>' : roz + ic}</svg>`;
}

// ------------------------------------------------------------ hesap ve çizim

let hesap = null;
let isHesap = null;
function hesapla() {
  kapi = kapiBirlestir(kapi);
  listeSenkron(kapi);
  hesap = kapiHesapla(kapi);
  isHesap = isHesapla(kapi);
  uc?.guncelle(kapi);
  if (!baglanti) yaz(ANAHTAR, JSON.stringify(kapi));
  const gizli = oku(FIYAT) === '0';
  $('.fiyat').hidden = gizli;
  $('#fiyat-gizle').textContent = gizli ? 'Fiyatı göster' : 'Gizle';
  $('#fiyat').textContent = para(isHesap.toplam);
  $('#fiyat-not').textContent = kapi.liste.length > 1 ? `${kapi.liste.length} satır · ${isHesap.adet} kapı · KDV dahil`
    : kapi.adet > 1 ? `${kapi.adet} kapı · KDV dahil` : 'Fiyat (KDV dahil)';
  ciz();
  if ($('#detay-pencere').open) detayCiz();
}

function seciliAd() {
  const metal = (r) => METAL_RENKLER[r]?.ad || '';
  switch (adim) {
    case 'model': return `${KAPI_MODELLERI[kapi.model].kod} · ${KAPI_MODELLERI[kapi.model].ad}`;
    case 'renk': return renkBul(kapi.renk).ad;
    case 'pervaz': return `${PERVAZLAR[kapi.pervaz.model].ad} · ${kapi.pervaz.en} mm`;
    case 'mentese': return `${MENTESELER[kapi.mentese.model].ad} ${metal(kapi.mentese.renk)}`;
    case 'kol': return `${KOLLAR[kapi.kol.model].ad} · ${metal(kapi.kol.renk)}`;
    case 'kilit': return KILITLER[kapi.kilit].ad;
    case 'olcu': return kapi.olcu.giris === 'net' ? `Net ${by(kapi.olcu.en)} × ${by(kapi.olcu.boy)} ${br()}` : `Kanat ${by(kapi.olcu.w)} × ${by(kapi.olcu.h)} ${br()}`;
    default: return '';
  }
}

function ciz() {
  $('#adim-ad').innerHTML = `${kac(ADIMLAR[adim])} <span>${kac(seciliAd())}</span>`;
  for (const b of $$('[data-adim]')) {
    const s = b.dataset.adim === adim;
    b.classList.toggle('secili', s);
    b.setAttribute('aria-selected', String(s));
  }
  const kap = $('#icerik');
  kap.innerHTML = '';
  ({ model: modelCiz, renk: renkCiz, pervaz: pervazCiz, mentese: menteseCiz, kol: kolCiz, kilit: kilitCiz, olcu: olcuCiz })[adim](kap);
}

function kart(html, ad, secili, tikla) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `kart${secili ? ' secili' : ''}`;
  b.setAttribute('aria-pressed', String(!!secili));
  b.innerHTML = `${html}<span>${ad}</span>`;
  b.addEventListener('click', tikla);
  return b;
}
function izgara(kap, sinif = '') {
  const g = document.createElement('div');
  g.className = `izgara ${sinif}`;
  kap.appendChild(g);
  return g;
}
function ciplar(kap, baslik, liste, secili, sec) {
  if (baslik) {
    const p = document.createElement('p');
    p.className = 'ara-baslik';
    p.textContent = baslik;
    kap.appendChild(p);
  }
  const sat = document.createElement('div');
  sat.className = 'cipler';
  for (const [id, ad, hex] of liste) {
    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'cip' + (hex ? ' renkli' : '') + (id === secili ? ' secili' : '');
    c.innerHTML = `${hex ? `<i style="background:${hex}"></i>` : ''}${kac(ad)}`;
    c.addEventListener('click', () => sec(id));
    sat.appendChild(c);
  }
  kap.appendChild(sat);
}
function not(kap, metin) {
  const p = document.createElement('p');
  p.className = 'not';
  p.textContent = metin;
  kap.appendChild(p);
}
const metalListe = () => Object.entries(METAL_RENKLER).map(([id, r]) => [id, r.ad, r.hex]);

function modelCiz(kap) {
  const g = izgara(kap, 'kapilar');
  for (const [id, m] of Object.entries(KAPI_MODELLERI)) {
    g.appendChild(kart(`<i class="resim">${kapiSvg({ ...kapi, model: id })}</i>`, `<b>${kac(m.kod)}</b><small>${kac(m.ad)}</small>`, id === kapi.model, () => { kapi.model = id; hesapla(); }));
  }
  not(kap, KAPI_MODELLERI[kapi.model].aciklama);
}

function renkCiz(kap) {
  const gruplar = [...new Set(RENKLER.map((r) => r.grup))];
  for (const gr of gruplar) {
    const p = document.createElement('p');
    p.className = 'ara-baslik';
    p.textContent = gr;
    kap.appendChild(p);
    const g = izgara(kap, 'renkler');
    for (const r of RENKLER.filter((x) => x.grup === gr)) {
      const arka = r.doku
        ? `repeating-linear-gradient(92deg, rgba(0,0,0,.10) 0 2px, rgba(0,0,0,0) 2px 7px, rgba(255,255,255,.06) 7px 9px, rgba(0,0,0,0) 9px 15px), ${r.hex}`
        : r.yuzey === 'parlak' ? `linear-gradient(135deg, rgba(255,255,255,.55), rgba(255,255,255,0) 50%, rgba(0,0,0,.08)), ${r.hex}` : r.hex;
      g.appendChild(kart(`<i class="numune" style="background:${arka}"></i>`, kac(r.ad), r.id === kapi.renk, () => { kapi.renk = r.id; hesapla(); }));
    }
  }
}

function pervazCiz(kap) {
  const hex = renkBul(kapi.renk).hex;
  const g = izgara(kap);
  for (const [id, p] of Object.entries(PERVAZLAR)) {
    g.appendChild(kart(`<i class="resim">${pervazSvg(id, kapi.pervaz.en, hex)}</i>`, kac(p.ad), id === kapi.pervaz.model, () => { kapi.pervaz.model = id; hesapla(); }));
  }
  ciplar(kap, 'Pervaz eni', PERVAZ_ENLERI.map((e) => [e, `${e} mm`]), kapi.pervaz.en, (e) => { kapi.pervaz.en = e; hesapla(); });
  not(kap, 'Pervaz iki yüze takılır; köşeler 45° gönye.');
}

function menteseCiz(kap) {
  const hex = METAL_RENKLER[kapi.mentese.renk].hex;
  const g = izgara(kap);
  for (const [id, m] of Object.entries(MENTESELER)) {
    g.appendChild(kart(`<i class="resim">${menteseSvg(id, hex)}</i>`, kac(m.ad), id === kapi.mentese.model, () => { kapi.mentese.model = id; hesapla(); }));
  }
  ciplar(kap, 'Renk', metalListe(), kapi.mentese.renk, (r) => { kapi.mentese.renk = r; hesapla(); });
  not(kap, `${hesap.menteseler.length} menteşe: alttan ${hesap.menteseler.map(mm).join(', ')} mm. Gizli menteşe kapalıyken görünmez.`);
}

function kolCiz(kap) {
  const hex = METAL_RENKLER[kapi.kol.renk].hex;
  const g = izgara(kap);
  for (const [id, m] of Object.entries(KOLLAR)) {
    g.appendChild(kart(`<i class="resim">${kolSvg(id, hex)}</i>`, kac(m.ad), id === kapi.kol.model, () => { kapi.kol.model = id; hesapla(); }));
  }
  ciplar(kap, 'Renk', metalListe(), kapi.kol.renk, (r) => { kapi.kol.renk = r; hesapla(); });
}

function kilitCiz(kap) {
  const hex = METAL_RENKLER[kapi.kol.renk].hex;
  const g = izgara(kap);
  for (const [id, m] of Object.entries(KILITLER)) {
    g.appendChild(kart(`<i class="resim">${kilitSvg(id, hex)}</i>`, kac(m.ad), id === kapi.kilit, () => { kapi.kilit = id; hesapla(); }));
  }
  not(kap, `${KILITLER[kapi.kilit].aciklama}. Rozet rengi kol rengiyle aynıdır.`);
}

function olcuCiz(kap) {
  const o = kapi.olcu, py = kapi.pay, net = o.giris === 'net';
  const enDus = py.kasaUst + py.kanatEn, boyDus = py.kasaBoy + py.kanatBoy;
  ciplar(kap, 'Hangi ölçüyü yazıyorsunuz?', [['net', 'Net ölçü (kasa yeri)'], ['kanat', 'Kanat ölçüsü']], o.giris, (g) => { o.giris = g; hesapla(); });
  ciplar(kap, 'Birim', [['cm', 'cm'], ['mm', 'mm']], kapi.birim, (b) => { kapi.birim = b; hesapla(); });
  const kanatAyarla = (a, v) => {
    if (!net) o[a] = v;
    else if (a === 'w') o.en = v + enDus;
    else o.boy = v + boyDus;
    hesapla();
  };
  ciplar(kap, 'Standart kanat genişliği', [...STANDART_GENISLIK.map((w) => [w, by(w)]), ['ozel', 'Özel']], STANDART_GENISLIK.includes(o.w) ? o.w : 'ozel', (w) => {
    if (w !== 'ozel') kanatAyarla('w', w); else $('#olcu-a')?.focus();
  });
  ciplar(kap, 'Standart kanat yüksekliği', [...STANDART_YUKSEKLIK.map((h) => [h, by(h)]), ['ozel', 'Özel']], STANDART_YUKSEKLIK.includes(o.h) ? o.h : 'ozel', (h) => {
    if (h !== 'ozel') kanatAyarla('h', h); else $('#olcu-b')?.focus();
  });
  const [a, b] = net ? ['en', 'boy'] : ['w', 'h'];
  const [ea, eb] = net ? [enDus, boyDus] : [0, 0];
  const sat = document.createElement('div');
  sat.className = 'olcu-satir';
  const bol = BIRIMLER[kapi.birim]?.bol || 10;
  const dg = (v) => Math.round((v / bol) * 100) / 100;
  const artis = bol === 10 ? '0.1' : '1';
  sat.innerHTML = `
    <label>${net ? 'Net en' : 'Kanat genişliği'} (${br()})<input id="olcu-a" type="number" inputmode="decimal" min="${dg(500 + ea)}" max="${dg(1200 + ea)}" step="${artis}" value="${dg(o[a])}"></label>
    <label>${net ? 'Net boy' : 'Kanat yüksekliği'} (${br()})<input id="olcu-b" type="number" inputmode="decimal" min="${dg(1700 + eb)}" max="${dg(2600 + eb)}" step="${artis}" value="${dg(o[b])}"></label>
    <label>${net ? 'Der (duvar)' : 'Duvar kalınlığı'} (${br()})<input id="olcu-d" type="number" inputmode="decimal" min="${dg(80)}" max="${dg(400)}" step="${artis}" value="${dg(o.duvar)}"></label>`;
  kap.appendChild(sat);
  for (const [id, alan] of [['#olcu-a', a], ['#olcu-b', b], ['#olcu-d', 'duvar']]) {
    sat.querySelector(id).addEventListener('change', (e) => {
      const v = birimOku(e.target.value, kapi.birim);
      if (Number.isFinite(v) && v > 0) o[alan] = v;
      hesapla();
    });
  }
  ciplar(kap, 'Menteşe tarafı (kapıya karşıdan bakınca)', [['sol', 'Sol'], ['sag', 'Sağ']], kapi.yon, (y) => { kapi.yon = y; hesapla(); });
  const satir = kapi.liste[kapi.aktif];
  ciplar(kap, 'Kanat', [['dolu', 'Dolu'], ['camli', 'Camlı']], satir?.cam ? 'camli' : 'dolu', (v) => { if (satir) satir.cam = v === 'camli'; hesapla(); });
  const adet = document.createElement('div');
  adet.className = 'olcu-satir';
  adet.innerHTML = `<span class="ara-baslik" style="margin:0">Adet</span><span class="sayac"><button type="button" data-a="-1" aria-label="Azalt">−</button><b>${kapi.adet}</b><button type="button" data-a="1" aria-label="Artır">+</button></span>`;
  for (const bt of adet.querySelectorAll('button')) bt.addEventListener('click', () => { kapi.adet = Math.max(1, kapi.adet + Number(bt.dataset.a)); hesapla(); });
  kap.appendChild(adet);

  const u = hesap.uretim;
  const bilgi = document.createElement('div');
  bilgi.className = 'bilgi-kutu uretim';
  bilgi.innerHTML = `
    <b class="u-bas">Üretim ölçüleri (${br()})</b>
    <table><tbody>
      <tr><td>Kanat net</td><td><b>${by(u.kanat.en)} × ${by(u.kanat.boy)}</b></td></tr>
      <tr><td>Kanat ebatlama</td><td>${by(u.ebatlama.en)} × ${by(u.ebatlama.boy)}</td></tr>
      <tr><td>Kanat kaba</td><td>${by(u.kaba.en)} × ${by(u.kaba.boy)}</td></tr>
      <tr><td>Kasa üst</td><td><b>${by(u.kasaUst)}</b> · ${kapi.adet} adet</td></tr>
      <tr><td>Kasa boy</td><td><b>${by(u.kasaBoy)}</b> · ${2 * kapi.adet} adet · der ${by(u.kasaDer)}</td></tr>
      <tr><td>Pervaz boy</td><td>${by(u.pervazBoy)} · ${4 * kapi.adet} adet</td></tr>
      <tr><td>Pervaz üst</td><td>${by(u.pervazUst)} · ${2 * kapi.adet} adet</td></tr>
      ${net ? `<tr><td>Net ölçü</td><td>${by(o.en)} × ${by(o.boy)}</td></tr>` : `<tr><td>Duvar kaba açıklığı</td><td>${by(hesap.kabaGen)} × ${by(hesap.kabaYuk)}</td></tr>`}
    </tbody></table>
    <small>Paylar (${br()}): kasa üst −${by(py.kasaUst)}, kasa boy −${by(py.kasaBoy)}, kanat en −${by(py.kanatEn)}, boy −${by(py.kanatBoy)}, ebatlama −${by(py.ebatlama)}, kaba +${by(py.kaba)} · Detay → Ölçü payları'ndan değişir.</small>`;
  kap.appendChild(bilgi);

  // İş emri satırları: her satır bir ölçü (model ve renk ortak).
  const ie = document.createElement('div');
  ie.className = 'is-satirlar';
  ie.innerHTML = `
    <p class="ara-baslik">İş emri satırları</p>
    <div class="tablo-kap"><table>
      <thead><tr><th>#</th><th>${net ? 'Net ölçü' : 'Kanat'} (${br()})</th><th>Yön</th><th>Kanat</th><th class="sayi">Adet</th></tr></thead>
      <tbody>${isHesap.satirlar.map((x, i) => `<tr data-i="${i}" class="${i === kapi.aktif ? 'secili' : ''}" tabindex="0">
        <td>${x.no}</td><td>${x.s.giris === 'net' ? `${by(x.s.en)} × ${by(x.s.boy)}` : `${by(x.s.w)} × ${by(x.s.h)}`}</td>
        <td>${x.k.yon === 'sag' ? 'Sağ' : 'Sol'}</td><td>${x.s.cam ? 'Camlı' : 'Dolu'}</td><td class="sayi">${x.k.adet}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td colspan="4">Toplam · sağ ${isHesap.sag} · sol ${isHesap.sol}</td><td class="sayi">${isHesap.adet}</td></tr></tfoot>
    </table></div>
    <div class="dugmeler">
      <button type="button" id="satir-ekle" class="koyu">+ Yeni ölçü satırı</button>
      ${kapi.liste.length > 1 ? '<button type="button" id="satir-sil">Seçili satırı sil</button>' : ''}
      <button type="button" id="is-emri-ac">İş emri yazdır</button>
    </div>
    <p class="not">Satıra dokunup seçin; yukarıdaki ölçü, yön, kanat ve adet o satıra yazılır.</p>`;
  kap.appendChild(ie);
  for (const tr of ie.querySelectorAll('tr[data-i]')) {
    const sec = () => { satirSec(kapi, Number(tr.dataset.i)); hesapla(); };
    tr.addEventListener('click', sec);
    tr.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); sec(); } });
  }
  ie.querySelector('#satir-ekle').addEventListener('click', () => {
    kapi.liste.push({ ...kapi.liste[kapi.aktif] });
    satirSec(kapi, kapi.liste.length - 1);
    hesapla();
    bildir(`${kapi.liste.length}. satır eklendi: ölçüsünü yazın.`);
    $('#olcu-a')?.focus();
  });
  ie.querySelector('#satir-sil')?.addEventListener('click', () => {
    if (!confirm(`${kapi.aktif + 1}. satır silinsin mi?`)) return;
    kapi.liste.splice(kapi.aktif, 1);
    satirSec(kapi, Math.min(kapi.aktif, kapi.liste.length - 1));
    hesapla();
  });
  ie.querySelector('#is-emri-ac').addEventListener('click', isEmriYazdir);
}

// ------------------------------------------------------------ detay: ölçü, kesim, fiyat, CNC

function cncAyar() {
  let c = null;
  try { c = JSON.parse(oku(CNC) || 'null'); } catch { /* bozuk */ }
  return c || {
    ...JSON.parse(JSON.stringify(CNC_VARSAYILAN)),
    takimlar: [
      { no: 1, tur: 'freze', cap: 6 },
      { no: 2, tur: 'freze', cap: 20 },
      { no: 3, tur: 'v', cap: 12 },
      { no: 4, tur: 'profil', cap: 22 },
    ],
  };
}

const PAY_ADLARI = {
  kasaUst: 'Kasa üst (net en −)', kasaBoy: 'Kasa boy (net boy −)', kanatEn: 'Kanat en (kasa üst −)', kanatBoy: 'Kanat boy (kasa boy −)',
  ebatlama: 'Ebatlama (kanat −)', kaba: 'Kaba (kanat +)', kasaKalinlik: 'Kasa kalınlığı',
};
const IS_ALANLARI = [
  ['projeNo', 'Proje no', 'text'], ['iletisim', 'İletişim', 'tel'], ['adres', 'Adres', 'text'], ['teslim', 'Teslim tarihi', 'date'],
  ['kasaModel', 'Kasa model', 'text'], ['contaRenk', 'Conta rengi', 'text'],
];

function detayCiz() {
  const h = hesap;
  const k = kapi;
  const is = isHesap;
  const u = h.uretim;
  const cnc = cncAyar();
  const desenVar = h.desen.cepler.length + h.desen.kanallar.length > 0;
  const on = desenVar ? levhaGcode(kanatLevhasi(k, 'on'), 40, cnc, { yuz: 'on', baslik: `${k.ad} kanat deseni` }) : null;
  const kes = levhaGcode(kanatLevhasi(k, 'arka'), 40, cnc, { baslik: `${k.ad} kanat kesim` });
  const uyari = [...new Set([...(on?.uyarilar || []), ...kes.uyarilar])];
  const cok = k.liste.length > 1;
  $('#detay-icerik').innerHTML = `
    <h3>Ölçüler${cok ? ` · seçili satır (${k.aktif + 1}.)` : ''}</h3>
    <div class="bilgi-kutu">Ölçüler ${br()}<br>${k.olcu.giris === 'net' ? `Net ölçü <b>${by(k.olcu.en)} × ${by(k.olcu.boy)}</b> · der ${by(h.T)}<br>` : ''}
      Kanat net <b>${by(u.kanat.en)} × ${by(u.kanat.boy)}</b> (kalınlık 40 mm) · ebatlama ${by(u.ebatlama.en)} × ${by(u.ebatlama.boy)} · kaba ${by(u.kaba.en)} × ${by(u.kaba.boy)}<br>
      Kasa üst <b>${by(u.kasaUst)}</b> · kasa boy <b>${by(u.kasaBoy)}</b> · pervaz boy ${by(u.pervazBoy)} · pervaz üst ${by(u.pervazUst)}<br>
      ${kac(KAPI_MODELLERI[k.model].kod)} ${kac(KAPI_MODELLERI[k.model].ad)} · ${kac(renkBul(k.renk).ad)} · menteşe ${k.yon === 'sol' ? 'solda' : 'sağda'}<br>
      Menteşe alttan ${h.menteseler.map(mm).join(' / ')} mm · kol ekseni yerden 1000 mm, aks 50 mm</div>
    <div class="dugmeler yazdirma-yok" style="margin-top:10px">
      <button type="button" id="ie-yazdir" class="koyu">İş emri yazdır / PDF</button>
      <button type="button" id="ie-csv">İş emri (Excel CSV)</button>
    </div>
    <h3>Fiyat${cok ? ` · ${k.liste.length} satır, ${is.adet} kapı` : ''}</h3>
    <div class="tablo-kap"><table><tbody>
      ${cok ? is.satirlar.map((x) => `<tr><td>${x.no}. ${x.s.giris === 'net' ? `${by(x.s.en)} × ${by(x.s.boy)}` : `${by(x.s.w)} × ${by(x.s.h)}`} ${br()} · ${x.k.yon === 'sag' ? 'sağ' : 'sol'} · ${x.s.cam ? 'camlı' : 'dolu'} · ${x.k.adet} × ${para(x.birim)}</td><td class="sayi">${para(x.tutar)}</td></tr>`).join('')
        : h.kalem.map((x) => `<tr><td>${kac(x.ad)}</td><td class="sayi">${para(x.tutar)}</td></tr>`).join('')}
    </tbody><tfoot>
      ${!cok && k.adet > 1 ? `<tr><td>Bir kapı</td><td class="sayi">${para(is.satirlar[0].birim)}</td></tr>` : ''}
      <tr><td>Toplam${is.adet > 1 ? ` (${is.adet} kapı)` : ''} · KDV dahil</td><td class="sayi">${para(is.toplam)}</td></tr>
    </tfoot></table></div>
    <h3>Kesim listesi (mm)${cok ? ' · bütün satırlar' : ''}</h3>
    <div class="tablo-kap"><table>
      <thead><tr><th>Parça</th><th class="sayi">Adet</th><th class="sayi">Boy</th><th class="sayi">En</th><th class="sayi">Kal.</th><th>Not</th></tr></thead>
      <tbody>${is.kesim.map((s) => `<tr><td>${kac(s.ad)}</td><td class="sayi">${s.adet}</td><td class="sayi">${mm(s.boy)}</td><td class="sayi">${mm(s.en)}</td><td class="sayi">${mm(s.kalinlik)}</td><td>${kac(s.not)}</td></tr>`).join('')}</tbody>
    </table></div>
    <h3>Hırdavat</h3>
    <div class="tablo-kap"><table><tbody>
      ${is.hirdavat.map((x) => `<tr><td>${kac(x.ad)}</td><td class="sayi">${String(x.adet).replace('.', ',')} ${x.birim || 'adet'}</td></tr>`).join('')}
    </tbody></table></div>
    <h3 class="yazdirma-yok">CNC (kanat${cok ? `, seçili satır: ${mm(u.kanat.en)} × ${mm(u.kanat.boy)} mm` : ''})</h3>
    <div class="dugmeler yazdirma-yok">
      <select id="cnc-post" aria-label="Kontrol ünitesi">${Object.entries(POSTLAR).map(([id, p]) => `<option value="${id}"${id === cnc.post ? ' selected' : ''}>${kac(p.ad)}</option>`).join('')}</select>
      ${desenVar ? `<button type="button" id="g-desen" class="koyu">Desen G-code · ${sureYaz(on.sure)}</button>` : ''}
      <button type="button" id="g-kesim">Kesim${h.desen.camlar.length ? ' + cam yeri' : ''} G-code · ${sureYaz(kes.sure)}</button>
      ${desenVar ? '<button type="button" id="d-desen">Desen DXF</button>' : ''}
      <button type="button" id="d-kesim">Kesim DXF</button>
    </div>
    <p class="dp-not yazdirma-yok">${desenVar ? 'Sıra: kanat ön yüzü yukarıda <b>desen programı</b> → kanadı boyuna çevir → aynı desen programı (desen simetrik) → <b>kesim programı</b>. ' : ''}Takımlar: T1 Ø6 freze, T2 Ø20 cep frezesi, T3 V freze, T4 kapak profil bıçağı. Menteşe yuvası ve kilit cebi kanat kenarına açılır (kenar işlemi).</p>
    ${uyari.length ? `<p class="dp-not yazdirma-yok">⚠ ${uyari.map(kac).join('<br>⚠ ')}</p>` : ''}
    <h3 class="yazdirma-yok">İş emri bilgileri</h3>
    <div class="olcu-satir yazdirma-yok">
      <label class="alan">Müşteri<input type="text" data-ie-ust="musteri" value="${kac(k.musteri)}"></label>
      ${IS_ALANLARI.map(([a, ad, t]) => `<label class="alan">${ad}<input type="${t}" data-ie="${a}" value="${kac(k.isEmri[a])}"></label>`).join('')}
      <label class="alan">Dolu birim fiyat (boşsa hesap)<input type="number" min="0" data-ie-sayi="doluFiyat" value="${k.isEmri.doluFiyat || ''}"></label>
      <label class="alan">Camlı birim fiyat (boşsa hesap)<input type="number" min="0" data-ie-sayi="camliFiyat" value="${k.isEmri.camliFiyat || ''}"></label>
    </div>
    <label class="alan yazdirma-yok">Notlar (her satır bir madde)<textarea data-ie="not" rows="3">${kac(k.isEmri.not)}</textarea></label>
    <h3 class="yazdirma-yok">Ölçü payları (${br()})</h3>
    <div class="olcu-satir yazdirma-yok">
      ${Object.keys(OLCU_PAYLARI).map((a) => `<label class="alan">${PAY_ADLARI[a]}<input type="text" inputmode="decimal" data-pay="${a}" value="${by(k.pay[a])}"></label>`).join('')}
    </div>
    <div class="dugmeler yazdirma-yok"><button type="button" id="pay-sifirla">Payları atölye varsayılanına döndür</button></div>
    <h3 class="yazdirma-yok">Fiyat ayarları (₺, KDV dahil)</h3>
    <div class="olcu-satir yazdirma-yok">
      <label class="alan">Düz kanat<input type="number" data-fiyat="kanat" value="${k.fiyat.kanat}"></label>
      <label class="alan">Kasa<input type="number" data-fiyat="kasa" value="${k.fiyat.kasa}"></label>
      <label class="alan">Pervaz (m, bir yüz)<input type="number" data-fiyat="pervazM" value="${k.fiyat.pervazM}"></label>
      <label class="alan">Montaj<input type="number" data-fiyat="montaj" value="${k.fiyat.montaj}"></label>
    </div>
    <div class="dugmeler yazdirma-yok"><button type="button" id="yazdir">Bu sayfayı yazdır</button></div>
    <h3 class="yazdirma-yok">Yedekleme</h3>
    <div id="yedek-panel" class="yedek-panel yazdirma-yok"></div>`;
  const post = POSTLAR[cnc.post] || POSTLAR.ncstudio;
  const dosya = (ek) => `${(k.ad || 'kapi').replace(/[^\p{L}\p{N}]+/gu, '_')}_${k.olcu.w}x${k.olcu.h}_${ek}`;
  $('#cnc-post').addEventListener('change', (e) => { yaz(CNC, JSON.stringify({ ...cnc, post: e.target.value })); detayCiz(); });
  $('#g-desen')?.addEventListener('click', () => indir(dosya(`DESEN.${post.uzanti}`), on.metin));
  $('#g-kesim').addEventListener('click', () => indir(dosya(`KESIM.${post.uzanti}`), kes.metin));
  $('#d-desen')?.addEventListener('click', () => indir(dosya('DESEN.dxf'), levhaDxf(kanatLevhasi(k, 'on'), { yuz: 'on' })));
  $('#d-kesim').addEventListener('click', () => indir(dosya('KESIM.dxf'), levhaDxf(kanatLevhasi(k, 'arka'))));
  $('#yazdir').addEventListener('click', () => { document.body.classList.remove('is-emri-yazdir'); window.print(); });
  yedekPaneli($('#yedek-panel'), { anaDugme: 'koyu', not: 'dp-not' });
  $('#ie-yazdir').addEventListener('click', isEmriYazdir);
  $('#ie-csv').addEventListener('click', () => indir(`${isEmriDosya()}.csv`, isEmriCsv(k), 'text/csv;charset=utf-8'));
  $('#pay-sifirla').addEventListener('click', () => { k.pay = { ...OLCU_PAYLARI }; hesapla(); });
  for (const el of $$('[data-fiyat]')) {
    el.addEventListener('change', () => { k.fiyat[el.dataset.fiyat] = Math.max(0, Number(el.value) || 0); hesapla(); });
  }
  for (const el of $$('[data-pay]')) {
    el.addEventListener('change', () => { const v = birimOku(el.value, k.birim); if (Number.isFinite(v)) k.pay[el.dataset.pay] = v; hesapla(); });
  }
  for (const el of $$('[data-ie]')) el.addEventListener('change', () => { k.isEmri[el.dataset.ie] = el.value; hesapla(); });
  for (const el of $$('[data-ie-sayi]')) el.addEventListener('change', () => { k.isEmri[el.dataset.ieSayi] = Math.max(0, Number(el.value) || 0); hesapla(); });
  $('[data-ie-ust]').addEventListener('change', (e) => { k.musteri = e.target.value; hesapla(); });
}

function isEmriDosya() {
  const ad = [kapi.musteri, kapi.isEmri.projeNo].filter(Boolean).join('_') || 'kapi';
  return `IS_EMRI_${ad.replace(/[^\p{L}\p{N}]+/gu, '_')}`;
}

/** İş emrini A4 yatay olarak yazdırır (PDF'e kaydetmek için de). */
function isEmriYazdir() {
  let kutu = $('#is-emri-baski');
  if (!kutu) {
    kutu = document.createElement('div');
    kutu.id = 'is-emri-baski';
    document.body.appendChild(kutu);
  }
  kutu.innerHTML = isEmriHtml(kapi);
  const pencere = $('#detay-pencere');
  const acikti = pencere.open;
  if (acikti) pencere.close();
  document.body.classList.add('is-emri-yazdir');
  const eskiBaslik = document.title;
  document.title = isEmriDosya();
  const bitir = () => {
    document.body.classList.remove('is-emri-yazdir');
    kutu.innerHTML = '';
    document.title = eskiBaslik;
    if (acikti && !pencere.open) { detayCiz(); pencere.showModal(); }
  };
  window.addEventListener('afterprint', bitir, { once: true });
  window.print();
}

function indir(ad, metin, tur = 'text/plain') {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([metin], { type: tur }));
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

// ------------------------------------------------------------ etkileşim

for (const b of $$('[data-adim]')) {
  b.addEventListener('click', () => { adim = b.dataset.adim; cekmeceAc(true); ciz(); $('#icerik').scrollTop = 0; });
}
function cekmeceAc(ac) {
  $('#cekmece').classList.toggle('kapali', !ac);
  $('#detay').setAttribute('aria-expanded', String(ac));
  $('#tutamak').setAttribute('aria-expanded', String(ac));
}
const cekmeceDegis = () => cekmeceAc($('#cekmece').classList.contains('kapali'));
$('#detay').addEventListener('click', cekmeceDegis);
$('#tutamak').addEventListener('click', cekmeceDegis);

let anim = 0;
$('#kapi-ac').addEventListener('click', () => {
  const hedef = acik > 0.5 ? 0 : 1, bas = acik, t0 = performance.now();
  cancelAnimationFrame(anim);
  const b = $('#kapi-ac');
  b.textContent = hedef ? 'Kapıyı kapat' : 'Kapıyı aç';
  b.setAttribute('aria-pressed', String(!!hedef));
  const adimla = (t) => {
    const x = Math.min(1, (t - t0) / 900);
    const e = x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2;
    acik = bas + (hedef - bas) * e;
    uc?.ac(acik);
    if (x < 1) anim = requestAnimationFrame(adimla);
  };
  anim = requestAnimationFrame(adimla);
});
$('#ortala').addEventListener('click', () => uc?.odakla());
$('#fiyat-gizle').addEventListener('click', () => { yaz(FIYAT, oku(FIYAT) === '0' ? '1' : '0'); hesapla(); });
$('#detay-ac').addEventListener('click', () => { detayCiz(); $('#detay-pencere').showModal(); });

$('#gonder').addEventListener('click', async () => {
  let url;
  try { url = `${location.origin}${location.pathname}#p=${await sikistir(JSON.stringify(kapi))}`; } catch { bildir('Bağlantı hazırlanamadı.'); return; }
  const metin = `Kapı tasarımım: ${KAPI_MODELLERI[kapi.model].ad}, ${renkBul(kapi.renk).ad}`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Kapı tasarımım', text: metin, url }); return; } catch (e) { if (e?.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(url); bildir('Bağlantı kopyalandı: WhatsApp ya da mesajla gönderebilirsiniz.'); } catch { window.prompt('Bağlantıyı kopyalayın:', url); }
});

$('#gorsel').addEventListener('click', () => {
  const url = uc?.goruntu?.(1400, 1800);
  if (!url) { bildir('Görsel alınamadı.'); return; }
  const a = document.createElement('a');
  a.href = url;
  a.download = `kapi_${kapi.model}_${kapi.renk}.jpg`;
  a.click();
});

$('#aktar').addEventListener('click', () => {
  if (oku(ANAHTAR) && !confirm('Kayıtlı kapı tasarımının yerine bu tasarım kaydedilsin mi?')) return;
  baglanti = false;
  yaz(ANAHTAR, JSON.stringify(kapi));
  history.replaceState(null, '', location.pathname);
  $('#aktar').hidden = true;
  $('#proje-alt').textContent = 'Kaydedildi';
  bildir('Tasarım bu cihaza kaydedildi.');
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

await yukle();
if (baglanti) {
  $('#aktar').hidden = false;
  $('#proje-alt').textContent = 'Paylaşılan tasarım: seçimlerinizi yapıp geri gönderin';
}
try {
  hesapla();
} catch (e) {
  // Bozuk / uyumsuz kayıt: program açılsın, tasarım baştan.
  console.error(e);
  kapi = varsayilanKapi();
  hesapla();
  bildir('Kayıtlı tasarım açılamadı; yeni tasarım başlatıldı.');
}
window.kapiBasladi = true;
try {
  uc = await olustur($('#sahne-3d'));
  uc.guncelle(kapi);
} catch (e) {
  console.error(e);
  uc = null;
  window.kapiUyari?.('3B görüntü açılamadı.', `Ölçü, iş emri ve fiyat yine çalışır. (Hata: ${e?.message || e})`);
}
