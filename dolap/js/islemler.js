// Yüzey işlemleri: parçanın üstüne açılan kanal ve oyuklar.
//
//   • Baca deliği — davlumbaz üstündeki kısa dolabın alt ve üst tablasında
//     (davlumbaz borusu dolabın içinden geçer). Çap projeden, 0 = yok.
//   • LED kanalı — üst dolabın alt tablasının ALT yüzünde, önden verilen
//     mesafede boydan boya; LED profili gömülür. Alt yüz delinen yüz
//     olmadığından ön yüz programına (ters yüz) düşer.
//   • Kablo deliği — üst tablası olan dolapta (TV ünitesi) tablanın arka
//     ortasında, yoksa arkalıkta.
//   • Tesisat / priz oyuğu — mekânda dolabın arkasına düşen tesisat
//     yerinin hizasında arkalık dikdörtgen oyulur; atölyede ölçüp oymaya
//     gerek kalmaz.
//
// Parçaya yazılanlar (çizim koordinatında, bant düşülmemiş net ölçü):
//   p.oyuklar  [{ tip:'daire', x, y, r, ad } | { tip:'dikdortgen', x0, y0, x1, y1, ad }]
//              boydan kesilir (iç kontur)
//   p.kanallar [{ x0, y0, x1, y1, en, derinlik, ad }] delinen yüzde kanal
//   p.frezeler { tur:'kanal', yuz:'on', takim:'duz', ... } ters yüzde kanal
// Bu dosya tarayıcıya bağlı değildir.

export const ISLEM_VARSAYILAN = {
  bacaCap: 150,              // davlumbaz baca deliği (0 = yok)
  led: { en: 12, derinlik: 8, ondan: 40 },
  tesisatPay: 20,            // tesisat oyuğunun her yanda payı
};

const yuv = (v) => Math.round(v * 10) / 10;

function oyukEkle(p, o) {
  (p.oyuklar ||= []).push(o);
  // Oyuğa düşen delikler (raf pimi vb.) silinir.
  const icinde = (d) => (o.tip === 'daire'
    ? Math.hypot(d.x - o.x, d.y - o.y) < o.r + d.cap / 2 + 3
    : d.x > o.x0 - d.cap / 2 - 3 && d.x < o.x1 + d.cap / 2 + 3 && d.y > o.y0 - d.cap / 2 - 3 && d.y < o.y1 + d.cap / 2 + 3);
  p.delikler = p.delikler.filter((d) => !icinde(d));
}

/**
 * Bir modülün parçalarına yüzey işlemlerini uygular (yerinde değiştirir).
 * @param {Array} parcalar modulParcalari() içindeki parçalar
 * @param {object} m modül (ölçüleri çözülmüş)
 * @param {object} proje
 * @param {object} konum yerlestir() çıktısı (tesisatlar)
 * @param {number} yKaydir davlumbazda kısa dolabın kaydırması
 */
export function islemleriUygula(parcalar, m, proje, konum = {}, yKaydir = 0) {
  const ay = { ...ISLEM_VARSAYILAN, ...(proje.islem || {}), led: { ...ISLEM_VARSAYILAN.led, ...(proje.islem?.led || {}) } };
  const bul = (ad) => parcalar.filter((p) => p.ad === ad);

  // Baca deliği: davlumbaz üstü kısa dolap.
  if (m.tip === 'ust' && m.ustTur === 'davlumbaz' && ay.bacaCap > 0) {
    for (const p of [...bul('Alt tabla'), ...bul('Üst tabla')]) {
      const r = Math.min(ay.bacaCap / 2, p.boy / 2 - 30, p.en / 2 - 30);
      if (r > 20) oyukEkle(p, { tip: 'daire', x: yuv(p.boy / 2), y: yuv(p.en / 2), r: yuv(r), ad: `baca Ø${yuv(2 * r)}` });
    }
  }

  // LED kanalı: üst dolabın alt tablası, alt yüz (önden "ondan" mm).
  if (m.led && m.tip === 'ust') {
    const { en, derinlik, ondan } = ay.led;
    for (const p of bul('Alt tabla')) {
      // Üst yüzü delinen tablada çizim y'si önden ölçülür.
      const y = p.yuz === 'Üst yüz' ? ondan : p.en - ondan;
      if (y < en || y > p.en - en) continue;
      (p.frezeler ||= []).push({
        tur: 'kanal', yuz: 'on', takim: 'duz', kapali: false, derinlik: Math.min(derinlik, p.kalinlik - 6), en,
        noktalar: [[-2, y], [p.boy + 2, y]], ad: `LED kanalı ${en}×${derinlik}`,
      });
    }
  }

  // Kablo deliği.
  if (m.kabloDelik > 0) {
    const r = m.kabloDelik / 2;
    const tabla = bul('Üst tabla')[0];
    if (tabla) {
      const arkadan = 60;
      const y = tabla.yuz === 'Üst yüz' ? tabla.en - arkadan : arkadan;
      oyukEkle(tabla, { tip: 'daire', x: yuv(tabla.boy / 2), y, r, ad: `kablo Ø${m.kabloDelik}` });
    } else {
      const ark = parcalar.filter((p) => p.grup === 'arkalik').sort((a, b) => b.kutu.y - a.kutu.y)[0];
      if (ark && ark.en > 2 * r + 120) {
        oyukEkle(ark, { tip: 'daire', x: yuv(ark.boy / 2), y: yuv(ark.en - 150), r, ad: `kablo Ø${m.kabloDelik}` });
        ark.yuz = 'Ön yüz (dolap içi)';
      }
    }
  }

  // Tesisat / priz: arkalığın önüne geldiği yer oyulur.
  for (const ts of konum.tesisatlar || []) {
    for (const p of parcalar.filter((q) => q.grup === 'arkalik')) {
      // Arkalık çizimi: x = modül x, y = arkalığın altından (3B y − kutu.y).
      const a = p.kutu.y + yKaydir;
      const x0 = Math.max(10, ts.x0 - ay.tesisatPay), x1 = Math.min(p.boy - 10, ts.x1 + ay.tesisatPay);
      const y0 = Math.max(10, ts.y0 - a - ay.tesisatPay), y1 = Math.min(p.en - 10, ts.y1 - a + ay.tesisatPay);
      if (x1 - x0 < 20 || y1 - y0 < 20) continue;
      oyukEkle(p, { tip: 'dikdortgen', x0: yuv(x0), y0: yuv(y0), x1: yuv(x1), y1: yuv(y1), ad: 'tesisat' });
      p.yuz = 'Ön yüz (dolap içi)';
    }
  }
}

/**
 * Kanalın takım yolları: eksene paralel çizgi; kanal takımdan genişse
 * yan yana birkaç geçiş. Dönen her yol [[x,y],[x,y]].
 */
export function kanalGecisleri(a, b, en, cap) {
  const yatay = Math.abs(b[1] - a[1]) < Math.abs(b[0] - a[0]);
  const r = cap / 2;
  const yari = Math.max(0, en / 2 - r);
  const ofs = [];
  if (yari < 0.05) ofs.push(0);
  else {
    const n = Math.max(1, Math.ceil((2 * yari) / (cap * 0.6)));
    for (let i = 0; i <= n; i++) ofs.push(-yari + (2 * yari * i) / n);
  }
  return ofs.map((o) => (yatay ? [[a[0], a[1] + o], [b[0], b[1] + o]] : [[a[0] + o, a[1]], [b[0] + o, b[1]]]));
}
