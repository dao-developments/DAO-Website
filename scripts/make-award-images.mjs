/* The client's award pictures (folder "Project Images/Awards", 16 Dec 2026, matched to DAO-Badran_Honours_Timeline 6.docx).
   Same recipe as make-honours-images.mjs: WebP quality 90, at most 3840 px wide, never enlarged, plus sized copies at
   828/1440/2048/2880 cut straight from the original (a copy is never made from another copy). The three Arabian Property
   Awards banners come from the Word file's media (image4-6) and are also saved one by one, for their project pages.
   Writes content/hon-sizes.json ({ "img/hon/x.webp": [w, h] }) so every <img> carries its size.
   Run: node scripts/make-award-images.mjs "<Awards folder>" "<word/media folder>" */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const [DIR, MEDIA] = process.argv.slice(2);
fs.mkdirSync('public/img/hon', { recursive: true });
const MAP = [
  ['Qasr Al-Hokm Design.jpg', 'qasr-al-hokm'],
  ['Aga Khan Award for Architecture.jpg', 'great-mosque-riyadh'],
  ['2007 International Awards for Liveable Communities — Gold Award.jpg', 'king-abdulaziz-historical-centre'],
  ['Islamic Architecture Award.jpg', 'al-kout-waterfront'],
  ['Tamayouz Lifetime Achievement Award.jpg', 'tamayouz-award'],
  ['ENR Global Best Projects.jpg', 'khorfakkan-amphitheatre'],
  ['Riyadh Municipality Award.jpg', 'riyadh-municipality-award'],
  ['2024 ENR International Design Rankings.jpg', 'enr-rankings-2024'],
  ['IAA Career Prize.jpg', 'iaa-career-prize'],
  ['Landscape Project of the Year.jpg', 'landscape-award-2026'],
  ['World Architecture 100.jpg', 'wa100-2026'],
  ['Rasem Badran Black & White.jpg', 'rasem-badran-bw'],
  ['Sami Al Sabbagh Black & White.jpg', 'sami-al-sabbagh-bw'],
];
const W = [828, 1440, 2048, 2880];
const SZ = fs.existsSync('content/hon-sizes.json') ? JSON.parse(fs.readFileSync('content/hon-sizes.json', 'utf8')) : {};
const make = async (src, name) => {
  const f = `public/img/hon/${name}.webp`;
  await sharp(src).rotate().resize({ width: 3840, withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toFile(f);
  const m = await sharp(f).metadata();
  SZ[`img/hon/${name}.webp`] = [m.width, m.height];
  for (const w of W) await sharp(src).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 90, smartSubsample: true }).toFile(`public/img/hon/${name}-${w}.webp`);
  console.log(name, m.width + 'x' + m.height, (fs.statSync(f).size / 1e6).toFixed(2) + ' MB');
};
if (DIR) for (const [file, name] of MAP) await make(path.join(DIR, file), name);
/* 2020 Arabian Property Awards: retail (The Move), office architecture (Royal Commission HQ), office interior (Ministry of Culture) */
if (MEDIA) for (const [n, name] of [['image4.jpeg', 'apa-the-move'], ['image5.jpeg', 'apa-rcrc-hq'], ['image6.jpeg', 'apa-moc-private-office']]) await make(path.join(MEDIA, n), name);
SZ['img/hon/arabian-property-awards.webp'] ??= await sharp('public/img/hon/arabian-property-awards.webp').metadata().then(m => [m.width, m.height]);
SZ['img/hon/al-fozan-award.webp'] ??= await sharp('public/img/hon/al-fozan-award.webp').metadata().then(m => [m.width, m.height]);
fs.writeFileSync('content/hon-sizes.json', JSON.stringify(SZ, null, 1) + '\n');
