/* Cut the palm crowns out of the hero photo (Hero.tsx LIVE, client 17 Dec) as transparent layers that sway a little.
   Reads the hero file and never writes it. Each layer keeps the photo's own pixels at full size; its alpha is
   "looks like a frond" (greener than the warm sky and stone, or dark), faded out towards the trunk and the box edges.
   node scripts/make-hero-palms.mjs [--debug dir]  ->  public/img/hero/palms-<id>.webp + printed CSS boxes */
import sharp from 'sharp';
import { mkdirSync } from 'node:fs';

const SRC = 'public/img/hon/great-mosque-riyadh.webp';
const OUT = 'public/img/hero';
/* Only the big group on the left: the palms in the arcade are too small on screen to see a sway, and their fronds
   cannot be told apart from the shaded arcade behind them.
   boxes in photo pixels (3840 x 2561); fade: how far (px) the alpha fades in from each side [top, right, bottom, left] */
const LAYERS = [
  { id: 'left', x: 0, y: 1060, w: 1260, h: 1120, fade: [0, 80, 260, 0] },
];
const dbg = process.argv.includes('--debug') ? process.argv[process.argv.indexOf('--debug') + 1] : null;
const ss = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

mkdirSync(OUT, { recursive: true });
const meta = await sharp(SRC).metadata();
for (const L of LAYERS) {
  const { data } = await sharp(SRC).extract({ left: L.x, top: L.y, width: L.w, height: L.h }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = Buffer.alloc(L.w * L.h * 4), dv = dbg ? Buffer.alloc(L.w * L.h * 3) : null;
  const [ft, fr, fb, fl] = L.fade;
  for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) {
    const i = y * L.w + x, r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const green = ss(-8, 6, g - r * .92);                              // sunlit and shaded fronds
    const olive = ss(22, 12, r - g) * ss(380, 300, r + g + b) * ss(0, 20, g - b); // dull fronds; not the warm sky or stone
    let a = Math.max(green, olive);
    a *= (ft ? ss(0, ft, y) : 1) * (fb ? ss(0, fb, L.h - 1 - y) : 1) * (fl ? ss(0, fl, x) : 1) * (fr ? ss(0, fr, L.w - 1 - x) : 1);
    px[i * 4] = r; px[i * 4 + 1] = g; px[i * 4 + 2] = b; px[i * 4 + 3] = Math.round(a * 255);
    if (dv) { dv[i * 3] = Math.round(r * .25 + a * 190); dv[i * 3 + 1] = Math.round(g * .25); dv[i * 3 + 2] = Math.round(b * .25); }
  }
  const info = await sharp(px, { raw: { width: L.w, height: L.h, channels: 4 } }).webp({ quality: 92, alphaQuality: 100, smartSubsample: true, effort: 6 }).toFile(`${OUT}/palms-${L.id}.webp`);
  if (dv) await sharp(dv, { raw: { width: L.w, height: L.h, channels: 3 } }).jpeg().toFile(`${dbg}/mask-${L.id}.jpg`);
  const f = (v, d) => +(v / d).toFixed(5);
  console.log(`${L.id}: ${Math.round(info.size / 1024)} KB  left ${f(L.x, meta.width)} top ${f(L.y, meta.height)} w ${f(L.w, meta.width)} h ${f(L.h, meta.height)}`);
}
