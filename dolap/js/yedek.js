// Yedekleme: bu cihazda (tarayıcıda) saklanan bütün kayıtları tek bir .json
// dosyasına indirir ve böyle bir dosyayı geri yükler.
//
// Dosya biçimi (mmt-yedek, sürüm 1):
//   { "tur": "mmt-yedek", "surum": 1, "tarih": "2026-12-15T10:00:00.000Z",
//     "uygulamaSurum": "2026-12-15-a",
//     "bolumler": { "dolapProje": {...}, "modullerim": [...], ... } }
// Bölümlerin değerleri açık JSON'dur (metin içinde metin değil): başka bir
// program dosyayı doğrudan okuyabilsin. Bütün ölçüler milimetredir.
//
// Gizli anahtarlar (Meshy API anahtarı) ve ekran tercihleri (seçili adım,
// açıklama yazıları) yedeğe girmez.
//
// Saf fonksiyonlar tarayıcıya bağlı değildir: "depo" localStorage gibi
// getItem / setItem / removeItem veren herhangi bir nesnedir. En alttaki
// yedekPaneli() ekrandaki "Yedekleme" bölümünü kurar (dolap ve kapı sayfası).

export const YEDEK_TUR = 'mmt-yedek';
export const YEDEK_SURUM = 1;

/**
 * Yedeklenen bölümler. tur: 'nesne' | 'liste'.
 * birlestir: listelerde aynı kaydı tanıyan alan ('id', 'ad') ya da 'json'
 * (alan yok: aynı içerik aynı kayıttır); nesnelerde 'sig' (alanlar tek tek
 * üzerine yazılır) ya da 'degistir' (bütün nesne gelenle değişir).
 */
export const YEDEK_BOLUMLERI = [
  { id: 'dolapProje', anahtar: 'dolap-proje-1', ad: 'Açık dolap işi', tur: 'nesne', birlestir: 'degistir' },
  { id: 'modullerim', anahtar: 'dolap-modullerim', ad: 'Kayıtlı modüllerim', tur: 'liste', birlestir: 'json' },
  { id: 'renklerim', anahtar: 'dolap-renklerim', ad: 'Kendi renklerim / malzemeler', tur: 'liste', birlestir: 'id' },
  { id: 'artiklar', anahtar: 'dolap-artiklar', ad: 'Artık levha stoğu', tur: 'liste', birlestir: 'id' },
  { id: 'dolapAyarlar', anahtar: 'dolap-ayarlar', ad: 'Atölye ayarları (fiyat, CNC, levha, bant)', tur: 'nesne', birlestir: 'sig' },
  { id: 'kapiTasarim', anahtar: 'kapi-tasarim-1', ad: 'Kapı tasarımı ve iş emri', tur: 'nesne', birlestir: 'degistir' },
  { id: 'kapiCnc', anahtar: 'kapi-cnc', ad: 'Kapı CNC ayarı', tur: 'nesne', birlestir: 'sig' },
  { id: 'panelAyarlar', anahtar: 'cnc-panel-ayarlar-v1', ad: 'Duvar paneli ayarları', tur: 'nesne', birlestir: 'sig' },
  { id: 'panelAyarlarim', anahtar: 'cnc-panel-ayarlarim', ad: 'Duvar paneli kayıtlı ayarlarım', tur: 'liste', birlestir: 'ad' },
];

const BOLUM = Object.fromEntries(YEDEK_BOLUMLERI.map((b) => [b.id, b]));
const nesneMi = (v) => !!v && typeof v === 'object' && !Array.isArray(v);

function depoOku(depo, anahtar) {
  try {
    const s = depo.getItem(anahtar);
    return s == null || s === '' ? undefined : JSON.parse(s);
  } catch { return undefined; }
}

/** Bölümün türü doğru mu? Yanlışsa sebebi (metin), doğruysa ''. */
function bolumHatasi(b, v) {
  if (b.tur === 'liste' && !Array.isArray(v)) return 'liste olmalı';
  if (b.tur === 'nesne' && !nesneMi(v)) return 'nesne olmalı';
  if (b.id === 'dolapProje' && !Array.isArray(v.moduller)) return 'modül listesi (moduller) yok';
  if (b.tur === 'liste' && v.some((x) => x == null || typeof x !== 'object')) return 'listede bozuk kayıt var';
  return '';
}

/** Bu cihazdaki kayıtlardan yedek nesnesi. Boş bölümler yazılmaz. */
export function yedekOlustur(depo, surum = '', tarih = new Date()) {
  const bolumler = {};
  for (const b of YEDEK_BOLUMLERI) {
    const v = depoOku(depo, b.anahtar);
    if (v === undefined || bolumHatasi(b, v)) continue;
    bolumler[b.id] = v;
  }
  return { tur: YEDEK_TUR, surum: YEDEK_SURUM, tarih: tarih.toISOString(), uygulamaSurum: surum || '', bolumler };
}

/**
 * Yedek dosyasının metnini okur ve doğrular.
 * Eski tek proje dosyası ({ tur: 'dolap-projesi', proje }) da kabul edilir.
 * @returns {{ tur, surum, tarih, uygulamaSurum, bolumler, uyarilar: string[] }}
 * @throws {Error} okunamayan / tanınmayan dosyada Türkçe mesajla
 */
export function yedekOku(metin) {
  let v;
  try { v = JSON.parse(String(metin).replace(/^﻿/, '')); } catch {
    throw new Error('Dosya okunamadı: geçerli bir yedek (.json) değil.');
  }
  if (!nesneMi(v)) throw new Error('Dosya okunamadı: geçerli bir yedek (.json) değil.');
  const uyarilar = [];
  // Eski "Kaydet" dosyası: yalnız dolap işi.
  if (v.tur === 'dolap-projesi' || (!v.tur && Array.isArray(v.moduller))) {
    const proje = v.proje || v;
    if (!nesneMi(proje) || !Array.isArray(proje.moduller)) throw new Error('Dolap dosyasında modül listesi yok.');
    return { tur: YEDEK_TUR, surum: YEDEK_SURUM, tarih: '', uygulamaSurum: '', bolumler: { dolapProje: proje }, uyarilar: ['Bu bir dolap iş dosyası; yalnız açık dolap işi yüklenir.'] };
  }
  if (v.tur !== YEDEK_TUR) throw new Error('Bu dosya MMT yedeği değil (tur: "mmt-yedek" bekleniyordu).');
  if (!Number.isFinite(v.surum) || v.surum < 1) throw new Error('Yedeğin sürümü okunamadı.');
  if (v.surum > YEDEK_SURUM) uyarilar.push(`Yedek daha yeni bir sürümle (${v.surum}) yapılmış; tanınan bölümler yüklenir.`);
  if (!nesneMi(v.bolumler)) throw new Error('Yedekte bölüm yok.');
  const bolumler = {};
  for (const [id, deger] of Object.entries(v.bolumler)) {
    const b = BOLUM[id];
    if (!b) { uyarilar.push(`Tanınmayan bölüm atlandı: ${id}`); continue; }
    const h = bolumHatasi(b, deger);
    if (h) { uyarilar.push(`${b.ad} atlandı: ${h}.`); continue; }
    bolumler[id] = deger;
  }
  if (!Object.keys(bolumler).length) throw new Error('Yedekte yüklenecek bölüm yok.');
  return { tur: YEDEK_TUR, surum: v.surum, tarih: v.tarih || '', uygulamaSurum: v.uygulamaSurum || '', bolumler, uyarilar };
}

/** Bölümün kısa sayısı: "9 modül", "3 renk"… */
export function bolumSayisi(id, v) {
  if (v === undefined) return '';
  switch (id) {
    case 'dolapProje': return `${v.ad ? `${v.ad} · ` : ''}${v.moduller.length} modül`;
    case 'modullerim': return `${v.length} modül`;
    case 'renklerim': return `${v.length} renk`;
    case 'artiklar': return `${v.length} artık`;
    case 'kapiTasarim': {
      const n = Array.isArray(v.liste) ? v.liste.length : 1;
      return `${n} ölçü satırı`;
    }
    case 'panelAyarlarim': return `${v.length} ayar`;
    default: return `${Object.keys(v).length} ayar`;
  }
}

/** Yedekteki bölümler, sırayla: [{ id, ad, sayi }]. */
export function yedekOzeti(yedek) {
  return YEDEK_BOLUMLERI.filter((b) => yedek.bolumler[b.id] !== undefined)
    .map((b) => ({ id: b.id, ad: b.ad, sayi: bolumSayisi(b.id, yedek.bolumler[b.id]) }));
}

/** Bu cihazda şu an kayıtlı olanların özeti (yedek almadan önce gösterilir). */
export function cihazOzeti(depo) {
  return yedekOzeti(yedekOlustur(depo));
}

function listeBirlestir(b, eski, yeni) {
  if (!Array.isArray(eski)) return [...yeni];
  const kimlik = (x) => (b.birlestir === 'json' ? JSON.stringify(x) : x?.[b.birlestir]);
  const gelen = new Map();
  for (const x of yeni) {
    const k = kimlik(x);
    if (k !== undefined && k !== null && k !== '') gelen.set(k, x);
  }
  // Eskiler yerinde kalır; aynı kimlikli olan gelenle değişir; yeniler sona.
  const sonuc = eski.map((x) => {
    const k = kimlik(x);
    if (gelen.has(k)) { const g = gelen.get(k); gelen.delete(k); return g; }
    return x;
  });
  for (const x of yeni) {
    const k = kimlik(x);
    if (k === undefined || k === null || k === '') sonuc.push(x);
    else if (gelen.has(k)) { sonuc.push(gelen.get(k)); gelen.delete(k); }
  }
  return sonuc;
}

/**
 * Yedeği bu cihaza yazar.
 * yontem 'birlestir': listeler kimliğe göre birleşir (aynı kayıtta gelen
 * kazanır), ayar nesneleri alan alan üzerine yazılır; açık dolap işi ve kapı
 * tasarımı yine gelenle değişir (tek iş açık olabilir).
 * yontem 'degistir': seçilen bölümler bütünüyle gelenle değişir.
 * @returns {{ yazilan: Array<{id, ad, sayi}>, hatalar: string[] }}
 */
export function yedekUygula(depo, yedek, { secilen, yontem = 'birlestir' } = {}) {
  const sec = secilen ? new Set(secilen) : null;
  const yazilan = [], hatalar = [];
  for (const b of YEDEK_BOLUMLERI) {
    const gelen = yedek.bolumler[b.id];
    if (gelen === undefined || (sec && !sec.has(b.id))) continue;
    let deger = gelen;
    if (yontem === 'birlestir') {
      const eski = depoOku(depo, b.anahtar);
      if (b.tur === 'liste') deger = listeBirlestir(b, eski, gelen);
      else if (b.birlestir === 'sig' && nesneMi(eski)) deger = { ...eski, ...gelen };
    }
    try {
      depo.setItem(b.anahtar, JSON.stringify(deger));
      yazilan.push({ id: b.id, ad: b.ad, sayi: bolumSayisi(b.id, deger) });
    } catch {
      hatalar.push(`${b.ad} yazılamadı (tarayıcıda yer kalmamış olabilir).`);
    }
  }
  return { yazilan, hatalar };
}

/** mmt-yedek-2026-12-15.json */
export function yedekDosyaAdi(tarih = new Date(), ek = '') {
  const iki = (n) => String(n).padStart(2, '0');
  return `mmt-yedek${ek}-${tarih.getFullYear()}-${iki(tarih.getMonth() + 1)}-${iki(tarih.getDate())}.json`;
}

// ---------------------------------------------------------------- ekran

function dosyaIndir(ad, metin) {
  const url = URL.createObjectURL(new Blob([metin], { type: 'application/json;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = ad;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

const kac = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function uygulamaSurumu() {
  const m = document.querySelector('meta[name="app-version"]')?.content;
  if (m) return m;
  try { return new URL(import.meta.url).searchParams.get('v') || ''; } catch { return ''; }
}

/**
 * "Yedekleme" bölümünü kap'ın içine kurar.
 * @param {HTMLElement} kap
 * @param {{ depo?: Storage, dugme?: string, anaDugme?: string, not?: string, yenile?: () => void }} [s]
 *   dugme / anaDugme / not: sayfanın kendi CSS sınıfları
 */
export function yedekPaneli(kap, s = {}) {
  const depo = s.depo || localStorage;
  const dugme = s.dugme ?? '';
  const anaDugme = s.anaDugme ?? '';
  const not = s.not ?? '';
  const yenile = s.yenile || (() => location.reload());
  // Panelin tıklamaları sayfanın "ayar değişti, kaydet" dinleyicisine
  // gitmesin (yükledikten sonra eski ayarı geri yazmasın).
  for (const tur of ['click', 'change', 'input']) kap.addEventListener(tur, (e) => e.stopPropagation());

  const ciz = () => {
    const ozet = cihazOzeti(depo);
    kap.innerHTML = `
      <p class="${not}">Bu cihazdaki kayıtlar tek dosyaya iner: açık dolap işi, kayıtlı modüller, kendi renkleriniz, artık stoğu, atölye ayarları (fiyat, CNC, levha), kapı tasarımı ve iş emri. Dosyayı başka bilgisayara ya da uyumlu başka programa yükleyebilirsiniz.</p>
      <ul class="yedek-ozet">${ozet.length ? ozet.map((o) => `<li><span>${kac(o.ad)}</span><b>${kac(o.sayi)}</b></li>`).join('') : '<li><span>Bu cihazda kayıt yok.</span></li>'}</ul>
      <div class="yedek-dugmeler">
        <button type="button" class="${anaDugme}" data-yedek="indir">Yedeği indir (.json)</button>
        <label class="${dugme} yedek-dosya">Yedek yükle<input type="file" accept=".json,application/json" data-yedek="dosya" hidden></label>
      </div>
      <div class="yedek-onizleme" data-yedek="onizleme" hidden></div>`;
    kap.querySelector('[data-yedek="indir"]').addEventListener('click', () => {
      dosyaIndir(yedekDosyaAdi(), JSON.stringify(yedekOlustur(depo, uygulamaSurumu()), null, 2));
    });
    kap.querySelector('[data-yedek="dosya"]').addEventListener('change', async (e) => {
      const f = e.target.files?.[0];
      e.target.value = '';
      if (!f) return;
      let y;
      try { y = yedekOku(await f.text()); } catch (h) { onizle(null, h.message); return; }
      onizle(y);
    });
  };

  const onizle = (y, hata = '') => {
    const kutu = kap.querySelector('[data-yedek="onizleme"]');
    kutu.hidden = false;
    if (!y) {
      kutu.innerHTML = `<p class="yedek-hata">⚠ ${kac(hata)}</p>`;
      return;
    }
    const tarih = y.tarih ? new Date(y.tarih) : null;
    const tarihYaz = tarih && !Number.isNaN(+tarih) ? tarih.toLocaleString('tr-TR') : '';
    kutu.innerHTML = `
      <b>Yedek${tarihYaz ? ` · ${kac(tarihYaz)}` : ''}</b>
      ${y.uyarilar.length ? `<p class="yedek-hata">⚠ ${y.uyarilar.map(kac).join('<br>⚠ ')}</p>` : ''}
      <div class="yedek-secim">${yedekOzeti(y).map((o) => `<label><input type="checkbox" data-yedek-bolum="${o.id}" checked> ${kac(o.ad)} <small>${kac(o.sayi)}</small></label>`).join('')}</div>
      <div class="yedek-secim">
        <label><input type="radio" name="yedek-yontem" value="birlestir" checked> Birleştir <small>listeler (modül, renk, artık) eklenir; ayarlar ve açık iş gelenle değişir</small></label>
        <label><input type="radio" name="yedek-yontem" value="degistir"> Değiştir <small>seçilen bölümler bütünüyle yedektekiyle değişir</small></label>
      </div>
      <label class="yedek-guvenlik"><input type="checkbox" data-yedek="guvenlik" checked> Yüklemeden önce şimdiki verileri de indir</label>
      <div class="yedek-dugmeler">
        <button type="button" class="${anaDugme}" data-yedek="yukle">Yükle</button>
        <button type="button" class="${dugme}" data-yedek="vazgec">Vazgeç</button>
      </div>`;
    kutu.querySelector('[data-yedek="vazgec"]').addEventListener('click', () => { kutu.hidden = true; kutu.innerHTML = ''; });
    kutu.querySelector('[data-yedek="yukle"]').addEventListener('click', () => {
      const secilen = [...kutu.querySelectorAll('[data-yedek-bolum]')].filter((x) => x.checked).map((x) => x.dataset.yedekBolum);
      if (!secilen.length) { alert('Yüklenecek bölüm seçilmedi.'); return; }
      const yontem = kutu.querySelector('[name="yedek-yontem"]:checked')?.value || 'birlestir';
      if (kutu.querySelector('[data-yedek="guvenlik"]').checked) {
        dosyaIndir(yedekDosyaAdi(new Date(), '-onceki'), JSON.stringify(yedekOlustur(depo, uygulamaSurumu()), null, 2));
      }
      const r = yedekUygula(depo, y, { secilen, yontem });
      if (r.hatalar.length) alert(r.hatalar.join('\n'));
      // İndirme başlasın diye kısa bekle, sonra kayıtlarla yeniden aç.
      setTimeout(yenile, 400);
    });
  };

  ciz();
  // Sayılar açılışta güncel olsun (iş, panel kurulduktan sonra kaydedilir).
  kap.closest('details')?.addEventListener('toggle', (e) => { if (e.target.open) ciz(); });
}
