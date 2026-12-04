// Re-colours a photo's plain backdrop to an exact brand colour, so the photo melts into a band of that colour.
// Only pixels whose hue is close to the backdrop's move; the food and the spoons keep their own colours.
//   node scripts/tint-backdrop.mjs <id> <#target> <new-id>
//   e.g. node scripts/tint-backdrop.mjs ns-seeds-spoons '#77979c' ns-seeds-spoons-teal
// Writes public/images/<new-id>-<w>.webp at the source's widths and adds <new-id> to images.generated.json.
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const [id, targetHex, newId] = process.argv.slice(2);
if (!id || !/^#[0-9a-f]{6}$/i.test(targetHex ?? '') || !newId) {
  console.error('usage: node scripts/tint-backdrop.mjs <id> <#rrggbb> <new-id>');
  process.exit(1);
}
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'src', 'content', 'images.generated.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const src = manifest[id];
if (!src) throw new Error(`no image ${id}`);
const largest = join(root, 'public', 'images', `${id}-${src.widths[src.widths.length - 1]}.webp`);
const { data, info } = await sharp(largest).removeAlpha().raw().toBuffer({ resolveWithObject: true });

// The backdrop: the median colour of the outer frame (photos like this are mostly backdrop at the edges).
const frame = [[], [], []];
const band = Math.round(info.width * 0.06);
for (let y = 0; y < info.height; y += 2) for (let x = 0; x < info.width; x += 2) {
  if (x > band && x < info.width - band && y > band && y < info.height - band) continue;
  const i = (y * info.width + x) * 3;
  for (let c = 0; c < 3; c++) frame[c].push(data[i + c]);
}
const median = (a) => a.sort((p, q) => p - q)[a.length >> 1];
const bg = frame.map(median);
const target = [1, 3, 5].map((o) => parseInt(targetHex.slice(o, o + 2), 16));
const scale = target.map((t, c) => t / bg[c]);
const chroma = (r, g, b) => { const s = r + g + b || 1; return [r / s, g / s, b / s]; };
const bgC = chroma(...bg);

const out = Buffer.alloc(data.length);
for (let i = 0; i < data.length; i += 3) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  const c = chroma(r, g, b);
  const d = Math.hypot(c[0] - bgC[0], c[1] - bgC[1], c[2] - bgC[2]);
  // Full shift for backdrop-coloured pixels (lit or in shadow), easing to none for anything else.
  const t = Math.min(1, Math.max(0, (0.06 - d) / 0.035));
  const w = t * t * (3 - 2 * t);
  for (let k = 0; k < 3; k++) out[i + k] = Math.max(0, Math.min(255, Math.round(data[i + k] * (1 + (scale[k] - 1) * w))));
}
const img = sharp(out, { raw: info });
for (const w of src.widths) {
  await img.clone().resize({ width: w }).webp({ quality: 84, smartSubsample: true, effort: 5 }).toFile(join(root, 'public', 'images', `${newId}-${w}.webp`));
}
const lqip = await img.clone().resize({ width: 24 }).blur(1).webp({ quality: 40 }).toBuffer();
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
manifest[newId] = { w: src.w, h: src.h, widths: src.widths, lqip: `data:image/webp;base64,${lqip.toString('base64')}` };
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`${newId}: backdrop ${hex(bg)} → ${targetHex} (run node scripts/edge-colours.mjs next)`);
