// Chhota ZIP banane wala (no compression), kisi library ki zaroorat nahi.
function makeZip(files) {
  const enc = new TextEncoder();
  const table = Array.from({ length: 256 }, (_, n) => {
    for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  const crc = (d) => (d.reduce((c, b) => table[(c ^ b) & 255] ^ (c >>> 8), 0xffffffff) ^ 0xffffffff) >>> 0;
  const rec = (fields) => {
    const out = [];
    for (const [v, n] of fields) for (let i = 0; i < n; i++) out.push((v >>> (8 * i)) & 255);
    return new Uint8Array(out);
  };
  const parts = [], central = [];
  let offset = 0;
  for (const [name, text] of Object.entries(files)) {
    const n = enc.encode(name), d = enc.encode(text), c = crc(d);
    const common = [[20, 2], [0x0800, 2], [0, 2], [0, 2], [0x21, 2], [c, 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
    const local = rec([[0x04034b50, 4], ...common]);
    parts.push(local, n, d);
    central.push(rec([[0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [offset, 4]]), n);
    offset += local.length + n.length + d.length;
  }
  const size = central.reduce((s, p) => s + p.length, 0);
  const count = central.length / 2;
  const end = rec([[0x06054b50, 4], [0, 2], [0, 2], [count, 2], [count, 2], [size, 4], [offset, 4], [0, 2]]);
  return new Blob([...parts, ...central, end], { type: "application/zip" });
}
