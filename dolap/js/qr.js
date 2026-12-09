// QR kod üreteci (ISO/IEC 18004): bayt kipi, hata düzeltme M (%15),
// sürüm 1–10 (en çok 213 bayt). Dışarıdan kütüphane yok; etiketler
// internetsiz basılır. Bu dosya tarayıcıya bağlı değildir.

// Sürüm başına: [toplam kod sözcüğü, blok başına EC, [blok sayısı, veri]…] (seviye M)
const BLOK_M = [
  null,
  [26, 10, [[1, 16]]],
  [44, 16, [[1, 28]]],
  [70, 26, [[1, 44]]],
  [100, 18, [[2, 32]]],
  [134, 24, [[2, 43]]],
  [172, 16, [[4, 27]]],
  [196, 18, [[4, 31]]],
  [242, 22, [[2, 38], [2, 39]]],
  [292, 22, [[3, 36], [2, 37]]],
  [346, 26, [[4, 43], [1, 44]]],
];
const HIZA = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];

// GF(256), indirgeme polinomu 0x11d
const USTEL = new Uint8Array(512), LOG = new Uint8Array(256);
{
  let x = 1;
  for (let i = 0; i < 255; i++) { USTEL[i] = x; LOG[x] = i; x <<= 1; if (x & 0x100) x ^= 0x11d; }
  for (let i = 255; i < 512; i++) USTEL[i] = USTEL[i - 255];
}
const carp = (a, b) => (a && b ? USTEL[LOG[a] + LOG[b]] : 0);

function ureteç(n) {
  let g = [1];
  for (let i = 0; i < n; i++) {
    const y = new Array(g.length + 1).fill(0);
    for (let j = 0; j < g.length; j++) { y[j] ^= g[j]; y[j + 1] ^= carp(g[j], USTEL[i]); }
    g = y;
  }
  return g;
}

function hataKodu(veri, n) {
  const g = ureteç(n);
  const r = [...veri, ...new Array(n).fill(0)];
  for (let i = 0; i < veri.length; i++) {
    const k = r[i];
    if (!k) continue;
    for (let j = 0; j < g.length; j++) r[i + j] ^= carp(g[j], k);
  }
  return r.slice(veri.length);
}

function utf8(s) {
  return [...new TextEncoder().encode(String(s))];
}

/** Veri kod sözcükleri (bayt kipi, dolgu dahil). */
function veriSozcukleri(baytlar, surum) {
  const [toplam, ec, gruplar] = BLOK_M[surum];
  const kapasite = toplam - ec * gruplar.reduce((a, [n]) => a + n, 0);
  const bit = [];
  const yaz = (v, n) => { for (let i = n - 1; i >= 0; i--) bit.push((v >>> i) & 1); };
  yaz(0b0100, 4);
  yaz(baytlar.length, surum < 10 ? 8 : 16);
  for (const b of baytlar) yaz(b, 8);
  yaz(0, Math.min(4, kapasite * 8 - bit.length));
  while (bit.length % 8) bit.push(0);
  const s = [];
  for (let i = 0; i < bit.length; i += 8) s.push(parseInt(bit.slice(i, i + 8).join(''), 2));
  for (let i = 0; s.length < kapasite; i++) s.push(i % 2 ? 0x11 : 0xec);
  return s;
}

/** Bloklara böl, EC ekle, iç içe diz. */
function sozcukler(veri, surum) {
  const [, ec, gruplar] = BLOK_M[surum];
  const bloklar = [];
  let k = 0;
  for (const [n, uz] of gruplar) for (let i = 0; i < n; i++) { bloklar.push(veri.slice(k, k + uz)); k += uz; }
  const ecler = bloklar.map((b) => hataKodu(b, ec));
  const sonuc = [];
  const enUzun = Math.max(...bloklar.map((b) => b.length));
  for (let i = 0; i < enUzun; i++) for (const b of bloklar) if (i < b.length) sonuc.push(b[i]);
  for (let i = 0; i < ec; i++) for (const e of ecler) sonuc.push(e[i]);
  return sonuc;
}

function bch(v, poli, derece) {
  let r = v << derece;
  const ust = Math.floor(Math.log2(poli));
  for (let i = Math.floor(Math.log2(r)); i >= ust; i--) if ((r >>> i) & 1) r ^= poli << (i - ust);
  return (v << derece) | r;
}

const MASKE = [
  (i, j) => (i + j) % 2 === 0,
  (i) => i % 2 === 0,
  (i, j) => j % 3 === 0,
  (i, j) => (i + j) % 3 === 0,
  (i, j) => (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0,
  (i, j) => ((i * j) % 2) + ((i * j) % 3) === 0,
  (i, j) => (((i * j) % 2) + ((i * j) % 3)) % 2 === 0,
  (i, j) => (((i + j) % 2) + ((i * j) % 3)) % 2 === 0,
];

function iskelet(surum) {
  const N = 17 + 4 * surum;
  const m = Array.from({ length: N }, () => new Array(N).fill(null));   // null = veri yeri
  const koy = (i, j, v) => { if (i >= 0 && j >= 0 && i < N && j < N) m[i][j] = v; };
  // Konum desenleri + ayraç
  for (const [r, c] of [[0, 0], [0, N - 7], [N - 7, 0]]) {
    for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) {
      const ic = i >= 0 && i <= 6 && j >= 0 && j <= 6;
      const kara = ic && (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4));
      koy(r + i, c + j, kara ? 1 : 0);
    }
  }
  // Zamanlama
  for (let i = 8; i < N - 8; i++) { m[6][i] = i % 2 ? 0 : 1; m[i][6] = i % 2 ? 0 : 1; }
  // Hizalama
  const h = HIZA[surum];
  const son = h.length - 1;
  h.forEach((r, a) => h.forEach((c, b) => {
    if ((a === 0 && b === 0) || (a === 0 && b === son) || (a === son && b === 0)) return;   // konum desenleri
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) m[r + i][c + j] = Math.max(Math.abs(i), Math.abs(j)) !== 1 ? 1 : 0;
  }));
  // Format alanları (yer ayır) ve karanlık modül
  for (let i = 0; i < 9; i++) { if (m[8][i] === null) m[8][i] = 0; if (m[i][8] === null) m[i][8] = 0; }
  for (let i = 0; i < 8; i++) { if (m[8][N - 1 - i] === null) m[8][N - 1 - i] = 0; if (m[N - 1 - i][8] === null) m[N - 1 - i][8] = 0; }
  m[N - 8][8] = 1;
  // Sürüm bilgisi (7+)
  if (surum >= 7) {
    const v = bch(surum, 0x1f25, 12);
    for (let k = 0; k < 18; k++) {
      const b = (v >>> k) & 1;
      const a = Math.floor(k / 3), c = N - 11 + (k % 3);
      m[a][c] = b; m[c][a] = b;
    }
  }
  return m;
}

function formatYaz(m, maske) {
  const N = m.length;
  const v = bch((0b00 << 3) | maske, 0x537, 10) ^ 0x5412;   // M = 00
  const b = (k) => (v >>> k) & 1;
  // m[satır][sütun]; bit 0 en düşük.
  for (let k = 0; k <= 5; k++) m[k][8] = b(k);
  m[7][8] = b(6); m[8][8] = b(7); m[8][7] = b(8);
  for (let k = 9; k < 15; k++) m[8][14 - k] = b(k);
  for (let k = 0; k < 8; k++) m[8][N - 1 - k] = b(k);
  for (let k = 8; k < 15; k++) m[N - 15 + k][8] = b(k);
}

function ceza(m) {
  const N = m.length;
  let p = 0;
  for (let yon = 0; yon < 2; yon++) {
    for (let i = 0; i < N; i++) {
      let say = 1;
      for (let j = 1; j < N; j++) {
        const a = yon ? m[j][i] : m[i][j], o = yon ? m[j - 1][i] : m[i][j - 1];
        if (a === o) { say++; if (say === 5) p += 3; else if (say > 5) p++; } else say = 1;
      }
    }
  }
  for (let i = 0; i < N - 1; i++) for (let j = 0; j < N - 1; j++) {
    const v = m[i][j];
    if (v === m[i + 1][j] && v === m[i][j + 1] && v === m[i + 1][j + 1]) p += 3;
  }
  const desen = [[1, 0, 1, 1, 1, 0, 1, 0, 0, 0, 0], [0, 0, 0, 0, 1, 0, 1, 1, 1, 0, 1]];
  for (let i = 0; i < N; i++) for (let j = 0; j <= N - 11; j++) {
    for (const d of desen) {
      if (d.every((x, k) => m[i][j + k] === x)) p += 40;
      if (d.every((x, k) => m[j + k][i] === x)) p += 40;
    }
  }
  const kara = m.reduce((a, r) => a + r.reduce((b, x) => b + x, 0), 0);
  p += Math.floor(Math.abs((kara * 100) / (N * N) - 50) / 5) * 10;
  return p;
}

/**
 * Metni QR matrisine çevirir.
 * @returns {number[][]} 1 = siyah; sessiz bölge eklenmez
 */
export function qrMatris(metin) {
  const baytlar = utf8(metin);
  let surum = 1;
  for (; surum <= 10; surum++) {
    const [toplam, ec, gruplar] = BLOK_M[surum];
    const kap = toplam - ec * gruplar.reduce((a, [n]) => a + n, 0);
    if (4 + (surum < 10 ? 8 : 16) + 8 * baytlar.length <= kap * 8) break;
  }
  if (surum > 10) throw new Error('QR için metin çok uzun (en çok ~200 bayt).');
  const kodlar = sozcukler(veriSozcukleri(baytlar, surum), surum);
  const bitler = kodlar.flatMap((b) => [7, 6, 5, 4, 3, 2, 1, 0].map((k) => (b >>> k) & 1));
  const tem = iskelet(surum);
  const N = tem.length;
  // Veriyi zikzak yerleştir (sağdan sola sütun çiftleri, yukarı-aşağı).
  const yer = [];
  for (let sag = N - 1; sag >= 1; sag -= 2) {
    if (sag === 6) sag = 5;
    const yukari = ((N - 1 - sag) >> 1) % 2 === 0;
    for (let k = 0; k < N; k++) {
      const i = yukari ? N - 1 - k : k;
      for (const j of [sag, sag - 1]) if (tem[i][j] === null) yer.push([i, j]);
    }
  }
  let enIyi = null, enCeza = Infinity;
  for (let mk = 0; mk < 8; mk++) {
    const m = tem.map((r) => r.slice());
    yer.forEach(([i, j], k) => { m[i][j] = (bitler[k] || 0) ^ (MASKE[mk](i, j) ? 1 : 0); });
    formatYaz(m, mk);
    const c = ceza(m);
    if (c < enCeza) { enCeza = c; enIyi = m; }
  }
  return enIyi;
}

/** QR kod SVG'si (4 modül sessiz bölge dahil). */
export function qrSvg(metin, { sinif = 'qr' } = {}) {
  const m = qrMatris(metin);
  const N = m.length, q = 4, T = N + 2 * q;
  let yol = '';
  for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) if (m[i][j]) yol += `M${j + q} ${i + q}h1v1h-1z`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${T} ${T}" class="${sinif}" shape-rendering="crispEdges"><rect width="${T}" height="${T}" fill="#fff"/><path d="${yol}" fill="#000"/></svg>`;
}
