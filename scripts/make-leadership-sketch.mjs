/* The Leadership header sketch (client, 20 Dec 2026: "the drawing you have is wrong and not of a project. Please use a
   real building drawing"). The gate in the Justice Palace wall, Qasr Al Hokm District, Riyadh, drawn from the client's
   photograph (Project Images/Justice Palace/03.jpg) in the same pen as the Contact and Careers sketches: the coursed
   stone wall with its row of triangular openings, the four slots and four squares over the gate, the piers, the
   lanterns on their posts, palms, the square's paving running to the gate, two visitors walking through.
   Coordinates are measured on a 1400 px wide copy of the photo and mapped to the pen's page (a third of the final size).
   Run: node scripts/make-leadership-sketch.mjs  ->  public/img/sk/lp-hero.svg */
import { writeFileSync } from 'node:fs';
import { seedPen, rnd, line, poly, rect, bez, thin, guide, hatch, hatchAny } from './lib/pen.mjs';

seedPen(1984);
const K = 3, S = .254, Y0 = 60;
const X = x => x * S, Y = y => (y - Y0) * S;
const W = X(1400), H = Y(800);
const L = (x1, y1, x2, y2, o) => line(X(x1), Y(y1), X(x2), Y(y2), o);
const Rc = (x, y, w, h, o) => rect(X(x), Y(y), w * S, h * S, o);
const Pl = (pts, closed = true, o) => poly(pts.map(([x, y]) => [X(x), Y(y)]), closed, o);
const Hh = (pts, ang, gap) => hatch(pts.map(([x, y]) => [X(x), Y(y)]), ang, gap);
const Ha = (pts, ang, gap) => hatchAny(pts.map(([x, y]) => [X(x), Y(y)]), ang, gap);
const Th = (x1, y1, x2, y2) => thin('c', X(x1), Y(y1), X(x2), Y(y2));
const Gd = (x1, y1, x2, y2) => guide(X(x1), Y(y1), X(x2), Y(y2));
const Bz = (a, b, c, d, o) => bez(...[a, b, c, d].map(([x, y]) => [X(x), Y(y)]), o);
let s = '';

/* the wall: its top edge, its ends, and the line where it meets the colonnade */
const WT = 83, WB = 398, GND = 632;
s += Gd(-20, WT, 1420, WT) + L(-10, WT, 1410, WT) + L(0, WT + 4, 1400, WT + 4, { double: false });
s += L(0, WT, 0, WB) + L(1400, WT, 1400, WB);
s += L(0, WB, 1400, WB) + L(0, WB + 17, 1400, WB + 17, { double: false });
/* the stone courses: broken joints, as a hand puts them in, thinning away from the gate */
for (let y = WT + 19.6, r = 0; y < WB - 6; y += 19.6, r++) {
  for (let x = (r % 2) * 40; x < 1400; x += 80) {
    if (x > 515 && x < 880 && y > 286) continue; // the gate panel is smooth
    const near = Math.abs(x - 700) < 420, keep = near ? .62 : .38;
    if (rnd() > keep) continue;
    const w = 44 + rnd() * 60;
    s += Th(x, y, Math.min(x + w, 1400), y + (rnd() - .5) * 1.2);
    if (rnd() < .5) s += Th(x + w * .5, y, x + w * .5, y + 19.6);
  }
}

/* the row of small triangular openings near the top, each with its shadow */
[240, 410, 545, 637, 678, 718, 760, 850, 985, 1150].forEach(x => {
  const t = [[x - 9, 191], [x + 9, 191], [x, 180]];
  s += Pl(t, true, { double: false }) + Hh(t, 90, 1.1);
});
/* the four tall slots over the gate */
[630, 672, 715, 757].forEach(x => { const r = [[x, 215], [x + 14, 215], [x + 14, 262], [x, 262]]; s += Pl(r) + Hh([[x + 1, 216], [x + 7, 216], [x + 7, 261], [x + 1, 261]], 90, 1.2); });
/* the square windows on either side */
[232, 400, 972, 1140].forEach(x => { s += Rc(x, 276, 24, 22) + Hh([[x + 2, 278], [x + 22, 278], [x + 22, 285], [x + 2, 285]], 0, 1.3); });

/* the gate: a smooth panel set into the wall, four small squares in it, the beam and the opening below */
s += L(518, 288, 878, 288) + L(518, 288, 518, WB) + L(878, 288, 878, WB);
s += L(610, 288, 610, WB, { double: false }) + L(786, 288, 786, WB, { double: false });
[627, 668, 708, 748].forEach(x => { s += Rc(x, 300, 22, 22, { double: false }) + Hh([[x + 2, 302], [x + 20, 302], [x + 20, 320], [x + 2, 320]], 45, 1.4); });
s += Hh([[352, WB + 1], [1050, WB + 1], [1050, WB + 16], [352, WB + 16]], 0, 1.5);

/* the piers that carry the wall, each a stone square with a darker side */
const piers = [[140, 26], [315, 30], [492, 46], [858, 46], [1055, 30], [1235, 26]];
piers.forEach(([x, w]) => {
  s += L(x, WB + 17, x, GND) + L(x + w, WB + 17, x + w, GND);
  s += Hh([[x + w * .62, WB + 18], [x + w, WB + 18], [x + w, GND - 1], [x + w * .62, GND - 1]], 80, 1.6);
  for (let y = WB + 40; y < GND; y += 26) s += Th(x, y, x + w, y);
});

/* through the gate: the far wall, its door and its stepped top, a palm in the middle */
s += L(537, 598, 858, 598) + L(538, 468, 770, 468, { double: false }) + L(770, 468, 770, 598, { double: false });
s += Pl([[640, 468], [640, 440], [660, 440], [660, 432], [700, 432], [700, 440], [720, 440], [720, 468]], false, { double: false });
s += Rc(548, 532, 90, 66, { double: false }) + Hh([[575, 545], [605, 545], [605, 597], [575, 597]], 90, 1.4);
s += Ha([[538, 416], [858, 416], [858, 466], [538, 466]], 0, 3.2);

/* the paving: joints running to the gate, crossings closer together as they go */
const VX = 700, VY = 600;
for (let k = -8; k <= 8; k += 2) {
  const bx = VX + k * 160;
  if (!k) continue;
  s += Th(VX + (bx - VX) * .06, VY + (800 - VY) * .06, bx, 800);
}
[618, 660, 740].forEach((y, i) => { const sp = 300 + i * 260; s += Th(VX - sp, y, VX + sp, y); });
s += L(-10, GND, 1410, GND) + Gd(0, GND + 2, 1400, GND + 2);

/* two visitors walking through the gate */
[[652, 0], [684, 2]].forEach(([x, d]) => {
  const p = [[x - 6, 640 + d], [x - 8, 612], [x - 4, 590], [x, 582], [x + 4, 590], [x + 8, 612], [x + 6, 640 + d]];
  s += Pl(p, false, { double: false }) + Ha([...p, [x - 6, 640 + d]], 75, 1.1);
});

/* palms behind the posts: a trunk and a crown of drooping fronds */
const palm = (x, top, base, r) => {
  let o = Bz([x, base], [x - 4, base - (base - top) * .4], [x + 4, base - (base - top) * .7], [x, top]);
  o += Bz([x + 5, base], [x + 1, base - (base - top) * .4], [x + 9, base - (base - top) * .7], [x + 5, top], { double: false });
  for (let i = 0; i < 9; i++) {
    const a = (-165 + i * 18.75 + (rnd() - .5) * 8) * Math.PI / 180, ca = Math.cos(a), up = Math.abs(Math.sin(a));
    const ex = x + 2 + ca * r, ey = top + r * (.15 + .45 * (1 - up));
    o += Bz([x + 2, top], [x + 2 + ca * r * .35, top - r * (.15 + .3 * up)], [x + 2 + ca * r * .8, top - r * .12 * up], [ex, ey], { double: false });
  }
  return o;
};
s += palm(190, 330, GND, 100) + palm(1215, 335, GND, 100);
s += palm(715, 470, 592, 40);

/* the lantern posts: a plinth with a zigzag band, the shaft, an arm and the lanterns */
const post = (x, top, base, w) => {
  const k = w / 20;
  let o = L(x - w / 2, base, x - w / 2, top) + L(x + w / 2, base, x + w / 2, top);
  o += Rc(x - w * .75, base - 120 * k, w * 1.5, 120 * k, { double: false });
  for (let i = 0; i < 4; i++) {
    const y0 = base - 110 * k + i * 26 * k;
    o += Pl([[x - w * .7, y0 + 26 * k], [x - w * .35, y0], [x, y0 + 26 * k], [x + w * .35, y0], [x + w * .7, y0 + 26 * k]], false, { double: false });
  }
  o += L(x - w * .9, base, x + w * .9, base, { double: false });
  const lan = (cx, cy, sz) => Pl([[cx - sz * .5, cy - sz * .35], [cx - sz * .3, cy - sz * .6], [cx + sz * .3, cy - sz * .6], [cx + sz * .5, cy - sz * .35], [cx + sz * .5, cy + sz * .35], [cx + sz * .2, cy + sz * .55], [cx - sz * .2, cy + sz * .55], [cx - sz * .5, cy + sz * .35]], true, { double: false })
    + Th(cx - sz * .5, cy - sz * .1, cx + sz * .5, cy - sz * .1) + Th(cx, cy - sz * .6, cx, cy + sz * .55);
  o += lan(x, top - 20 * k, 46 * k) + L(x - w / 2, top - 52 * k, x + w * 1.8, top - 70 * k, { double: false }) + lan(x + w * 1.9, top - 18 * k, 40 * k);
  return o;
};
s += post(75, 160, 775, 22) + post(1330, 160, 775, 22);
s += post(275, 330, 710, 16) + post(1122, 330, 710, 16);
s += post(380, 390, 675, 12) + post(1017, 390, 675, 12);

/* a few construction lines */
s += Gd(700, 60, 700, 140) + Gd(-20, 288, 520, 288) + Gd(880, 288, 1420, 288);

/* scale the drawing up (the pen's tremor stays at the hand's size) */
const up = str => str.replace(/d="([^"]+)"/g, (_, d) => 'd="' + d.replace(/-?\d+(\.\d+)?/g, n => String(Math.round(+n * K * 10) / 10)) + '"');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-8 * K} ${-4 * K} ${(W + 16) * K} ${(H + 6) * K}" fill="none" stroke="#2B2520" stroke-linecap="round" stroke-linejoin="round">${up(s)}</svg>`;
writeFileSync('public/img/sk/lp-hero.svg', svg);
console.log('public/img/sk/lp-hero.svg', Math.round(svg.length / 1024) + ' KB', (svg.match(/<path/g) || []).length + ' lines', 'aspect', ((W + 16) / (H + 6)).toFixed(3));
