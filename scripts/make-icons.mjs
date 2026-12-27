// Erzeugt die PWA-Icons (selbst gezeichnet, CC0) ohne externe Abhängigkeiten.
// Aufruf: node scripts/make-icons.mjs
import { writeFileSync } from 'node:fs';
import { deflateSync } from 'node:zlib';

const WALL = [124, 45, 18];
const GROUND = [236, 220, 184];
const IVORY = [251, 241, 218];
const STONE = [74, 44, 29];
// Kathedrale (6 Felder) auf einem 6×6-Raster, mittig
const CATH = [[2, 0], [1, 1], [2, 1], [3, 1], [2, 2], [2, 3]].map(([x, y]) => [x + 0.5, y + 1]);
const DARK = [[0, 4], [1, 4], [4, 4], [4, 3]];

function color(u, v) {
  // u, v in [0,1); maskable: Inhalt im inneren 80 %
  const m = 0.1;
  if (u < m || v < m || u > 1 - m || v > 1 - m) return WALL;
  const gx = ((u - m) / (1 - 2 * m)) * 5;
  const gy = ((v - m) / (1 - 2 * m)) * 5;
  const inCell = (cells) => cells.some(([cx, cy]) => gx >= cx + 0.06 && gx < cx + 0.94 && gy >= cy - 0.44 && gy < cy + 0.5 - 0.06 + 0.0);
  if (inCell(CATH)) return IVORY;
  if (inCell(DARK.map(([x, y]) => [x, y + 0.5]))) return STONE;
  return GROUND;
}

function crc32(buf) {
  let c, crc = 0xffffffff;
  for (let n = 0; n < buf.length; n++) {
    c = (crc ^ buf[n]) & 0xff;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    crc = (crc >>> 8) ^ c;
  }
  return (crc ^ 0xffffffff) >>> 0;
}
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size) {
  const raw = Buffer.alloc((size * 3 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 3 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const c = color(x / size, y / size);
      raw.set(c, y * (size * 3 + 1) + 1 + x * 3);
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}
for (const s of [192, 512]) writeFileSync(`public/icon-${s}.png`, png(s));
console.log('Icons geschrieben');
