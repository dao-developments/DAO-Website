/* The Grand Mosque drawing behind Dr. Badran on the home page (client, 17 Dec 2026: "the drawing to be more complete,
   in the style of the Contact page"). The whole mosque as seen from Al Safat square, after the client's photo
   public/img/hon/great-mosque-riyadh.webp: the long wall with its rows of triangular vents, the gate and the
   colonnade under it, the square minaret on its tapered base, the chamfered prayer-hall corner, palms and the paving.
   Drawn with the shared pen (scripts/lib/pen.mjs) of the Kattan Plaza sketch (public/img/sk/kattan.svg) at a third of
   its size, then scaled up, so the tremor and overshoot read as they do there.
   Run: node scripts/make-gm-sketch.mjs  ->  public/img/sk/gm-rasem.svg */
import { writeFileSync } from 'node:fs';
import { seedPen, rnd, line, poly, rect, bez, guide, hatch, hatchAny, thin } from './lib/pen.mjs';

seedPen(1984);
const K = 3, W = 420, H = 262, GY = 236;
let s = '';
const SM = { double: false, over: false };
const R4 = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];

/* construction lines: the horizon, the wall's top, a plumb line through the minaret */
s += guide(-10, GY, W + 8, GY) + guide(-6, 150, 250, 150) + guide(304, 12, 304, 60) + guide(150, 120, 290, 118);

/* ---- the long wall (left of the minaret) ---- */
const WX0 = 40, WX1 = 330, WT = 152, ARC = 206; /* wall ends, top, top of the colonnade */
s += line(WX0, WT, WX1, WT) + line(WX0, WT, WX0, GY) + line(WX0 - 2, WT + 3, WX1, WT + 3, SM);
/* the low wing on the far left, stepping down */
s += line(4, 146, WX0, 146) + line(4, 146, 4, GY) + line(WX0, 146, WX0, WT, SM);
s += hatch(R4(4, 147, 36, 5), 80, 2.4);
/* masonry courses: broken lines with the odd joint, as the stone lines in the Kattan drawing */
for (let y = WT + 9; y < ARC - 4; y += 6 + rnd() * 2) {
  let x = WX0 + 3 + rnd() * 10;
  while (x < WX1 - 14) {
    const w = 18 + rnd() * 34;
    if (rnd() < .62) { s += line(x, y + (rnd() - .5) * .6, Math.min(WX1 - 4, x + w), y + (rnd() - .5) * .6, SM); if (rnd() < .5) s += line(x + w * .5, y - 2.4, x + w * .5 + .3, y + .4, SM); }
    x += w + 4 + rnd() * 10;
  }
}
for (let y = 152; y < GY - 10; y += 7 + rnd() * 2) s += line(7 + rnd() * 4, y, 22 + rnd() * 12, y, SM);
/* the row of triangular vents along the top, and the small square windows below them */
for (let x = WX0 + 12; x < WX1 - 8; x += 17.5) {
  if (x > 150 && x < 226) continue;
  const tr = [[x - 2.6, 172], [x + 2.6, 172], [x, 168]];
  s += poly(tr, true, SM) + hatch(tr, 90, 1.1);
}
for (let x = WX0 + 24; x < WX1 - 8; x += 35) {
  if (x > 150 && x < 226) continue;
  s += rect(x - 2, 184, 4, 4, SM) + hatch(R4(x - 2, 184, 4, 4), 45, 1.2);
}

/* ---- the gate: a stone band over a deep passage, four tall slots and a row of square windows above it ---- */
const GX0 = 158, GX1 = 222;
s += rect(GX0, 188, GX1 - GX0, 18) + line(GX0 - 4, 188, GX1 + 4, 188, SM);
[176, 182, 188, 194].forEach(x => { s += rect(x, 170, 3, 8, SM) + hatch(R4(x, 170, 3, 8), 90, 1.1); });
[172, 182, 192, 202].forEach(x => { s += rect(x, 193, 4, 4, SM) + hatch(R4(x, 193, 4, 4), 45, 1.2); });
s += line(GX0, 206, GX0, GY) + line(GX1, 206, GX1, GY);
/* the passage: arcades running away to a small bright opening */
s += poly([[GX0 + 4, 206], [GX1 - 4, 206], [204, 214], [176, 214]], false, SM);
s += rect(183, 214, 14, 16, SM);
[[GX0 + 4, 206, 176, 214], [GX1 - 4, 206, 204, 214]].forEach(([a, b, c, d]) => { s += line(a, b, a, GY, SM) + line(c, d, c, 231, SM); });
for (let k = 0; k < 4; k++) { const t = k / 4, xl = GX0 + 6 + t * 16, xr = GX1 - 6 - t * 16, yt = 207 + t * 7, yb = GY - 1 - t * 5; s += line(xl, yt, xl, yb, SM) + line(xr, yt, xr, yb, SM); }
s += hatchAny([[GX0 + 4, 206], [176, 214], [176, 231], [GX0 + 4, GY]], 75, 2.2) + hatchAny([[GX1 - 4, 206], [204, 214], [204, 231], [GX1 - 4, GY]], 105, 2.2);

/* ---- the colonnade along the foot of the wall: square piers, shade behind ---- */
s += line(WX0, ARC, GX0, ARC) + line(GX1, ARC, WX1, ARC) + line(WX0, ARC + 3, GX0, ARC + 3, SM) + line(GX1, ARC + 3, WX1, ARC + 3, SM);
const piers = [46, 68, 90, 112, 134, 238, 258, 278, 298, 318];
piers.forEach(x => { s += line(x, ARC + 3, x, GY) + line(x + 5, ARC + 3, x + 5, GY, SM); });
piers.forEach((x, i) => { const nx = piers[i + 1]; if (!nx || nx - x > 30) return; s += hatch(R4(x + 6, ARC + 4, nx - x - 7, 14), 100, 2.6); });

/* ---- the minaret: a square shaft on a tapered base, its crown cut with small slots ---- */
const MX0 = 293, MX1 = 316, MT = 34, MB = 128;
s += line(MX0, MT, MX0, MB) + line(MX1, MT, MX1, MB) + line(MX0 - 1, MT, MX1 + 1, MT);
s += rect(MX0 - 1, MT - 5, 4, 5, SM) + rect(MX1 - 3, MT - 5, 4, 5, SM) + line(MX0 + 3, MT - 2, MX1 - 3, MT - 2, SM);
s += hatch([[MX1 - 6, MT], [MX1, MT], [MX1, MB], [MX1 - 6, MB]], 80, 1.9); /* the shaded side */
s += poly([[MX0, MB], [MX0 - 6, WT], [MX1 + 7, WT], [MX1, MB]], false);
s += hatch([[MX1 - 4, MB], [MX1, MB], [MX1 + 7, WT], [MX1 + 1, WT]], 75, 1.9);
[[300, 52], [306, 66], [300, 84], [306, 102]].forEach(([x, y]) => { const tr = [[x - 1.8, y + 3], [x + 1.8, y + 3], [x, y]]; s += poly(tr, true, SM); });
s += rect(302, 40, 4, 5, SM);
for (let y = MT + 10; y < MB; y += 9 + rnd() * 3) s += line(MX0 + 1.5, y, MX0 + 6 + rnd() * 6, y, SM);

/* ---- the prayer hall's corner to the right: a chamfer up to a higher roof, vents and two tall openings ---- */
const RX = 330, RT = 132;
s += line(RX, WT, RX + 22, RT) + line(RX + 22, RT, W, RT) + line(RX, WT, RX, GY) + line(RX + 22, RT, RX + 22, GY, SM);
s += hatchAny([[RX, WT], [RX + 22, RT], [RX + 22, GY], [RX, GY]], 70, 2.8);
s += line(RX + 24, RT + 3, W, RT + 3, SM);
[[372, 148], [392, 148], [412, 148]].forEach(([x, y]) => { const tr = [[x - 2.6, y + 3.6], [x + 2.6, y + 3.6], [x, y]]; s += poly(tr, true, SM) + hatch(tr, 90, 1.1); });
s += rect(386, 160, 5, 6, SM) + hatch(R4(386, 160, 5, 6), 45, 1.3);
for (let y = RT + 16; y < 200; y += 6.5 + rnd() * 2) { let x = RX + 26 + rnd() * 6; while (x < W - 10) { const w = 14 + rnd() * 22; if (rnd() < .6) s += line(x, y, Math.min(W - 2, x + w), y, SM); x += w + 5 + rnd() * 8; } }
[[372, 204, 22], [400, 204, 20]].forEach(([x, y, w]) => { s += rect(x, y, w, GY - y) + rect(x + 2, y + 4, w - 4, 8, SM); s += hatch(R4(x + 2, y + 13, w - 4, GY - y - 14), 80, 2.2); });
/* the domed lamps on the roof edge */
[[356, RT], [378, RT]].forEach(([x, y]) => { s += bez([x - 2, y], [x - 2, y - 3.5], [x + 2, y - 3.5], [x + 2, y], SM); });

/* ---- palms: trunks ringed with hatching, fronds swept out and down ---- */
function palm(x, gy, h, r, lean = 0) {
  const top = [x + lean, gy - h];
  let o = bez([x - 1.6, gy], [x - 1.2 + lean * .3, gy - h * .4], [x - 1.2 + lean * .7, gy - h * .75], [top[0] - 1, top[1]]);
  o += bez([x + 1.6, gy], [x + 1.4 + lean * .3, gy - h * .4], [x + 1.2 + lean * .7, gy - h * .75], [top[0] + 1, top[1]], SM);
  for (let k = 1; k < 9; k++) { const t = k / 9, cx = x + lean * t * t, cy = gy - h * t; o += thin('h', cx - 1.5, cy, cx + 1.6, cy - .8); }
  for (let k = 0; k < 11; k++) {
    const a = (-176 + k * (172 / 10) + (rnd() - .5) * 10) * Math.PI / 180, L = r * (.75 + rnd() * .35);
    const ex = top[0] + Math.cos(a) * L, ey = top[1] + Math.sin(a) * L * .38 + Math.abs(Math.cos(a)) ** 1.5 * L * .95;
    const mx = top[0] + Math.cos(a) * L * .5, my = top[1] + Math.sin(a) * L * .5 - L * .18;
    o += bez(top, [mx, my], [mx + (ex - mx) * .5, my + (ey - my) * .1], [ex, ey], { double: k % 2 === 0 });
    for (let j = 2; j < 7; j++) { const t = j / 7, px = top[0] + (ex - top[0]) * t, py = my + (ey - my) * t * t - (1 - t) * 2; o += thin('h', px, py, px + (rnd() - .5) * 2, py + 2.4 + rnd() * 1.4); }
  }
  return o;
}
s += palm(20, GY + 4, 92, 30, 4) + palm(52, GY + 6, 72, 24, -3) + palm(86, GY + 2, 62, 20, 2);
s += palm(266, GY, 40, 14, 1) + palm(310, GY, 42, 15, -1);

/* ---- the square: the ground, the paving joints running to the gate, a few figures ---- */
s += line(-8, GY, W + 6, GY);
s += line(-6, GY + 6, W, GY + 6, SM) + line(-4, GY + 15, W - 10, GY + 15, SM);
/* the paving joints run toward the gate */
[-140, -40, 60, 150, 230, 320, 420, 520].forEach(xb => { const vx = 190, vy = GY - 40, t = (GY + 1 - vy) / (H - 2 - vy); s += line(vx + (xb - vx) * t, GY + 1, xb, H - 2, SM); });
[[110, 230], [126, 232], [176, 233], [192, 233], [236, 230], [252, 233], [344, 232]].forEach(([x, y]) => {
  s += line(x, y - 5.4, x, y, SM) + line(x + 1, y - 5.4, x + 1, y, SM) + bez([x - .2, y - 5.6], [x - .2, y - 7.4], [x + 1.4, y - 7.4], [x + 1.4, y - 5.6], SM);
});

/* scale the drawing up (the pen's tremor stays at the hand's size) */
const up = str => str.replace(/d="([^"]+)"/g, (_, d) => 'd="' + d.replace(/-?\d+(\.\d+)?/g, n => String(Math.round(+n * K * 10) / 10)) + '"');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-14 * K} ${-6 * K} ${(W + 24) * K} ${(H + 8) * K}" fill="none" stroke="#2B2520" stroke-linecap="round" stroke-linejoin="round">${up(s)}</svg>`;
writeFileSync('public/img/sk/gm-rasem.svg', svg);
console.log('public/img/sk/gm-rasem.svg', Math.round(svg.length / 1024) + ' KB', (svg.match(/<path/g) || []).length + ' lines');
