/* Client's Interiors folder (15 Dec 2026): sharper re-renders of photos already on the site.
   Saved as WebP quality 90 at 3840 px wide (same recipe as the hero), under new names in public/img/in/
   so the prototype (which reads public/img) keeps its own files. Then content/work.json, home.json and
   focus.json are pointed at the new files. Run: node scripts/make-interior-images.mjs <folder> */
import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

const SRC = process.argv[2] || 'C:/Users/m.arnaout/Desktop/WorkFiles/DAO website/Project Images/Interiors';
const OUT = 'public/img/in';
// client file -> old site file it replaces (null = added to that project's gallery after `after`)
export const MAP = [
  ['1', 'img/w/wadi-safar-experience-center-3.webp'],
  ['13', 'img/w/wadi-safar-experience-center-2.webp'],
  ['14', 'img/w/ardara-1.webp'],
  ['17', 'img/w/al-balad-boutique-hotels-2.webp'],
  ['18', 'img/w/al-balad-boutique-hotels-1.webp'],
  ['3', 'img/w/beirut-arab-university-book-gallery-1.webp'],
  ['20', 'img/w/beirut-arab-university-book-gallery-2.webp'],
  ['21', 'img/w/alef-school-1.webp'],
  ['22', 'img/w/alef-school-2.webp'],
  ['2', 'img/w/alfaw-mosque-1.webp'],
  ['4', 'img/w/education-first-language-school-1.webp'],
  ['6', 'img/w/kfu-medical-colleges-3.webp'],
  ['6.1', null, 'img/w/kfu-medical-colleges-3.webp', 'kfu-medical-colleges-dusk'],
  ['7', 'img/w/king-abdul-aziz-mosque-3.webp'],
  ['8', 'img/w/king-abdul-aziz-mosque-4.webp'],
  ['11', 'img/w/masharif-hills-mosques-3.webp'],
  ['19', 'img/w/al-bashir-hospital-2.webp'],
  ['9', 'img/dx/interior.webp', null, 'royal-art-museum-interior'],
];

fs.mkdirSync(OUT, { recursive: true });
const work = JSON.parse(fs.readFileSync('content/work.json', 'utf8'));
const home = fs.readFileSync('content/home.json', 'utf8');
const focus = JSON.parse(fs.readFileSync('content/focus.json', 'utf8'));
let homeOut = home;

for (const [n, old, after, name] of MAP) {
  const base = name || path.basename(old, '.webp');
  const rel = `img/in/${base}.webp`;
  await sharp(path.join(SRC, n + '.jpg')).rotate().resize({ width: 3840, withoutEnlargement: true })
    .webp({ quality: 90, smartSubsample: true }).toFile(path.join('public', rel));
  const key = old || after;
  if (focus[key] && !focus[rel]) focus[rel] = focus[key];
  if (old && old.startsWith('img/dx/')) { homeOut = homeOut.split('/' + old).join('/' + rel); continue; }
  for (const p of work.p) {
    if (!p.img) continue;
    if (old) p.img = p.img.map(i => (i === old ? rel : i));
    else { const k = p.img.indexOf(`img/in/${path.basename(after)}`); if (k >= 0 && !p.img.includes(rel)) p.img.splice(k + 1, 0, rel); }
  }
  console.log(n, '->', rel, (fs.statSync(path.join('public', rel)).size / 1e6).toFixed(2) + ' MB');
}
fs.writeFileSync('content/work.json', JSON.stringify(work));
fs.writeFileSync('content/home.json', homeOut);
fs.writeFileSync('content/focus.json', JSON.stringify(focus));
