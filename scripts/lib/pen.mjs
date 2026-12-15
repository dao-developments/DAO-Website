/* The pen used by the service sketches (scripts/make-service-sketches.mjs, make-service-scenes.mjs): doubled, slightly
   wavering lines that run a little past their corners, light hatching and faint guide lines, in the hand of the
   Contact page's Kattan Plaza sketch. Deterministic: seedPen() before each drawing. */
let seed = 1;
export const seedPen = n => { seed = n; };
export const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
export const J = a => (rnd() * 2 - 1) * a;
export const f = n => String(Math.round(n * 10) / 10);
export const D2R = Math.PI / 180;

/* ---------- strokes ---------- */
export const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export function resample(pts, step) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], L = len(a, b), n = Math.max(1, Math.round(L / step));
    for (let k = 1; k <= n; k++) out.push([a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n]);
  }
  return out;
}
export function extend(pts, o0, o1) {
  const p = pts.slice(), a = p[0], b = p[1], y = p[p.length - 1], z = p[p.length - 2];
  const la = len(a, b) || 1, lz = len(y, z) || 1;
  p[0] = [a[0] + (a[0] - b[0]) / la * o0, a[1] + (a[1] - b[1]) / la * o0];
  p[p.length - 1] = [y[0] + (y[0] - z[0]) / lz * o1, y[1] + (y[1] - z[1]) / lz * o1];
  return p;
}
/* one pen pass: a gentle bow along the stroke plus a little hand tremor */
export function pass(pts, { amp = .35, shift = 0, step = 4 } = {}) {
  const p = resample(pts, step), n = p.length, ph = rnd() * 6.28, bow = J(amp);
  return p.map((q, i) => {
    const a = p[Math.max(0, i - 1)], b = p[Math.min(n - 1, i + 1)], L = len(a, b) || 1;
    const nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, t = i / Math.max(1, n - 1);
    const o = shift + bow * Math.sin(Math.PI * t) + .12 * Math.sin(ph + t * 9) + J(.08);
    return [q[0] + nx * o, q[1] + ny * o];
  });
}
export const d = pts => 'M' + pts.map(q => f(q[0]) + ' ' + f(q[1])).join(' ');
export const P = (cls, pts) => `<path class="${cls}" pathLength="1" d="${d(pts)}"/>`;

/* a main pen line: two passes, running a little past its ends when it is straight */
export function stroke(pts, { open = true, over = true, double = true } = {}) {
  const o = () => (over && open ? 1 + rnd() * 1.8 : 0);
  let out = P('s', pass(extend(pts, o(), o())));
  if (double) out += P('t', pass(extend(pts, o() * .6, o() * .6), { shift: (rnd() < .5 ? -1 : 1) * (.45 + rnd() * .35) }));
  return out;
}
export const line = (x1, y1, x2, y2, o) => stroke([[x1, y1], [x2, y2]], o);
/* polygons are drawn edge by edge, as an architect would, each edge crossing the next a little */
export const poly = (pts, closed = true, o = {}) => {
  let s = '';
  const n = closed ? pts.length : pts.length - 1;
  for (let i = 0; i < n; i++) s += stroke([pts[i], pts[(i + 1) % pts.length]], o);
  return s;
};
export const rect = (x, y, w, h, o) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], true, o);
export const arcPts = (cx, cy, rx, ry, a0, a1, n) => {
  const k = n || Math.max(8, Math.ceil(Math.abs(a1 - a0) * Math.max(rx, ry) * D2R / 3));
  return Array.from({ length: k + 1 }, (_, i) => { const a = (a0 + (a1 - a0) * i / k) * D2R; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; });
};
export const arc = (cx, cy, rx, ry, a0, a1, o = {}) => stroke(arcPts(cx, cy, rx, ry, a0, a1), { over: false, ...o });
/* a circle: one loop that runs a little past where it began */
export const circ = (cx, cy, r, o = {}) => { const a = rnd() * 360; return arc(cx, cy, r, r, a, a + 372 + rnd() * 14, { double: r > 3.5, ...o }); };
export const bez = (p0, p1, p2, p3, o = {}) => {
  const pts = Array.from({ length: 21 }, (_, i) => { const t = i / 20, u = 1 - t; return [0, 1].map(k => u * u * u * p0[k] + 3 * u * u * t * p1[k] + 3 * u * t * t * p2[k] + t * t * t * p3[k]); });
  return stroke(pts, { over: false, ...o });
};
/* thin lines: hatching and guides */
export const thin = (cls, x1, y1, x2, y2) => P(cls, pass([[x1, y1], [x2, y2]], { amp: .15, step: 9 }));
export const guide = (x1, y1, x2, y2) => { const o = 2 + rnd() * 4, L = Math.hypot(x2 - x1, y2 - y1), ux = (x2 - x1) / L, uy = (y2 - y1) / L; return thin('c', x1 - ux * o, y1 - uy * o, x2 + ux * o, y2 + uy * o); };
/* hatch a convex outline with parallel strokes */
export function hatch(poly, ang = 45, gap = 2.6) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), nx = -s, ny = c;
  const pr = poly.map(p => p[0] * nx + p[1] * ny), lo = Math.min(...pr), hi = Math.max(...pr);
  let out = '';
  for (let o = lo + gap * .6; o < hi - gap * .3; o += gap) {
    const hits = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], da = a[0] * nx + a[1] * ny - o, db = b[0] * nx + b[1] * ny - o;
      if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); hits.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    if (hits.length < 2) continue;
    hits.sort((p, q) => (p[0] * c + p[1] * s) - (q[0] * c + q[1] * s));
    const [a, b] = [hits[0], hits[hits.length - 1]], L = len(a, b);
    if (L < 1.2) continue;
    const i0 = rnd() * .9, i1 = rnd() * .9 - .3;
    out += thin('h', a[0] + c * i0, a[1] + s * i0, b[0] - c * i1, b[1] - s * i1);
  }
  return out;
}
export const R = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const C = (cx, cy, r, n = 24) => arcPts(cx, cy, r, r, 0, 360, n).slice(0, -1);
export const g = (k, body) => `<g data-k="${k}">${body}</g>`;
export const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/* hatch any closed outline (concave too): strokes run between pairs of crossings */
export function hatchAny(poly, ang = 45, gap = 2.6, part = 1) {
  const c = Math.cos(ang * D2R), s = Math.sin(ang * D2R), nx = -s, ny = c;
  const pr = poly.map(p => p[0] * nx + p[1] * ny), lo = Math.min(...pr), hi = Math.max(...pr);
  let out = '';
  for (let o = hi - gap * .6; o > lo + gap * .3 && o > hi - (hi - lo) * part; o -= gap) {
    const hits = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], da = a[0] * nx + a[1] * ny - o, db = b[0] * nx + b[1] * ny - o;
      if ((da <= 0) !== (db <= 0)) { const t = da / (da - db); hits.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); }
    });
    hits.sort((p, q) => (p[0] * c + p[1] * s) - (q[0] * c + q[1] * s));
    for (let k = 0; k + 1 < hits.length; k += 2) {
      const a = hits[k], b = hits[k + 1];
      if (len(a, b) < 1.2) continue;
      const i0 = rnd() * .9, i1 = rnd() * .9 - .3;
      out += thin('h', a[0] + c * i0, a[1] + s * i0, b[0] - c * i1, b[1] - s * i1);
    }
  }
  return out;
}
