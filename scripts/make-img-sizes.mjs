/* Pixel sizes of every project photo (content/work.json), so a project page can lay two photos of different
   shapes side by side at one height without cropping either (src/lib/projectHtml.ts, .pj-pair).
   Reads the files only; nothing is resized or re-encoded. Run after adding photos: node scripts/make-img-sizes.mjs */
import sharp from 'sharp';
import fs from 'fs';

const work = JSON.parse(fs.readFileSync('content/work.json', 'utf8'));
const out = {};
for (const p of work.p) for (const i of p.img || []) {
  if (out[i] || !fs.existsSync('public/' + i)) continue;
  const m = await sharp('public/' + i).metadata();
  out[i] = [m.width, m.height];
}
fs.writeFileSync('content/img-sizes.json', JSON.stringify(out));
console.log(Object.keys(out).length, 'photos');
