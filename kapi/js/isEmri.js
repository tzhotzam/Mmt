// Kapı iş emri: atölyenin Excel iş emri düzeninde yazdırılabilir sayfa
// (A4 yatay). Başlık bilgileri, ölçü satırları (net ölçü → kanat kaba /
// ebatlama / net, kasa, pervaz), toplam sağ / sol / adet, notlar, iş tutarı
// ve onay kutusu. Tarayıcıya bağlı değildir.

import { KAPI_MODELLERI, PERVAZLAR, BIRIMLER, renkBul, isHesapla, birimYaz } from './kapiModel.js';

const kac = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const para = (v) => new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 }).format(v) + ' ₺';
const tarih = (d) => {
  if (!d) return '';
  const t = d instanceof Date ? d : new Date(`${d}T12:00:00`);
  return Number.isNaN(t.getTime()) ? kac(d) : t.toLocaleDateString('tr-TR');
};

/** İş emri sayfasının HTML'i (stil dahil). */
export function isEmriHtml(k, bugun = new Date()) {
  const is = isHesapla(k);
  const ie = k.isEmri || {};
  const sayi = (v) => birimYaz(v, k.birim);
  const br = (BIRIMLER[k.birim] || BIRIMLER.cm).ad;
  const renk = renkBul(k.renk).ad;
  const satir = is.satirlar.map(({ no, k: x, h, birim, s }) => {
    const u = h.uretim, n = x.adet;
    return `<tr>
      <td>${no}</td><td class="s">${para(birim)}</td><td>${s.cam ? 'VAR' : ''}</td>
      <td class="g">${sayi(x.olcu.en)}</td><td class="g">${sayi(x.olcu.boy)}</td><td class="g">${sayi(x.olcu.duvar)}</td>
      <td>${x.yon === 'sag' ? n : ''}</td><td>${x.yon === 'sol' ? n : ''}</td><td class="b">${n}</td>
      <td>${sayi(u.kaba.en)}</td><td>${sayi(u.kaba.boy)}</td><td>${n}</td>
      <td>${sayi(u.ebatlama.en)}</td><td>${sayi(u.ebatlama.boy)}</td><td>${n}</td>
      <td class="b">${sayi(u.kanat.en)}</td><td class="b">${sayi(u.kanat.boy)}</td><td>${n}</td>
      <td>${sayi(u.kasaBoy)}</td><td>${2 * n}</td><td>${sayi(u.kasaUst)}</td><td>${n}</td><td>${sayi(u.kasaDer)}</td>
      <td>${sayi(u.pervazBoy)}</td><td>${4 * n}</td><td>${sayi(u.pervazUst)}</td><td>${2 * n}</td>
    </tr>`;
  }).join('');
  const notlar = String(ie.not || '').split('\n').filter((x) => x.trim())
    .map((x) => `<li>${kac(x)}</li>`).join('') + '<li>ÖLÇÜLER SADELEŞTİRİLMİŞTİR DEĞİŞİKLİK YAPMAYIN</li>';
  const py = k.pay;
  return `<style>
    @page { size: A4 landscape; margin: 8mm; }
    .ie { font: 8.5pt/1.25 Arial, Helvetica, sans-serif; color: #000; }
    .ie h1 { text-align: center; font-size: 15pt; margin: 0 0 3mm; letter-spacing: .08em; }
    .ie table { border-collapse: collapse; width: 100%; }
    .ie td, .ie th { border: .25mm solid #000; padding: .8mm 1mm; text-align: center; vertical-align: middle; }
    .ie th { background: #e6e6e6; font-weight: 700; font-size: 7.5pt; }
    .ie .bas td { text-align: left; height: 6mm; }
    .ie .bas td.e { background: #e6e6e6; font-weight: 700; width: 24mm; }
    .ie .olcu td { font-variant-numeric: tabular-nums; }
    .ie td.g { background: #fff6c8; font-weight: 700; }
    .ie td.b { font-weight: 700; }
    .ie td.s { white-space: nowrap; }
    .ie .alt { display: grid; grid-template-columns: 1.1fr 1.3fr 1fr; gap: 4mm; margin-top: 3mm; align-items: start; }
    .ie ul { margin: 0; padding-left: 4mm; }
    .ie .onay { border: .25mm solid #000; height: 26mm; padding: 1mm 2mm; font-weight: 700; }
    .ie .pay { font-size: 7pt; color: #333; margin-top: 2mm; }
  </style>
  <div class="ie">
    <h1>KAPI İŞ EMRİ</h1>
    <table class="bas">
      <tr><td class="e">MÜŞTERİ</td><td>${kac(k.musteri)}</td><td class="e">MÜŞTERİ ADRESİ</td><td>${kac(ie.adres)}</td><td class="e">SİPARİŞ TARİHİ</td><td>${tarih(bugun)}</td></tr>
      <tr><td class="e">İLETİŞİM</td><td>${kac(ie.iletisim)}</td><td class="e">PROJE NO</td><td>${kac(ie.projeNo)}</td><td class="e">TESLİM TARİHİ</td><td>${tarih(ie.teslim)}</td></tr>
      <tr><td class="e">KANAT MODEL</td><td>${kac(KAPI_MODELLERI[k.model].kod)} · ${kac(KAPI_MODELLERI[k.model].ad)}</td><td class="e">KANAT RENK</td><td>${kac(renk)}</td><td class="e">PERVAZ MODEL</td><td>${kac(PERVAZLAR[k.pervaz.model].ad)} · ${k.pervaz.en} mm</td></tr>
      <tr><td class="e">KASA MODEL</td><td>${kac(ie.kasaModel)}</td><td class="e">KASA - PERVAZ RENK</td><td>${kac(renk)}</td><td class="e">CONTA RENGİ</td><td>${kac(ie.contaRenk)}</td></tr>
    </table>
    <table class="olcu" style="margin-top:3mm">
      <thead>
        <tr><th colspan="3"></th><th colspan="6">NET ÖLÇÜ (${br})</th><th colspan="3">KANAT KABA ÖLÇÜ</th><th colspan="3">KANAT EBATLAMA ÖLÇÜSÜ</th>
          <th colspan="3">KANAT NET ÖLÇÜ</th><th colspan="5">KASA NET ÖLÇÜ</th><th colspan="4">PERVAZ NET ÖLÇÜ</th></tr>
        <tr><th>SIRA NO</th><th>BİRİM FİYATI</th><th>CAM</th><th>EN</th><th>BOY</th><th>DER</th><th>SAĞ</th><th>SOL</th><th>ADET</th>
          <th>EN</th><th>BOY</th><th>ADET</th><th>EN</th><th>BOY</th><th>ADET</th><th>EN</th><th>BOY</th><th>ADET</th>
          <th>KASA BOY</th><th>ADET</th><th>KASA ÜST</th><th>ADET</th><th>KASA DER</th>
          <th>BOY (DIŞTAN)</th><th>ADET</th><th>ÜST (İÇTEN)</th><th>ADET</th></tr>
      </thead>
      <tbody>${satir}</tbody>
      <tfoot><tr><th colspan="6">TOPLAM</th><th>${is.sag}</th><th>${is.sol}</th><th>${is.adet}</th><th colspan="18"></th></tr></tfoot>
    </table>
    <div class="alt">
      <div><ul>${notlar}</ul>
        <div class="pay">Paylar: kasa üst = net en − ${sayi(py.kasaUst)} · kasa boy = net boy − ${sayi(py.kasaBoy)} · kanat = kasa üst − ${sayi(py.kanatEn)} × kasa boy − ${sayi(py.kanatBoy)} · ebatlama −${sayi(py.ebatlama)} · kaba +${sayi(py.kaba)} · kasa kalınlığı ${sayi(py.kasaKalinlik)} (${br}). Bütün ölçüler ${br}. SAĞ / SOL: menteşe tarafı.</div></div>
      <table>
        <tr><th colspan="4">İŞ TUTARI</th></tr>
        <tr><th>MALZEME</th><th>ADET</th><th>BİRİM</th><th>TOPLAM</th></tr>
        <tr><td>DOLU</td><td>${is.dolu.adet}</td><td>${is.dolu.adet ? para(is.dolu.tutar / is.dolu.adet) : ''}</td><td>${is.dolu.adet ? para(is.dolu.tutar) : ''}</td></tr>
        <tr><td>CAMLI</td><td>${is.camli.adet}</td><td>${is.camli.adet ? para(is.camli.tutar / is.camli.adet) : ''}</td><td>${is.camli.adet ? para(is.camli.tutar) : ''}</td></tr>
        <tr><th>GENEL TOPLAM</th><th>${is.adet}</th><th></th><th>${para(is.toplam)}</th></tr>
      </table>
      <div class="onay">ONAY</div>
    </div>
  </div>`;
}

/** İş emri satırları Excel'de açılacak CSV (noktalı virgül, ondalık virgül). */
export function isEmriCsv(k) {
  const is = isHesapla(k);
  const s = (v) => birimYaz(v, k.birim);
  const br = (BIRIMLER[k.birim] || BIRIMLER.cm).ad;
  const basliklar = ['SIRA NO', 'BİRİM FİYATI', 'CAM', `NET EN (${br})`, 'NET BOY', 'DER', 'SAĞ', 'SOL', 'ADET',
    'KABA EN', 'KABA BOY', 'EBATLAMA EN', 'EBATLAMA BOY', 'KANAT NET EN', 'KANAT NET BOY',
    'KASA BOY', 'KASA BOY ADET', 'KASA ÜST', 'KASA ÜST ADET', 'KASA DER', 'PERVAZ BOY DIŞTAN', 'PERVAZ BOY ADET', 'PERVAZ ÜST İÇTEN', 'PERVAZ ÜST ADET'];
  const satirlar = is.satirlar.map(({ no, k: x, h, birim, s: st }) => {
    const u = h.uretim, n = x.adet;
    return [no, Math.round(birim), st.cam ? 'VAR' : '', s(x.olcu.en), s(x.olcu.boy), s(x.olcu.duvar),
      x.yon === 'sag' ? n : '', x.yon === 'sol' ? n : '', n,
      s(u.kaba.en), s(u.kaba.boy), s(u.ebatlama.en), s(u.ebatlama.boy), s(u.kanat.en), s(u.kanat.boy),
      s(u.kasaBoy), 2 * n, s(u.kasaUst), n, s(u.kasaDer), s(u.pervazBoy), 4 * n, s(u.pervazUst), 2 * n].join(';');
  });
  return '﻿' + [basliklar.join(';'), ...satirlar, ['TOPLAM', '', '', '', '', '', is.sag, is.sol, is.adet].join(';')].join('\r\n');
}
