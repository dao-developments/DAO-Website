/* Sector cover photos for Our Work (client, 15 Dec 2026). Full quality: WebP q90, never upscaled.
   - hospitality: Al-Balad Boutique Hotels (client file 17.jpg, two renders side by side): the LEFT render only,
     cut 380 px from the top to drop the "Boutique Hotels / Riyadh" caption box (it ends at y 355), and stopping
     a few px short of the seam (x 2750).
   - urban planning: Central Riyadh aerial night render (client file, 2048 px wide), kept at its own size.
   Run: node scripts/make-sector-covers.mjs <17.jpg> <central-riyadh.png> */
import sharp from 'sharp';
import fs from 'fs';

const [hotel, riyadh] = process.argv.slice(2);
fs.mkdirSync('public/img/sec', { recursive: true });
await sharp(hotel).extract({ left: 0, top: 380, width: 2740, height: 3072 - 380 })
  .webp({ quality: 90, smartSubsample: true }).toFile('public/img/sec/hospitality-al-balad.webp');
await sharp(riyadh).webp({ quality: 90, smartSubsample: true }).toFile('public/img/sec/urban-central-riyadh.webp');
for (const f of ['hospitality-al-balad', 'urban-central-riyadh']) {
  const m = await sharp(`public/img/sec/${f}.webp`).metadata();
  console.log(f, m.width + 'x' + m.height, (fs.statSync(`public/img/sec/${f}.webp`).size / 1e6).toFixed(2) + ' MB');
}
