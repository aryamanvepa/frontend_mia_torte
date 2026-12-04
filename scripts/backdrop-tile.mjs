// Turns several plain patches of a photo's backdrop into one large seamless texture, so a page band can carry
// the photo's own surface instead of a flat colour, without an obvious repeat.
//   node scripts/backdrop-tile.mjs <image-file> <patch-size> <out.webp> <#mean> <cell-px> <sheet-px> x,y [x,y ...]
//   e.g. node scripts/backdrop-tile.mjs public/images/ns-seeds-spoons-teal-1920.webp 480 \
//          src/assets/textures/ns-teal-wall.webp '#77979c' 240 960  0,320 0,1560 760,1840 1440,520
// Each patch (patch-size px of the source, scaled to cell-px) has its lighting flattened (only the grain is kept),
// stray specks removed and its grain strength matched to the first patch. Many copies are then laid at jittered
// positions with soft round edges and blended so the grain keeps its strength; positions wrap around the sheet,
// so the sheet itself repeats with no seam, and no straight line or grid shows.
import sharp from 'sharp';

const [file, ss, out, meanHex, cellS, sheetS, ...coords] = process.argv.slice(2);
if (!file || !out || !/^#[0-9a-f]{6}$/i.test(meanHex ?? '') || coords.length < 1) {
  console.error('usage: node scripts/backdrop-tile.mjs <file> <patch-size> <out.webp> <#mean> <cell-px> <sheet-px> x,y [x,y ...]');
  process.exit(1);
}
const n = Number(ss), m = Number(cellS), S = Number(sheetS);
const target = [1, 3, 5].map((o) => parseInt(meanHex.slice(o, o + 2), 16));

async function grain([x, y]) {
  const buf = await sharp(file).extract({ left: x, top: y, width: n, height: n }).removeAlpha().resize(m).png().toBuffer();
  const { data } = await sharp(buf).raw().toBuffer({ resolveWithObject: true });
  const { data: low } = await sharp(buf).blur(m / 10).raw().toBuffer({ resolveWithObject: true });
  const g = new Float32Array(data.length);
  for (let i = 0; i < data.length; i++) g[i] = data[i] - low[i];
  // specks: far brighter or darker than the grain (plus a small margin) are refilled from a nearby spot
  const lum = (p) => (g[p * 3] + g[p * 3 + 1] + g[p * 3 + 2]) / 3;
  let s2 = 0;
  for (let p = 0; p < m * m; p++) s2 += lum(p) ** 2;
  const sd = Math.sqrt(s2 / (m * m));
  const bad = new Uint8Array(m * m);
  for (let p = 0; p < m * m; p++) if (Math.abs(lum(p)) > 3 * sd) {
    const px = p % m, py = (p / m) | 0;
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      const qx = px + dx, qy = py + dy;
      if (qx >= 0 && qy >= 0 && qx < m && qy < m) bad[qy * m + qx] = 1;
    }
  }
  for (let p = 0; p < m * m; p++) if (bad[p]) {
    const px = p % m, py = (p / m) | 0;
    let q = -1;
    for (const [ox, oy] of [[11, 7], [-13, 5], [6, -14], [-9, -11], [17, 15]]) {
      const c = ((py + oy + m) % m) * m + ((px + ox + m) % m);
      if (!bad[c]) { q = c; break; }
    }
    for (let c = 0; c < 3; c++) g[p * 3 + c] = q < 0 ? 0 : g[q * 3 + c];
  }
  let t2 = 0;
  for (let p = 0; p < m * m; p++) t2 += lum(p) ** 2;
  return { g, sd: Math.sqrt(t2 / (m * m)) };
}
const raw = [];
for (const c of coords) raw.push(await grain(c.split(',').map(Number)));
const patches = raw.map(({ g, sd }) => g.map((v) => (v * raw[0].sd) / sd));   // all as strong as the first

// Soft round mask (cos² falling to zero at the cell's edge)
const mask = new Float32Array(m * m);
for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
  const d = Math.hypot(x - m / 2 + 0.5, y - m / 2 + 0.5) / (m / 2);
  mask[y * m + x] = d >= 1 ? 0 : Math.cos((d * Math.PI) / 2) ** 2;
}
// Deterministic pseudo-random numbers, so the same command makes the same file
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

const acc = new Float32Array(S * S * 3), wsum = new Float32Array(S * S);
const step = m / 2;                                    // each spot is covered by about three patches
for (let gy = 0; gy < S; gy += step) for (let gx = 0; gx < S; gx += step) {
  const ox = Math.round(gx + (rnd() - 0.5) * step * 0.5), oy = Math.round(gy + (rnd() - 0.5) * step * 0.5);
  const g = patches[Math.floor(rnd() * patches.length)];
  for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) {
    const w = mask[y * m + x];
    if (!w) continue;
    const X = (((ox + x - m / 2) % S) + S) % S, Y = (((oy + y - m / 2) % S) + S) % S;
    const o = Y * S + X, i = (y * m + x) * 3;
    wsum[o] += w * w;
    for (let c = 0; c < 3; c++) acc[o * 3 + c] += g[i + c] * w;
  }
}
const res = Buffer.alloc(S * S * 3);
for (let o = 0; o < S * S; o++) {
  const k = wsum[o] > 0 ? 1 / Math.sqrt(wsum[o]) : 0;   // blended grain keeps the strength of a single patch
  for (let c = 0; c < 3; c++) res[o * 3 + c] = Math.max(0, Math.min(255, Math.round(target[c] + acc[o * 3 + c] * k)));
}
await sharp(res, { raw: { width: S, height: S, channels: 3 } }).webp({ quality: 80, effort: 6 }).toFile(out);
console.log(`${out}: ${S}×${S} sheet from ${patches.length} patches`);
