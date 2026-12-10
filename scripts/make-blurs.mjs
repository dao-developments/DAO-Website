// Pre-blurred copies of photos the prototype blurs live with CSS filters (expensive every frame).
// The rebuild fades these copies in with opacity instead, which looks the same and costs nothing.
// Usage: node scripts/make-blurs.mjs   (writes public/img/fx/<name>-b<px>.webp)
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { join, basename, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const OUT = join(ROOT, 'public', 'img', 'fx');
const W = 1280; // shown at about 1440 px wide, so the blur radius is scaled by 1280 / 1440

/* [source, CSS blur radii in screen px the prototype uses] */
const JOBS = [
  ['public/img/al-rajhi-mosque-7-hq.webp', [6, 10]], // hero interior: hand-over blur (6 px) and statement veil (10 px)
];

await mkdir(OUT, { recursive: true });
for (const [src, radii] of JOBS) {
  const name = basename(src, extname(src));
  for (const r of radii) {
    const out = join(OUT, `${name}-b${r}.webp`);
    await sharp(join(ROOT, src)).resize({ width: W }).blur(r * W / 1440).webp({ quality: 70 }).toFile(out);
    console.log('wrote', out);
  }
}
