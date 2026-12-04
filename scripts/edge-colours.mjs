// Measures each photo's edge colours (left strip and top strip) into src/content/images.generated.json
// as `edge` and `edgeTop`, so page bands can be coloured to flow into their photo.
//   node scripts/edge-colours.mjs            (also run by npm run images)
import sharp from 'sharp';
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = join(root, 'src', 'content', 'images.generated.json');
const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
const hex = (c) => '#' + c.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('');
async function avg(file, region) {
  const { data } = await sharp(file).extract(region).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const s = [0, 0, 0];
  for (let i = 0; i < data.length; i += 3) { s[0] += data[i]; s[1] += data[i + 1]; s[2] += data[i + 2]; }
  return hex(s.map((v) => v / (data.length / 3)));
}
for (const [id, m] of Object.entries(manifest)) {
  const file = join(root, 'public', 'images', `${id}-${m.widths[0]}.webp`);
  const { width, height } = await sharp(file).metadata();
  m.edge = await avg(file, { left: 0, top: 0, width: Math.max(1, Math.round(width * 0.12)), height });
  m.edgeTop = await avg(file, { left: 0, top: 0, width, height: Math.max(1, Math.round(height * 0.12)) });
}
writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
console.log(`edge colours for ${Object.keys(manifest).length} images`);
