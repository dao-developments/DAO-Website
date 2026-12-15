/* Client's honours timeline (DAO-Badran_Honours_Timeline.docx, 15 Dec 2026): the pictures it puts beside each honour,
   plus the new home Interior Design and Landscape Design photos. Photos are saved as WebP quality 90 at up to 3840 px wide (never enlarged),
   the same recipe as the interiors. The two small award graphics (WA100, ENR) keep their own size and are shown
   contained, never stretched. The honour photos also get sized copies (see W below). Run: node scripts/make-honours-images.mjs <word media folder> <interior jpg> <landscape png> (pass "" to skip one) */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const [MEDIA, INTERIOR, LANDSCAPE] = process.argv.slice(2);
fs.mkdirSync('public/img/hon', { recursive: true });
const MAP = [
  ['image1.jpeg', 'hon/qasr-al-hokm'],
  ['image2.tiff', 'hon/great-mosque-riyadh'],
  ['image3.jpeg', 'hon/al-kout-waterfront'],
  ['image7.jpeg', 'hon/riyadh-municipality-award'],
  ['image8.jpeg', 'hon/darin-palace'],
  ['image9.jpeg', 'hon/wa100-2026'],
  ['image10.png', 'hon/enr-top-225'],
];
const out = async (src, rel) => {
  const f = path.join('public/img', rel + '.webp');
  await sharp(src).rotate().resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toFile(f);
  const m = await sharp(f).metadata();
  console.log(rel, m.width + 'x' + m.height, (fs.statSync(f).size / 1e6).toFixed(2) + ' MB');
};
/* the honour photos fill half the screen, so they are also cut at these widths (q90 each, straight from the
   original): the page asks for the one that covers the half at the screen's pixel density, never a smaller one */
const W = [828, 1440, 2048, 2880];
if (MEDIA) for (const [n, rel] of MAP) {
  await out(path.join(MEDIA, n), rel);
  if (/wa100|enr/.test(rel)) continue;
  for (const w of W) await sharp(path.join(MEDIA, n)).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toFile(path.join('public/img', rel + '-' + w + '.webp'));
}
/* 2020 Arabian Property Awards: the Word file gives three tall award banners; they sit side by side as one picture */
if (MEDIA) {
  const H = 2400, G = 120, ims = await Promise.all(['image4.jpeg', 'image5.jpeg', 'image6.jpeg'].map(n => sharp(path.join(MEDIA, n)).resize({ height: H }).toBuffer({ resolveWithObject: true })));
  const w = ims.reduce((a, i) => a + i.info.width, 0) + G * 2;
  let x = 0; const comp = ims.map(i => { const c = { input: i.data, left: x, top: 0 }; x += i.info.width + G; return c; });
  await sharp({ create: { width: w, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(comp).webp({ quality: 90 }).toFile('public/img/hon/arabian-property-awards.webp');
  console.log('hon/arabian-property-awards', w + 'x' + H);
}
if (INTERIOR) await out(INTERIOR, 'in/interior-dining-hall');
/* the home Landscape Design photo (client, 15 Dec: the red pool image, C_07.png, 2500 px wide, so kept at 2500) */
if (LANDSCAPE) await out(LANDSCAPE, 'in/royal-art-museum-landscape');
