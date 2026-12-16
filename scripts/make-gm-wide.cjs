/* Builds public/img/hero/gm-wide.webp: the Grand Mosque sunset photo (img/hon/great-mosque-riyadh.webp), widened for
   wide screens by carrying the right-hand block's facade on, as the real building is (client's reference, 16 Dec):
   the third semi-arch bay, a stretch of plain wall, the taller door, then more bays.
   Every bay is the photo's own bay (one window over one semi-arch, 262 px), so windows and arches keep their exact size.
   Run: node scripts/make-gm-wide.cjs [out-dir] */
const sharp = require(process.cwd() + '/node_modules/sharp');
const OUT = process.argv[2] || 'public/img/hero';
(async () => {
  const src = 'public/img/hon/great-mosque-riyadh.webp', W = 3840, H = 2561;
  const { data: o } = await sharp(src).removeAlpha().raw().toBuffer({ resolveWithObject: true });
  const top = Math.round(.03 * H), h = Math.round(.89 * H), AR = 2.2, ER = Math.round(h * AR - W), NW = W + ER;
  const P = (x, y, c) => o[(y * W + x) * 3 + c]; // y in photo rows
  const ROOF = 1228, BASE = 2250, BAY0 = 3458, BAY = 262, OPEN = 217;
  // bay slice with the child by the pillar and the cart taken out
  const bay = (k, y, c) => {
    let x = BAY0 + k;
    if (x >= 3666 && x <= 3708 && y >= 2138 && y <= 2252) return P(x, y - 120, c);
    if (x >= 3512 && x <= 3598 && y >= 2150 && y <= 2258) return P(Math.min(x + BAY, W - 1), y, c);
    return P(x, y, c);
  };
  const SKY = [], FLOOR = [];
  for (let y = 0; y < H; y++) { const a = [0, 0, 0], f = [0, 0, 0];
    for (let x = W - 480; x < W; x++) for (let c = 0; c < 3; c++) a[c] += P(x, y, c);
    for (let x = 3460; x < W; x++) for (let c = 0; c < 3; c++) f[c] += P(x, y, c);
    SKY.push(a.map(v => v / 480)); FLOOR.push(f.map(v => v / 380)); }
  const EDGE = y => [0, 1, 2].map(c => { let s = 0; for (let x = W - 6; x < W; x++) s += P(x, y, c); return s / 6; });
  const sky = (d, y, c) => { const w = Math.min(1, d / 240), e = w * w * (3 - 2 * w); return EDGE(y)[c] * (1 - e) + SKY[y][c] * e; };
  // the facade, column by column (d = distance past the photo's right edge)
  const wall = (d, y, c) => {
    if (d < 142) return bay(120 + d, y, c);              // the rest of the second bay
    if (d < 404) return bay(d - 142, y, c);              // the third semi-arch bay
    if (d < 534) return P(3290 + (d - 404), y, c);       // plain wall (the block's own, left of the arches)
    if (d < 796) { const k = d - 534;                    // the door: taller than the arches, under its own window
      if (k < OPEN && y >= 1800) return bay(k, Math.round(1910 + (y - 1800) * (BASE - 1910) / (BASE - 1800)), c) * .82;
      return bay(k, y, c); }
    return bay((d - 796) % BAY, y, c);                   // more bays
  };
  // even light along the new facade: each source column's brightness (wall rows, smoothed) is evened out, easing in
  // from the photo's own edge, so the bays don't show as stripes where the sun's glow differs
  const colMean = x => [0, 1, 2].map(c => { let t = 0, n = 0; for (let y = ROOF + 40; y < 1860; y += 2) { t += P(x, y, c); n++; } return t / n; });
  const CM = []; for (let x = 0; x < W; x++) CM.push(x >= 3200 ? colMean(x) : null);
  const SM = x => { const a = [0, 0, 0]; let n = 0; for (let k = -30; k <= 30; k++) { const v = CM[Math.min(W - 1, Math.max(3200, x + k))]; for (let c = 0; c < 3; c++) a[c] += v[c]; n++; } return a.map(v => v / n); };
  const SMC = []; for (let x = 3200; x < W; x++) SMC[x] = SM(x);
  const edgeM = SMC[W - 1], flat = [0, 1, 2].map(c => { let t = 0; for (let x = BAY0; x < BAY0 + BAY; x++) t += SMC[x][c]; return t / BAY; });
  const srcX = d => d < 142 ? BAY0 + 120 + d : d < 404 ? BAY0 + d - 142 : d < 534 ? 3290 + d - 404 : d < 796 ? BAY0 + d - 534 : BAY0 + (d - 796) % BAY;
  const GAIN = []; for (let d = 0; d < ER; d++) { const w = Math.min(1, d / 300), e = w * w * (3 - 2 * w), sx = srcX(d);
    GAIN.push([0, 1, 2].map(c => (edgeM[c] * (1 - e) + flat[c] * e) / SMC[sx][c])); }
  const out = Buffer.alloc(NW * h * 3);
  for (let yy = 0; yy < h; yy++) { const y = yy + top;
    for (let x = 0; x < NW; x++) { const i = (yy * NW + x) * 3;
      for (let c = 0; c < 3; c++) { let v;
        if (x < W) v = P(x, y, c);
        else { const d = x - W;
          if (y < ROOF - 30) v = sky(d, y, c);
          else if (y < ROOF + 6) { const a = (y - (ROOF - 30)) / 36; v = sky(d, y, c) * (1 - a) + wall(d, y, c) * GAIN[d][c] * a; }
          else if (y < BASE) v = wall(d, y, c) * GAIN[d][c];
          else { const a = Math.min(1, d / 120); v = P(Math.max(W - 1 - d, 0), y, c) * (1 - a) + FLOOR[y][c] * a; }
          if (d < 3) v = (v + P(W - 1, y, c)) / 2; }
        out[i + c] = Math.max(0, Math.min(255, Math.round(v))); } } }
  const png = await sharp(out, { raw: { width: NW, height: h, channels: 3 } }).png().toBuffer();
  await sharp(png).webp({ quality: 92 }).toFile(OUT + '/gm-wide.webp');
  console.log(NW, h);
})();
