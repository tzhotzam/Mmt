// En basit ZIP yazıcı: sıkıştırmasız (STORE), UTF-8 dosya adları.
// Delik makinesi için parça başına DXF gibi çok dosyalı çıktılar tek
// indirmede verilir. Bu dosya tarayıcıya bağlı değildir.

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

export function crc32(b) {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

/**
 * @param {Array<{ad:string, veri:string|Uint8Array}>} dosyalar
 * @returns {Uint8Array} .zip içeriği
 */
export function zipYap(dosyalar, tarih = new Date()) {
  const enc = new TextEncoder();
  const dosTarih = ((tarih.getFullYear() - 1980) << 9) | ((tarih.getMonth() + 1) << 5) | tarih.getDate();
  const dosSaat = (tarih.getHours() << 11) | (tarih.getMinutes() << 5) | Math.floor(tarih.getSeconds() / 2);
  const yerel = [], merkez = [];
  let ofs = 0;
  for (const d of dosyalar) {
    const ad = enc.encode(d.ad);
    const veri = typeof d.veri === 'string' ? enc.encode(d.veri) : d.veri;
    const crc = crc32(veri);
    const bas = new DataView(new ArrayBuffer(30));
    bas.setUint32(0, 0x04034b50, true);
    bas.setUint16(4, 20, true);
    bas.setUint16(6, 0x0800, true);          // UTF-8 ad
    bas.setUint16(8, 0, true);               // STORE
    bas.setUint16(10, dosSaat, true);
    bas.setUint16(12, dosTarih, true);
    bas.setUint32(14, crc, true);
    bas.setUint32(18, veri.length, true);
    bas.setUint32(22, veri.length, true);
    bas.setUint16(26, ad.length, true);
    yerel.push(new Uint8Array(bas.buffer), ad, veri);
    const m = new DataView(new ArrayBuffer(46));
    m.setUint32(0, 0x02014b50, true);
    m.setUint16(4, 20, true);
    m.setUint16(6, 20, true);
    m.setUint16(8, 0x0800, true);
    m.setUint16(10, 0, true);
    m.setUint16(12, dosSaat, true);
    m.setUint16(14, dosTarih, true);
    m.setUint32(16, crc, true);
    m.setUint32(20, veri.length, true);
    m.setUint32(24, veri.length, true);
    m.setUint16(28, ad.length, true);
    m.setUint32(42, ofs, true);
    merkez.push(new Uint8Array(m.buffer), ad);
    ofs += 30 + ad.length + veri.length;
  }
  const merkezBoy = merkez.reduce((a, b) => a + b.length, 0);
  const son = new DataView(new ArrayBuffer(22));
  son.setUint32(0, 0x06054b50, true);
  son.setUint16(8, dosyalar.length, true);
  son.setUint16(10, dosyalar.length, true);
  son.setUint32(12, merkezBoy, true);
  son.setUint32(16, ofs, true);
  const parcalar = [...yerel, ...merkez, new Uint8Array(son.buffer)];
  const sonuc = new Uint8Array(parcalar.reduce((a, b) => a + b.length, 0));
  let k = 0;
  for (const p of parcalar) { sonuc.set(p, k); k += p.length; }
  return sonuc;
}
