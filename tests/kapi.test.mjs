// Kapı Tasarla (kapi/) testleri: node tests/kapi.test.mjs
import assert from 'node:assert/strict';
import vm from 'node:vm';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  KAPI_MODELLERI, PERVAZLAR, KOLLAR, KILITLER, RENKLER, varsayilanKapi, kapiBirlestir, kapiHesapla,
  kanatDeseni, kanatParcasi, kanatLevhasi, menteseler, KANAT_KALINLIK,
  listeSenkron, satirSec, isHesapla, birimYaz, birimOku,
} from '../kapi/js/kapiModel.js';
import { isEmriHtml, isEmriCsv } from '../kapi/js/isEmri.js';
import { levhaGcode, CNC_VARSAYILAN } from '../dolap/js/gcode.js';
import { levhaDxf, onYuzVar } from '../dolap/js/dxf.js';

let passed = 0;
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok  ${name}`);
  } catch (err) {
    console.error(`FAIL  ${name}\n      ${err.message}`);
    process.exitCode = 1;
  }
}

const KOK = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const oku = (f) => fs.readFileSync(path.join(KOK, f), 'utf8');
const CNC = {
  ...CNC_VARSAYILAN,
  takimlar: [{ no: 1, tur: 'freze', cap: 6 }, { no: 2, tur: 'freze', cap: 20 }, { no: 3, tur: 'v', cap: 12 }, { no: 4, tur: 'profil', cap: 22 }],
};

console.log('kapı');

test('net ölçü: atölye Excel iş emri formülleri (Excel cm, program mm)', () => {
  // Excel (cm): kasa üst = EN−3, kasa boy = BOY−2, kanat net = kasa üst−7 × kasa boy−5,
  // ebatlama = net−0,2, kaba = net+1,3; kasa boy adedi 2, üst 1, pervaz 4 + 2.
  const k = kapiBirlestir({ ...varsayilanKapi(), olcu: { giris: 'net', en: 900, boy: 2100, duvar: 180 }, adet: 2 });
  const h = kapiHesapla(k);
  const u = h.uretim;
  assert.deepEqual([u.kasaUst, u.kasaBoy, u.kasaDer], [870, 2080, 180]);
  assert.deepEqual(u.kanat, { en: 800, boy: 2030 });
  assert.deepEqual(u.ebatlama, { en: 798, boy: 2028 });
  assert.deepEqual(u.kaba, { en: 813, boy: 2043 });
  assert.equal(k.olcu.w, 800);
  assert.deepEqual([h.kabaGen, h.kabaYuk], [900, 2100]);
  assert.ok(h.altBosluk > 0 && h.altBosluk < 20);
  const ad = (a) => h.kesim.find((s) => s.ad === a);
  assert.equal(ad('Kasa boy').adet, 4);
  assert.equal(ad('Kasa boy').boy, 2080);
  assert.equal(ad('Kasa üst').adet, 2);
  assert.equal(ad('Kasa üst').kalinlik, 35);
  assert.equal(ad('Pervaz boy').adet, 8);
  assert.equal(ad('Pervaz üst').adet, 4);
  // Paylar değişince sonuç da değişir.
  const k2 = kapiBirlestir({ ...k, pay: { ...k.pay, kanatEn: 100 } });
  assert.equal(kapiHesapla(k2).uretim.kanat.en, 770);
  // Birim: ekranda cm, hesap mm.
  assert.equal(k.birim, 'cm');
  assert.equal(birimYaz(2028, 'cm'), '202,8');
  assert.equal(birimYaz(2028, 'mm'), '2028');
  assert.equal(birimOku('90,5', 'cm'), 905);
  assert.equal(birimOku('905', 'mm'), 905);
  // Eski kayıt (ölçü türü yok) kanat ölçüsü olarak okunur.
  const e = kapiBirlestir({ olcu: { w: 850, h: 2050, duvar: 150 } });
  assert.equal(e.olcu.giris, 'kanat');
  assert.equal(e.olcu.w, 850);
  // İlk sürümün cm değerli payları mm'ye çevrilir, kanat ölçüsü korunur.
  const ilk = kapiBirlestir({ olcu: { giris: 'net', en: 810, boy: 2007, w: 800, h: 2000, duvar: 200 },
    pay: { kasaUst: 3, kasaBoy: 2, kanatEn: 7, kanatBoy: 5, ebatlama: 0.2, kaba: 1.3, kasaKalinlik: 35 } });
  assert.equal(ilk.pay.kanatEn, 70);
  assert.deepEqual([ilk.olcu.en, ilk.olcu.boy, ilk.olcu.w, ilk.olcu.h], [900, 2070, 800, 2000]);
});

test('iş emri: satırlar, sağ / sol, dolu / camlı, toplam, CSV ve sayfa', () => {
  const k = kapiBirlestir(varsayilanKapi());
  listeSenkron(k);
  assert.equal(k.liste.length, 1);
  k.liste.push({ ...k.liste[0], en: 900, boy: 2100, yon: 'sag', adet: 3, cam: true });
  k.isEmri.camliFiyat = 7000;
  const is = isHesapla(k);
  assert.equal(is.adet, 4);
  assert.deepEqual([is.sag, is.sol], [3, 1]);
  assert.equal(is.camli.adet, 3);
  assert.equal(is.camli.tutar, 21000);
  assert.equal(is.toplam, is.dolu.tutar + 21000);
  assert.equal(is.kesim.find((s) => s.ad === 'Kanat' && s.boy === 2030).adet, 3);
  // Satır seçince ölçü kapıya geçer.
  satirSec(k, 1);
  assert.deepEqual([k.olcu.w, k.olcu.h, k.yon, k.adet], [800, 2030, 'sag', 3]);
  const csv = isEmriCsv(k);
  assert.ok(csv.includes('2;7000;VAR;90;210;20;3;;3;81,3;204,3;79,8;202,8;80;203;208;6;87;3;20'), csv);
  k.birim = 'mm';
  assert.ok(isEmriCsv(k).includes('2;7000;VAR;900;2100;200;3;;3;813;2043;798;2028;800;2030;2080;6;870;3;200'));
  const html = isEmriHtml(k);
  assert.ok(html.includes('KAPI İŞ EMRİ') && html.includes('KANAT EBATLAMA ÖLÇÜSÜ') && html.includes('GENEL TOPLAM'));
});

test('ölçüler (kanat girişi): kaba açıklık, kasa iç açıklığı, kesim listesi', () => {
  const k = kapiBirlestir({ ...varsayilanKapi(), olcu: { giris: 'kanat', w: 800, h: 2000, duvar: 200 } });
  const h = kapiHesapla(k);
  assert.equal(h.icGen, 806);
  assert.equal(h.icYuk, 2011);
  assert.equal(h.kabaGen, 906);
  assert.ok(h.kabaYuk > h.icYuk + 40);
  const ad = (a) => h.kesim.find((s) => s.ad === a);
  assert.equal(ad('Kanat').boy, 2000);
  assert.equal(ad('Kanat').en, 800);
  assert.equal(ad('Kanat').kalinlik, KANAT_KALINLIK);
  assert.equal(ad('Kasa dikme').adet, 2);
  assert.equal(ad('Kasa dikme').en, 200, 'kasa eni duvar kalınlığı');
  assert.equal(ad('Pervaz dikme').adet, 4, 'iki yüz × iki dikme');
  assert.equal(ad('Pervaz başlık').boy, h.icGen + 2 * k.pervaz.en);
  // Adet her şeyi çarpar.
  const k3 = { ...k, adet: 3 };
  const h3 = kapiHesapla(k3);
  assert.equal(h3.toplam, 3 * h3.birim);
  assert.equal(h3.kesim.find((s) => s.ad === 'Kasa dikme').adet, 6);
});

test('menteşe: 3 adet, uzun kapıda 4; kanat içinde', () => {
  const k = varsayilanKapi();
  assert.equal(menteseler(k).length, 3);
  assert.equal(menteseler({ ...k, olcu: { ...k.olcu, h: 2200 } }).length, 4);
  for (const y of menteseler(k)) assert.ok(y > 100 && y < k.olcu.h - 100);
});

test('modeller: desen kanadın içinde, cam modelleri cam listesinde', () => {
  const k = varsayilanKapi();
  for (const model of Object.keys(KAPI_MODELLERI)) {
    for (const [w, h] of [[700, 1950], [900, 2100]]) {
      const kk = { ...k, model, olcu: { ...k.olcu, w, h } };
      const d = kanatDeseni(kk);
      for (const c of [...d.cepler, ...d.camlar]) assert.ok(c.u0 >= 0 && c.u1 <= w && c.v0 >= 0 && c.v1 <= h && c.u1 - c.u0 > 50, `${model} ${w}`);
      for (const kn of d.kanallar) for (const [u, v] of kn.noktalar) assert.ok(u >= -2 && u <= w + 2 && v >= -2 && v <= h + 2, model);
      const hs = kapiHesapla(kk);
      assert.equal(hs.kesim.some((s) => s.ad.startsWith('Cam')), d.camlar.length > 0, model);
    }
  }
  assert.equal(kanatDeseni({ ...k, model: 'duz' }).kanallar.length, 0);
  assert.equal(kanatDeseni({ ...k, model: 'ikiPanel' }).kanallar.length, 2);
  // Cam şeridi kol tarafında: menteşe solda → şerit sağ yarıda.
  const s = kanatDeseni({ ...k, model: 'serit', yon: 'sol' }).camlar[0];
  assert.ok(s.u0 > k.olcu.w / 2);
  assert.ok(kanatDeseni({ ...k, model: 'serit', yon: 'sag' }).camlar[0].u1 < k.olcu.w / 2);
});

test('fiyat: model, ölçü, aksesuar fiyata yansır', () => {
  const k = varsayilanKapi();
  const t = (o) => kapiHesapla({ ...k, ...o }).toplam;
  assert.ok(t({ model: 'ikiPanel' }) > t({ model: 'duz' }));
  assert.ok(t({ olcu: { ...k.olcu, w: 1000, h: 2200 } }) > t({}));
  assert.ok(t({ mentese: { ...k.mentese, model: 'gizli' } }) > t({}));
  assert.ok(t({ pervaz: { ...k.pervaz, en: 100 } }) > t({ pervaz: { ...k.pervaz, en: 70 } }));
  for (const kol of Object.keys(KOLLAR)) assert.ok(kapiHesapla({ ...k, kol: { ...k.kol, model: kol } }).kalem.some((x) => x.ad === KOLLAR[kol].ad));
  for (const kl of Object.keys(KILITLER)) assert.ok(t({ kilit: kl }) > 0);
});

test('birleştirme: eksik / hatalı kayıt varsayılanla tamamlanır, ölçü sınırlanır', () => {
  const k = kapiBirlestir({ model: 'yok-boyle', olcu: { w: 5000 }, pervaz: { model: 'x' }, adet: 0 });
  assert.equal(k.model, 'duz');
  assert.equal(k.olcu.w, 1200);
  assert.equal(k.olcu.h, 2000);
  assert.equal(k.pervaz.model, 'duz');
  assert.equal(k.adet, 1);
  assert.ok(RENKLER.some((r) => r.id === k.renk));
  assert.ok(Object.keys(PERVAZLAR).every((p) => PERVAZLAR[p].kademe(80).every(([e, t]) => e > 0 && t > 0)));
});

test('CNC: desen programı ön yüzde, kesim programı kanadı ve cam yerini keser', () => {
  const k = { ...varsayilanKapi(), model: 'ustCam' };
  const on = kanatLevhasi(k, 'on');
  assert.ok(onYuzVar(on));
  const g = levhaGcode(on, KANAT_KALINLIK, CNC, { yuz: 'on' });
  assert.ok(g.metin.includes('ON YUZ'));
  assert.deepEqual(g.takimlar, [2], 'cep Ø20 frezeyle');
  const kes = levhaGcode(kanatLevhasi(k, 'arka'), KANAT_KALINLIK, CNC, {});
  assert.ok(kes.metin.includes(`Z-${KANAT_KALINLIK + CNC.tablaPay}`), 'boydan kesim');
  // Kesim programında cam yeri (iç kontur) ve dış kontur var: en az iki tam derinlik dolaşımı.
  assert.ok((kes.metin.match(new RegExp(`Z-${KANAT_KALINLIK + CNC.tablaPay}`, 'g')) || []).length >= 2);
  // Klasik: profil bıçağı; çizgili: V freze.
  assert.deepEqual(levhaGcode(kanatLevhasi({ ...k, model: 'ikiPanel' }, 'on'), 40, CNC, { yuz: 'on' }).takimlar, [4]);
  assert.deepEqual(levhaGcode(kanatLevhasi({ ...k, model: 'yatay' }, 'on'), 40, CNC, { yuz: 'on' }).takimlar, [3]);
  // Düz kanatta desen işi yok.
  assert.ok(!onYuzVar(kanatLevhasi({ ...k, model: 'duz' }, 'on')));
  // DXF katmanları.
  assert.ok(levhaDxf(kanatLevhasi({ ...k, model: 'ikiPanel' }, 'on'), { yuz: 'on' }).includes('ON_PROFIL_Z6'));
  assert.ok(levhaDxf(kanatLevhasi(k, 'arka')).includes('KESIM'));
  // Arka parça: cam yeri u'da aynalı (kesim kanat arka yüzü yukarıyken yapılır).
  const kk = { ...k, model: 'serit', yon: 'sol' };
  const a = kanatParcasi(kk, 'arka').pencere, o = kanatParcasi(kk, 'on').pencere;
  assert.ok(Math.abs(a.y0 - (kk.olcu.w - o.y1)) < 0.01);
});

test('ayrı uygulama: manifest, simge, servis çalışanı, masaüstü menüsü', () => {
  const m = JSON.parse(oku('kapi/kapi.webmanifest'));
  assert.equal(m.name, 'Kapı Tasarla');
  for (const i of m.icons) assert.ok(fs.existsSync(path.join(KOK, 'kapi', i.src)), i.src);
  const diger = [JSON.parse(oku('manifest.webmanifest')), JSON.parse(oku('dolap/dolap.webmanifest')), JSON.parse(oku('dolap/tasarla.webmanifest'))];
  for (const d of diger) assert.notEqual(d.name, m.name);
  assert.ok(oku('kapi/index.html').includes('href="kapi.webmanifest"'));
  const sw = oku('sw.js');
  for (const f of fs.readdirSync(path.join(KOK, 'kapi/js'))) assert.ok(sw.includes(`./kapi/js/${f}`), `${f} sw.js listesinde yok`);
  for (const f of ['./kapi/index.html', './kapi/kapi.css', './kapi/kapi.webmanifest', './dolap/tasarla.css']) assert.ok(sw.includes(f), f);
  assert.ok(/"kapi\/\*\*"/.test(oku('package.json')), 'electron paketine kapi/ girmiyor');
  assert.ok(oku('desktop/main.cjs').includes('kapi/index.html'));
});

/** Sayfadaki THREE SEÇİCİ betiğini çalıştırıp kurduğu import map'i döndürür. */
function secilenHarita(html, gl2) {
  const betik = html.match(/<script>\n\/\/ THREE SEÇİCİ[\s\S]*?<\/script>/)[0].replace(/^<script>|<\/script>$/g, '');
  let eklenen = null;
  const canvas = { getContext: (t) => (t === 'webgl2' && gl2 ? { getExtension: () => null } : null) };
  const document = {
    createElement: (t) => (t === 'canvas' ? canvas : { type: '', textContent: '' }),
    currentScript: { parentNode: { insertBefore: (s) => { eklenen = s; } }, nextSibling: null },
  };
  vm.runInNewContext(betik, { document, window: gl2 ? { WebGL2RenderingContext() {} } : {} });
  assert.equal(eklenen.type, 'importmap');
  return JSON.parse(eklenen.textContent).imports;
}

test('açılış: sürüm kurtarma, sürümlü modüller, açılış bekçisi', () => {
  const html = oku('kapi/index.html');
  const V = oku('sw.js').match(/const VERSION = '([^']+)'/)[1];
  assert.ok(html.includes(`<meta name="app-version" content="${V}">`), 'kapi/index.html sürümü sw.js ile aynı değil');
  assert.ok(html.includes(`var V = '${V}';`), 'kurtarma betiği sürümü eski');
  assert.ok(html.includes(`src="js/kapi.js?v=${V}"`));
  // kapi.js'in bütün yerel modülleri import map'te sürümlü adrese gider.
  const harita = secilenHarita(html, true);
  assert.deepEqual(Object.keys(secilenHarita(html, false)), Object.keys(harita), 'WebGL 1 haritası eksik');
  const gorulen = new Set(), sira = ['kapi/js/kapi.js'];
  while (sira.length) {
    const f = sira.pop();
    if (gorulen.has(f)) continue;
    gorulen.add(f);
    for (const m of oku(f).matchAll(/(?:import|export)[^'"]*?from\s*['"](\.[^'"]+)['"]|import\(\s*['"](\.[^'"]+)['"]\s*\)/g)) {
      sira.push(path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1] || m[2])));
    }
  }
  gorulen.delete('kapi/js/kapi.js');
  for (const f of gorulen) {
    const anahtar = f.startsWith('kapi/') ? `./${f.slice(5)}` : `../${f}`;
    assert.equal(harita[anahtar], `${anahtar}?v=${V}`, `${f} import map'te sürümlü değil`);
  }
  assert.ok(html.indexOf('kapiUyari') < html.indexOf('<script type="module"'), 'açılış bekçisi modülden önce olmalı');
  assert.ok(oku('kapi/js/kapi.js').includes('window.kapiBasladi = true'));
});

console.log(`\n${passed} test geçti${process.exitCode ? ' (hatalar var)' : ''}`);
