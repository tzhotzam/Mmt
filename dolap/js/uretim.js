// Üretim işi: tasarlanan proje × adet (ör. 25 daire) + aynı kesim planına
// eklenen başka projeler × adetleri. Tasarım ekranı tek daireyi gösterir;
// kesim listesi, levha planı, hırdavat, maliyet ve etiketler bu birleşik
// listeden çıkar.
// Bu dosya tarayıcıya bağlı değildir.

import { projeyiCoz } from './govde.js';

const ADI = { govde: 'gövde', kapak: 'kapak', arkalik: 'arkalık' };

/**
 * @param {object} proje ana proje (proje.adet, proje.ekProjeler)
 * @param {object} cozum ana projenin projeyiCoz() sonucu
 * @returns {{ parcalar:Array, moduller:Array, isler:Array, uyarilar:string[], daireSayisi:number }}
 */
export function uretimCoz(proje, cozum) {
  const isler = [{ onEk: '', ad: proje.ad || 'Proje', adet: adetOku(proje.adet), cozum, proje }];
  const uyarilar = [];
  (proje.ekProjeler || []).forEach((e, i) => {
    let c;
    try { c = projeyiCoz(e.veri); } catch { uyarilar.push(`Ek proje "${e.ad}" çözülemedi; atlandı.`); return; }
    for (const mz of ['govde', 'kapak', 'arkalik']) {
      const a = proje.malzeme[mz].kalinlik, b = e.veri.malzeme?.[mz]?.kalinlik;
      if (b !== undefined && a !== b) uyarilar.push(`Ek proje "${e.ad}": ${ADI[mz]} ${b} mm, bu proje ${a} mm. Aynı levhaya dizildi; kalınlığı kontrol edin.`);
    }
    isler.push({ onEk: `P${i + 2}·`, ad: e.ad, adet: adetOku(e.adet), cozum: c, proje: e.veri });
  });

  const parcalar = [], moduller = [];
  for (const is of isler) {
    for (let k = 1; k <= is.adet; k++) {
      for (const p of is.cozum.parcalar) {
        parcalar.push({
          ...p,
          no: is.onEk + p.no,
          uid: `${is.onEk}${p.no}#${k}`,
          daire: is.adet > 1 ? k : 0,
          projeOnEk: is.onEk,
          projeAd: is.ad,
        });
      }
      for (const x of is.cozum.moduller) moduller.push({ ...x, daire: k, projeOnEk: is.onEk });
    }
  }
  return { parcalar, moduller, isler, uyarilar, tasarim: cozum, daireSayisi: isler.reduce((a, x) => a + x.adet, 0) };
}

function adetOku(v) {
  return Math.max(1, Math.min(500, Math.round(Number(v) || 1)));
}
