/* The Careers header sketch (client, 16 Dec 2026: "a section image next to Job Listings"): an architect's drafting
   desk in DAO's studio, in the orange pen of the Contact page's Kattan Plaza sketch (public/img/sk/kattan.svg). On the
   board, a sheet with a mosque elevation; a parallel rule, set square and pencil; an anglepoise lamp; beside it a
   massing model with a minaret on a plinth, a stool and a bin of rolled drawings, before a lattice window.
   Drawn at a third of its size with the shared pen (scripts/lib/pen.mjs), then scaled up, so the hand's tremor and
   overshoot read as they do in the Kattan drawing.
   Run: node scripts/make-careers-sketch.mjs  ->  public/img/sk/careers-studio.svg */
import { writeFileSync } from 'node:fs';
import { seedPen, line, poly, rect, arc, circ, bez, thin, guide, hatch, hatchAny, lerp, stroke } from './lib/pen.mjs';

seedPen(1979);
const K = 3, W = 356, H = 188, GY = 160;
let s = '';

/* ground and a few construction lines */
s += guide(-8, GY, W + 8, GY) + guide(-4, GY + 4, W * .55, GY + 4);
s += guide(170, 6, 170, 30) + guide(96, 74, 254, 56);
s += line(-6, GY, W + 6, GY);

/* the lattice window behind: a pointed arch (two arcs), a mashrabiya screen in it */
const wx0 = 16, wx1 = 72, wy1 = 128, wc = (wx0 + wx1) / 2, spring = 52, rr = (wx1 - wx0) * .82;
const arcL = Array.from({ length: 10 }, (_, i) => { const a0 = 180, a1 = 180 + Math.acos((rr - (wc - wx0)) / rr) * 180 / Math.PI, a = (a0 + (a1 - a0) * i / 9) * Math.PI / 180; return [wx0 + rr + rr * Math.cos(a), spring + rr * Math.sin(a)]; });
const arcR = arcL.map(([x, y]) => [2 * wc - x, y]).reverse();
const winPts = (inset) => [[wx0 + inset, wy1], ...arcL.map(([x, y]) => [x + inset * (x < wc ? 1 : -1), y + inset * 1.3]), ...arcR.slice(1).map(([x, y]) => [x - inset, y + inset * 1.3]), [wx1 - inset, wy1]];
s += poly(winPts(0), false) + poly(winPts(4), false, { double: false });
s += line(wx0 - 5, wy1, wx1 + 5, wy1) + line(wx0 - 5, wy1 + 3, wx1 + 5, wy1 + 3, { double: false });
s += hatchAny(winPts(5), 45, 5.6) + hatchAny(winPts(5), 135, 5.6);
s += line(wx0 + 4, 92, wx1 - 4, 92, { double: false });

/* a bin of rolled drawings */
s += arc(34, 134, 12, 3.2, 0, 360, { double: false }) + line(22, 134, 24, GY - 1) + line(46, 134, 44, GY - 1) + arc(34, GY - 1, 10, 2.6, 0, 180, { double: false });
s += hatch([[24, 140], [30, 141], [30, GY - 2], [25, GY - 2]], 80, 2.2);
[[28, 104, -6], [34, 98, 2], [40, 108, 8], [31, 112, 14]].forEach(([x, y, d]) => {
  s += line(x, 134, x + d * .35, y) + line(x + 3.4, 134, x + 3.4 + d * .35, y + .5, { double: false }) + arc(x + 1.7 + d * .35, y, 2, .9, 0, 360, { double: false });
});

/* a stool */
s += arc(78, 122, 13, 3.4, 0, 360) + line(66, 123, 63, GY) + line(90, 123, 93, GY) + line(74, 125, 73, GY - 2, { double: false }) + line(65, 146, 92, 146, { double: false });

/* the drafting table: a tilted board on two A-frames */
const A = [104, 74], B = [244, 58], Cc = [252, 88], D = [112, 106];
s += poly([A, B, Cc, D]) + line(D[0], D[1] + 3, Cc[0], Cc[1] + 3) + line(D[0], D[1], D[0], D[1] + 3, { double: false }) + line(Cc[0], Cc[1], Cc[0], Cc[1] + 3, { double: false });
s += hatch([[D[0], D[1] + 3], [Cc[0], Cc[1] + 3], [Cc[0] - 2, Cc[1] + 8], [D[0] + 4, D[1] + 9]], 15, 2.2);
[[122, 108], [236, 93]].forEach(([x, y]) => { s += line(x, y, x - 12, GY) + line(x, y, x + 13, GY) + line(x - 1, y + 3, x + 1, GY - 6, { double: false }); });
s += line(112, 140, 246, 138) + line(108, 151, 250, 149, { double: false });
s += hatch([[110, 140], [246, 138], [246, 140], [110, 142]], 0, 1.2);

/* the sheet on the board, with a mosque elevation drawn on it */
const S0 = [122, 74], S1 = [212, 64], S2 = [219, 88], S3 = [129, 99];
s += poly([S0, S1, S2, S3], true, { double: false });
const at = (u, v) => lerp(lerp(S0, S1, u), lerp(S3, S2, u), v);
const L = (u0, v0, u1, v1) => { const a = at(u0, v0), b = at(u1, v1); return line(a[0], a[1], b[0], b[1], { double: false }); };
const Q = (pts) => stroke(pts.map(([u, v]) => at(u, v)), { double: false, over: false });
s += L(.04, .88, .96, .88) + L(.1, .88, .1, .5) + L(.1, .5, .72, .5) + L(.72, .5, .72, .88) + L(.08, .5, .74, .5);
for (let i = 0; i < 5; i++) { const u0 = .15 + i * .11, w = .07; s += L(u0, .88, u0, .7) + L(u0 + w, .88, u0 + w, .7) + Q(Array.from({ length: 9 }, (_, k) => { const a = Math.PI * k / 8; return [u0 + w / 2 - Math.cos(a) * w / 2, .7 - Math.sin(a) * .1 * (1 - Math.abs(Math.cos(a)) * .3)]; })); }
s += L(.79, .88, .79, .14) + L(.87, .88, .87, .14) + L(.77, .14, .89, .14) + L(.79, .14, .79, .06) + L(.83, .14, .83, .06) + L(.87, .14, .87, .06) + L(.79, .34, .87, .34) + L(.79, .56, .87, .56);
s += L(.08, .18, .44, .18) + L(.08, .27, .32, .27);
/* parallel rule, set square and pencil */
s += line(106, 100, 248, 83) + line(107, 104, 249, 87) + circ(104, 101, 1.4, { double: false }) + circ(251, 84, 1.4, { double: false });
s += poly([[180, 94], [214, 90], [206, 72]]) + poly([[188, 91], [206, 89], [202, 80]], true, { double: false });
s += line(150, 92, 170, 82) + line(151, 94, 171, 84, { double: false }) + line(170, 82, 174, 82, { over: false, double: false }) + line(171, 84, 174, 82, { over: false, double: false });

/* an anglepoise lamp clamped to the board, its light falling on the sheet */
s += rect(238, 52, 8, 6) + line(242, 52, 266, 26) + line(244, 53, 268, 27, { double: false }) + circ(267, 25, 2);
s += line(266, 24, 226, 12) + line(267, 27, 227, 15, { double: false }) + circ(226, 13, 1.6, { double: false });
const sh = [[214, 8], [230, 4], [236, 24], [214, 30]];
s += poly([[219, 9], [229, 6], [236, 24], [212, 30]]) + arc(224, 27, 12.5, 3.2, -10, 180) + hatch([[219, 9], [229, 6], [233, 17], [221, 21]], 110, 2);
[[214, 32, 150, 78], [222, 32, 180, 72], [232, 30, 205, 66]].forEach(([a, b, c, d]) => { s += thin('c', a, b, c, d); });

/* the plinth and the massing model: courtyard blocks and a minaret */
const px0 = 274, px1 = 330, py = 112;
s += rect(px0, py, px1 - px0, GY - py) + poly([[px0, py], [px0 + 8, py - 6], [px1 + 8, py - 6], [px1, py]]) + line(px1 + 8, py - 6, px1 + 8, GY - 6) + line(px1, GY, px1 + 8, GY - 6);
s += hatch([[px1, py], [px1 + 8, py - 6], [px1 + 8, GY - 6], [px1, GY]], 70, 2.4);
s += rect(px0 + 4, py + 8, px1 - px0 - 8, 10, { double: false });
const mb = [[280, 109], [318, 109], [318, 94], [280, 94]];
s += poly(mb) + poly([[280, 94], [286, 90], [324, 90], [318, 94]]) + line(324, 90, 324, 105) + line(318, 109, 324, 105);
s += hatch([[318, 94], [324, 90], [324, 105], [318, 109]], 75, 1.8);
s += rect(286, 98, 6, 7, { double: false }) + rect(296, 98, 6, 7, { double: false }) + rect(306, 98, 6, 7, { double: false });
s += poly([[290, 90], [294, 87], [312, 87], [308, 90]], true, { double: false }) + hatch([[290, 90], [294, 87], [312, 87], [308, 90]], 0, 1.2);
s += rect(312, 52, 8, 38) + poly([[320, 52], [323, 50], [323, 88], [320, 90]], true, { double: false }) + hatch([[320, 52], [323, 50], [323, 88], [320, 90]], 80, 1.6);
s += line(311, 52, 324, 52, { double: false }) + [312, 315, 318].map(x => rect(x, 48, 2, 4, { double: false })).join('') + line(312, 64, 320, 64, { double: false }) + line(312, 76, 320, 76, { double: false });
s += rect(314.5, 56, 3, 5, { double: false });
s += bez([300, 118], [304, 128], [298, 134], [302, 142], { double: false });

/* scale the drawing up (the pen's tremor stays at the hand's size) */
const up = str => str.replace(/d="([^"]+)"/g, (_, d) => 'd="' + d.replace(/-?\d+(\.\d+)?/g, n => String(Math.round(+n * K * 10) / 10)) + '"');
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-12 * K} ${-4 * K} ${(W + 24) * K} ${(H + 4) * K}" fill="none" stroke="#2B2520" stroke-linecap="round" stroke-linejoin="round">${up(s)}</svg>`;
writeFileSync('public/img/sk/careers-studio.svg', svg);
console.log('public/img/sk/careers-studio.svg', Math.round(svg.length / 1024) + ' KB', (svg.match(/<path/g) || []).length + ' lines');
