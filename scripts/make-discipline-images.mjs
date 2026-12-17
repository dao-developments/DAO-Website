/* Home "Our Expertise" (Disciplines) photos chosen 16 Dec 2026 (Urban replaced 17 Dec) from the client's high-resolution renders.
   One pass from the original file, WebP quality 90 at 3840 px wide (the full-screen recipe used for the hero and the
   interiors), so the photo is never compressed twice. Run: node scripts/make-discipline-images.mjs */
import sharp from 'sharp';
import path from 'path';

const SRC = process.argv[2] || 'C:/Users/m.arnaout/Desktop/WorkFiles/DAO website/Project Images/Enhanced';
const JOBS = [
  ['King Abdulaziz Historical Center/1_KAHC.jpg', 'public/img/dx/urban-kahc.webp'], // Urban Design & Master Planning (client, 17 Dec: aerial)
  ['Sudias Villa/enhanced_02 Night.png', 'public/img/dx/arch-sudais-villa.webp'], // Architectural Design (until 17 Dec; now Amman City Hall)
  // Construction Supervision (client, 17 Dec: change it): King Abdul Aziz Mosque, a DAO-supervised project, from the client's KAHC shoot
  ['../King Abdulaziz Historic Center/9_KAHCC.jpg', 'public/img/dx/supervision-kaa-mosque.webp'],
];
const ONLY = process.env.ONLY; // e.g. ONLY=supervision to make one photo without re-making the others

for (const [src, out] of JOBS.filter(j => !ONLY || j[1].includes(ONLY))) {
  const info = await sharp(path.join(SRC, src), { limitInputPixels: false }).rotate()
    .resize({ width: 3840, withoutEnlargement: true })
    .webp({ quality: 90, smartSubsample: true }).toFile(out);
  console.log(out, info.width + 'x' + info.height, Math.round(info.size / 1024) + ' KB');
}
