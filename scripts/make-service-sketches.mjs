/* Draws the sixteen service icons of the Our Services page as loose pen sketches, in the hand of the Contact page's
   Kattan Plaza drawing (public/img/sk/kattan.svg): doubled, slightly wavering pen lines that run past the corners,
   light hatching and a few faint guide lines. Same subjects as the earlier clip-art icons (public/img/ic).
   Run: node scripts/make-service-sketches.mjs
   Writes public/img/sk/ic/<key>.svg: shown as pictures in the row under the intro, and put inline in the service tiles
   (src/components/pages/expertise/ExpertiseMotion.tsx) so each line can be drawn in.
   Classes: s = main pen line, t = its second, lighter pass, h = hatching, c = guide line.
   <g data-k="..."> marks the part of a drawing that moves on hover (src/components/pages/expertise/loops.ts). */
import { writeFileSync, mkdirSync } from 'node:fs';

import { seedPen, D2R, P, pass, line, poly, rect, arcPts, arc, circ, bez, thin, guide, hatch, R, C, g, lerp } from './lib/pen.mjs';

/* ---------- the sixteen drawings (120 x 100) ---------- */
const ICONS = {
  architecture: () => {
    const A = [24, 30], B = [100, 18], Cc = [110, 70], Dd = [34, 84];
    return guide(6, 92, 114, 88)
      + poly([A, B, Cc, Dd])
      + line(13, 34, 23, 89) + arc(18.5, 32, 5.5, 2.6, 160, 370) + arc(28.5, 86.5, 5.5, 2.6, -20, 200)
      + hatch([[13, 34], A, Dd, [23, 89]], 62, 2.2)
      + poly([[50, 40], [63, 38], [65, 46], [75, 45], [76, 54], [67, 56], [68, 64], [55, 66], [53, 58], [44, 59], [43, 50], [51, 48]])
      + rect(80, 50, 9, 6) + line(80, 61, 96, 58) + line(82, 66, 92, 64) + line(46, 72, 70, 68)
      + hatch([[63, 38], [65, 46], [75, 45], [76, 54], [67, 56]], 135, 2.4)
      + g('sq', poly([[68, 25], [101, 12], [99, 31]]) + poly([[82, 24], [95, 19], [94, 26]], true, { double: false }))
      + line(64, 92, 100, 76) + line(66, 96, 102, 80) + line(64, 92, 58, 97, { over: false, double: false }) + line(66, 96, 58, 97, { over: false, double: false }) + hatch([[94, 79], [100, 76], [102, 80], [96, 83]], 20, 1.4);
  },
  planning: () => {
    let s = guide(47, 6, 47, 94) + guide(77, 6, 77, 94) + guide(14, 39, 106, 39) + guide(14, 69, 106, 69);
    s += rect(18, 10, 84, 82);
    s += rect(21, 13, 22, 22) + hatch(R(21, 13, 22, 22), 45, 2.6);
    s += rect(51, 13, 22, 22) + rect(55, 17, 6, 6, { double: false }) + rect(64, 17, 6, 10, { double: false }) + rect(55, 26, 6, 6, { double: false });
    s += rect(81, 13, 18, 22) + hatch(R(81, 13, 18, 10), 135, 2.4);
    s += rect(21, 43, 22, 22) + line(21, 54, 43, 54) + line(32, 43, 32, 65);
    s += circ(62, 54, 9) + circ(62, 54, 3.5) + hatch(C(62, 54, 8.6), 60, 3.2);
    s += rect(81, 43, 18, 22) + circ(90, 54, 5);
    s += rect(21, 73, 22, 16) + hatch(R(21, 73, 22, 16), 135, 2.6);
    s += rect(51, 73, 22, 16) + rect(81, 73, 18, 16) + hatch(R(81, 73, 18, 16), 45, 2.4);
    s += g('car', circ(47, 39, 2.4, { double: false }) + circ(47, 39, .8, { double: false }));
    return s;
  },
  landscape: () => {
    let s = guide(4, 90, 116, 90);
    s += bez([6, 92], [36, 82], [76, 98], [114, 86]);
    s += g('tr', circ(44, 34, 19) + arc(44, 34, 13, 12, 200, 330, { double: false }) + hatch(C(44, 34, 18).filter(p => p[0] + p[1] > 80), 45, 2.6));
    s += line(41, 52, 40, 89) + line(48, 52, 49, 88) + line(45, 62, 54, 54, { double: false }) + line(44, 70, 36, 63, { double: false });
    s += circ(20, 64, 9) + line(20, 73, 20, 90, { double: false }) + hatch(C(20, 64, 8.6).filter(p => p[0] > 18), 135, 2.6);
    s += g('cp', circ(82, 12, 3) + line(80, 15, 68, 82) + line(84, 15, 96, 80) + line(73, 54, 91, 52, { double: false }) + line(68, 82, 67, 87, { over: false, double: false }) + line(96, 80, 97, 85, { over: false, double: false }));
    [[0, -4], [4, 0], [0, 4], [-4, 0]].forEach(([x, y]) => { s += circ(106 + x, 62 + y, 2.6, { double: false }); });
    s += circ(106, 62, 1.2, { double: false }) + line(106, 67, 107, 86, { double: false });
    return s;
  },
  interior: () => {
    let s = guide(4, 94, 116, 94);
    s += poly([[8, 50], [38, 46], [50, 52], [20, 57]]) + line(10, 53, 10, 88) + line(48, 54, 48, 86) + line(20, 58, 20, 93);
    s += hatch([[8, 50], [38, 46], [50, 52], [20, 57]], 20, 2.4);
    s += arc(29, 47, 6, 1.8, 0, 360, { double: false }) + line(29, 46, 29, 34, { double: false });
    s += poly([[19, 34], [39, 34], [35, 20], [23, 20]]) + hatch([[19, 34], [39, 34], [35, 20], [23, 20]], 70, 2.6);
    s += g('gl', [-160, -130, -100, -80, -50, -20].map(a => { const c = Math.cos(a * D2R), n = Math.sin(a * D2R); return thin('t', 29 + c * 15, 28 + n * 15, 29 + c * 20, 28 + n * 20); }).join(''));
    s += poly([[74, 8], [100, 14], [98, 56], [72, 52]]) + hatch([[74, 8], [100, 14], [98, 56], [72, 52]], 72, 3);
    s += poly([[58, 56], [98, 56], [108, 66], [68, 68]]);
    s += line(60, 58, 60, 90) + line(68, 68, 68, 96) + line(108, 66, 106, 94) + line(98, 57, 98, 84);
    return s;
  },
  engineering: () => {
    let s = '';
    s += arc(60, 47, 15, 15, -12, 192);
    s += g('hat', arc(60, 38, 18, 17, 180, 360) + line(35, 38, 85, 38) + line(38, 41.5, 82, 41.5, { double: false }) + line(56, 22, 56, 37, { double: false }) + line(64, 22, 64, 37, { double: false }) + hatch(arcPts(60, 38, 17, 16, 180, 360, 16), 60, 2.6));
    s += line(53, 60, 53, 67, { double: false }) + line(67, 60, 67, 67, { double: false });
    s += bez([12, 96], [16, 76], [38, 68], [52, 66]) + bez([68, 66], [82, 68], [104, 76], [108, 96]);
    s += poly([[51, 66], [60, 80], [69, 66]], false);
    s += hatch([[16, 92], [22, 76], [48, 68], [58, 80], [58, 94]], 45, 3) + hatch([[64, 80], [72, 68], [98, 76], [104, 94], [64, 94]], 135, 3);
    s += guide(6, 96, 114, 96);
    return s;
  },
  pm: () => {
    const N = [[26, 26, 14], [86, 22, 6], [100, 44, 9], [92, 76, 5], [34, 80, 12]], c = [60, 52], rc = 7;
    let s = '';
    N.forEach(([x, y, r]) => { const L = Math.hypot(x - c[0], y - c[1]), ux = (x - c[0]) / L, uy = (y - c[1]) / L; s += line(c[0] + ux * rc, c[1] + uy * rc, x - ux * r, y - uy * r, { over: false }); });
    s += g('n', circ(60, 52, 7) + hatch(C(60, 52, 6.6), 45, 2.2));
    N.forEach(([x, y, r], i) => { s += g('n' + i, circ(x, y, r) + (r > 8 ? hatch(C(x, y, r - .4), i ? 135 : 45, 2.8) : circ(x, y, r * .35, { double: false }))); });
    return s;
  },
  construction: () => {
    let s = guide(2, 93, 118, 93);
    s += rect(10, 30, 26, 63); for (let y = 38; y < 92; y += 8) s += line(10, y, 36, y, { double: false });
    s += hatch(R(10, 30, 7, 63), 60, 2.6);
    s += line(60, 93, 60, 12) + line(66, 93, 66, 12);
    const z = []; for (let y = 92, k = 0; y >= 13; y -= 7, k++) z.push([k % 2 ? 66 : 60, y]); s += P('t', pass(z, { amp: .1, step: 4 }));
    s += poly([[60, 12], [63, 4], [66, 12]], false) + line(38, 12, 114, 12) + line(66, 18, 112, 14) + line(63, 4, 40, 12, { double: false }) + line(63, 4, 112, 12, { double: false });
    s += rect(41, 12, 11, 7) + hatch(R(41, 12, 11, 7), 45, 2);
    s += g('hk', rect(92, 13, 7, 3, { double: false }) + line(95.5, 16, 95.5, 50, { over: false, double: false }) + arc(95.5, 52, 2.4, 2.4, -90, 160, { double: false }) + rect(88, 56, 15, 10) + hatch(R(88, 56, 15, 10), 135, 2.4));
    s += rect(80, 72, 30, 21) + line(80, 82, 110, 82, { double: false }) + hatch(R(80, 72, 30, 10), 45, 2.8);
    return s;
  },
  bim: () => {
    let s = '';
    const slab = y => poly([[60, y], [98, y + 9], [60, y + 18], [22, y + 9]]) + poly([[22, y + 9], [22, y + 12], [60, y + 21], [98, y + 12], [98, y + 9]], false, { double: false }) + line(60, y + 18, 60, y + 21, { over: false, double: false });
    let cl = '';
    [8, 30, 52].forEach(y => { cl += line(22, y + 12, 22, y + 31, { double: false }) + line(60, y + 21, 60, y + 40, { double: false }) + line(98, y + 12, 98, y + 31, { double: false }); });
    s += g('cl', cl);
    [8, 30, 52, 74].forEach((y, i) => { s += g('l' + i, slab(y) + (i === 3 ? hatch([[60, y], [98, y + 9], [60, y + 18], [22, y + 9]], 25, 3) : hatch([[22, y + 9], [22, y + 12], [60, y + 21], [60, y + 18]], 80, 2.2))); });
    return s;
  },
  qs: () => {
    let s = guide(2, 92, 118, 84);
    s += poly([[8, 58], [66, 50], [90, 74], [30, 84]]);
    s += line(30, 87, 90, 77, { double: false }) + line(30, 90, 90, 80, { double: false }) + line(8, 58, 8, 64, { double: false });
    [[.25, .2, .62], [.4, .2, .5], [.55, .2, .7], [.7, .25, .55]].forEach(([t, a, b]) => { const L0 = lerp([8, 58], [30, 84], t), L1 = lerp([66, 50], [90, 74], t); s += line(...lerp(L0, L1, a), ...lerp(L0, L1, b), { double: false }); });
    s += poly([[64, 30], [104, 24], [112, 62], [72, 70]]);
    s += poly([[69, 34], [100, 30], [102, 38], [71, 42]]) + hatch([[69, 34], [100, 30], [102, 38], [71, 42]], 75, 2);
    let k = ''; for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const p = lerp(lerp([74, 48], [101, 44], c / 2), lerp([77, 64], [104, 59], c / 2), r / 2); k += circ(p[0], p[1], 1.8, { double: false }); }
    s += g('ky', k);
    s += g('pen', line(25, 60, 41, 20) + line(30, 62, 46, 22) + line(25, 60, 26, 68, { over: false, double: false }) + line(30, 62, 26, 68, { over: false, double: false }) + hatch([[37, 30], [42, 32], [46, 22], [41, 20]], 20, 1.6));
    return s;
  },
  technical: () => {
    let s = '';
    s += g('gr', circ(60, 50, 20) + circ(60, 50, 8) + circ(60, 50, 3, { double: false }) + Array.from({ length: 8 }, (_, i) => circ(60 + 14 * Math.cos(i * 45 * D2R), 50 + 14 * Math.sin(i * 45 * D2R), 1.8, { double: false })).join('') + hatch(C(60, 50, 7.6), 45, 2));
    const head = (a, dir) => { const x = 60 + 32 * Math.cos(a * D2R), y = 50 + 32 * Math.sin(a * D2R), t = (a + 90 * dir) * D2R, b1 = t + 2.6, b2 = t - 2.6; return line(x, y, x - 6 * Math.cos(b1), y - 6 * Math.sin(b1), { over: false, double: false }) + line(x, y, x - 6 * Math.cos(b2), y - 6 * Math.sin(b2), { over: false, double: false }); };
    s += g('ar', arc(60, 50, 32, 32, 200, 330) + arc(60, 50, 32, 32, 20, 150) + head(330, 1) + head(150, 1) + circ(60 + 32 * Math.cos(200 * D2R), 50 + 32 * Math.sin(200 * D2R), 2.2, { double: false }) + circ(60 + 32 * Math.cos(20 * D2R), 50 + 32 * Math.sin(20 * D2R), 2.2, { double: false }));
    return s;
  },
  review: () => {
    let s = '';
    s += rect(14, 10, 86, 82);
    s += line(46, 10, 46, 92) + line(14, 38, 100, 38) + line(14, 66, 46, 66) + line(76, 38, 76, 92);
    s += poly([[16, 12], [44, 12], [16, 36]]) + hatch([[16, 12], [44, 12], [16, 36]], 135, 2.4);
    s += circ(61, 24, 10) + circ(30, 79, 10) + hatch(C(30, 79, 9.6), 45, 2.6);
    s += rect(80, 42, 17, 13) + hatch(R(80, 42, 17, 13), 45, 2.2) + rect(50, 42, 22, 26) + line(50, 55, 72, 55, { double: false });
    s += circ(88, 76, 7) + rect(16, 42, 13, 20) + poly([[50, 90], [72, 90], [72, 74]]) + hatch([[50, 90], [72, 90], [72, 74]], 60, 2.2);
    s += g('ck', circ(100, 16, 10) + poly([[94, 16], [98.5, 21], [106, 11]], false));
    return s;
  },
  value: () => {
    let s = '';
    s += poly([[28, 32], [44, 16], [76, 16], [92, 32]], false) + line(28, 32, 92, 32);
    s += line(28, 32, 60, 92) + line(92, 32, 60, 92);
    s += line(44, 16, 52, 32, { double: false }) + line(60, 16, 52, 32, { double: false }) + line(60, 16, 68, 32, { double: false }) + line(76, 16, 68, 32, { double: false });
    s += line(52, 32, 60, 92, { double: false }) + line(68, 32, 60, 92, { double: false });
    s += hatch([[68, 32], [92, 32], [60, 92]], 115, 2.2) + hatch([[76, 16], [92, 32], [68, 32]], 60, 2);
    s += thin('h', 14, 46, 24, 30) + thin('h', 12, 54, 26, 32) + thin('h', 16, 58, 28, 40);
    s += g('sp', line(100, 4, 100, 22, { over: false }) + line(91, 13, 109, 13, { over: false }) + line(95, 8, 105, 18, { over: false, double: false }) + line(105, 8, 95, 18, { over: false, double: false }));
    return s;
  },
  sustainability: () => {
    let s = guide(30, 96, 90, 96);
    s += bez([60, 98], [60, 93], [59, 89], [60, 84]);
    let l = bez([58, 84], [30, 78], [12, 48], [16, 20]) + bez([16, 20], [42, 28], [58, 54], [58, 84]) + bez([58, 84], [42, 62], [28, 42], [18, 24], { double: false });
    [[.3, -1], [.5, -1], [.7, -1], [.4, 1], [.6, 1]].forEach(([t, sd]) => { const p = lerp([56, 80], [20, 26], t); l += thin('t', p[0], p[1], p[0] + sd * 7 - 4, p[1] + (sd > 0 ? -4 : 4) - 4); });
    l += hatch([[56, 80], [40, 58], [28, 40], [20, 26], [34, 36], [48, 52]], 30, 2.6);
    s += g('lf0', l);
    let r = bez([62, 84], [62, 50], [82, 20], [106, 10]) + bez([106, 10], [106, 42], [90, 72], [62, 84]) + bez([62, 84], [76, 60], [90, 34], [104, 13], { double: false });
    [[.3], [.5], [.7]].forEach(([t]) => { const p = lerp([64, 80], [102, 16], t); r += thin('t', p[0], p[1], p[0] - 6, p[1] - 9) + thin('t', p[0], p[1], p[0] + 9, p[1] + 2); });
    s += g('lf1', r);
    return s;
  },
  laser: () => {
    let s = '';
    s += line(22, 12, 98, 12) + line(22, 34, 98, 34) + arc(22, 23, 11, 11, 90, 270) + arc(98, 23, 11, 11, -90, 90);
    s += circ(60, 23, 7) + circ(60, 23, 3) + hatch(R(24, 15, 26, 16), 30, 3) + hatch(R(70, 15, 26, 16), 30, 3);
    [26, 40, 54].forEach((r, i) => { s += g('w' + i, arc(60, 23, r, r * .75, 28 + i * 4, 152 - i * 4) + arc(60, 23, r + 3.2, r * .75 + 3, 30 + i * 4, 150 - i * 4, { double: false })); });
    return s;
  },
  drone: () => {
    let s = '';
    const ends = [[24, 22], [96, 22], [24, 76], [96, 76]], roots = [[50, 45], [70, 45], [50, 57], [70, 57]];
    ends.forEach((e, i) => { s += line(roots[i][0], roots[i][1], e[0], e[1] + 2, { over: false }); });
    s += arc(60, 51, 15, 9, 0, 372) + arc(60, 47, 8, 6, 180, 360, { double: false }) + hatch(arcPts(60, 51, 14, 8.4, 0, 360, 20), 45, 2.4);
    s += line(52, 59, 47, 68, { double: false }) + line(68, 59, 73, 68, { double: false }) + line(40, 68, 54, 68) + line(66, 68, 80, 68);
    ends.forEach((e, i) => { s += circ(e[0], e[1] + 2, 1.8, { double: false }) + g('r' + i, arc(e[0], e[1], 15, 2.6, 0, 370, { double: false }) + line(e[0] - 15, e[1], e[0] + 15, e[1], { over: false, double: false })); });
    return s;
  },
  infrastructure: () => {
    let s = guide(14, 61, 106, 61);
    let gr = arc(60, 61, 32, 32, 6, 174) + arc(60, 61, 20, 20, 0, 180) + line(28, 61, 40, 61, { double: false }) + line(80, 61, 92, 61, { double: false });
    [20, 45, 70, 95, 120, 145, 165].forEach(a => { const p = q => [60 + q[0] * Math.cos(q[1] * D2R), 61 + q[0] * Math.sin(q[1] * D2R)]; gr += poly([p([32, a - 5]), p([39, a - 4]), p([39, a + 4]), p([32, a + 5])], false, { double: false }); });
    gr += hatch([...arcPts(60, 61, 31, 31, 10, 170, 12), ...arcPts(60, 61, 21, 21, 170, 10, 12)].filter((_, i, a) => i < 13 || i > a.length - 14), 45, 3);
    s += g('gr', gr);
    s += rect(22, 36, 26, 25) + hatch(R(22, 36, 26, 25), 45, 2.6);
    s += poly([[48, 61], [48, 18], [58, 7], [68, 18], [68, 61]], false) + line(52, 24, 64, 24, { double: false }) + line(52, 29, 64, 29, { double: false }) + line(52, 34, 62, 34, { double: false });
    s += rect(68, 28, 26, 33) + rect(73, 34, 15, 4, { double: false }) + rect(73, 42, 15, 4, { double: false }) + rect(73, 50, 15, 4, { double: false });
    return s;
  },
};

/* ---------- write ---------- */
const STYLE = '.s{stroke:#E98700;stroke-width:1.15}.t{stroke:#E98700;stroke-width:.6;opacity:.6}.h{stroke:#c48a3c;stroke-width:.55;opacity:.75}.c{stroke:#cbb796;stroke-width:.45}';
const out = {};
mkdirSync('public/img/sk/ic', { recursive: true });
Object.entries(ICONS).forEach(([k, draw], i) => {
  seedPen(977 + i * 7919);
  const body = draw();
  out[k] = body;
  writeFileSync(`public/img/sk/ic/${k}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 132 112" fill="none" stroke-linecap="round" stroke-linejoin="round"><style>${STYLE}</style>${body}</svg>`);
  console.log(k.padEnd(16), (body.length / 1024).toFixed(1) + ' KB');
});
console.log('total', (JSON.stringify(out).length / 1024).toFixed(1) + ' KB');
