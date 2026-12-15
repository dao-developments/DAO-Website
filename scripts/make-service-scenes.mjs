/* Redraws the sixteen hover scenes of the Our Services page (the small drawings that build themselves when a service
   is hovered, content/prototype-data.json SCN) with the pen of the service icons: every flat shape becomes a pen
   outline with hatching, every line a doubled pen line (scripts/lib/pen.mjs). The parts that move keep their names
   (data-k, and the classes the motion looks for), so src/components/pages/expertise/loops.ts can play them.
   Run: node scripts/make-service-scenes.mjs
   Writes public/img/sk/sc/<key>.svg, and <key>-ar.svg where the Arabic scene has its own words. */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { seedPen, stroke, P, pass, hatchAny, D2R } from './lib/pen.mjs';

const SCN = JSON.parse(readFileSync('content/prototype-data.json', 'utf8')).SCN;
const TAN = '#c48a3c';

/* ---------- reading the prototype's markup ---------- */
function parse(src) {
  const root = { tag: 'root', kids: [] }, stack = [root];
  const re = /<(\/?)(\w+)([^>]*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[5] !== undefined) { const cur = stack[stack.length - 1]; if (cur.tag === 'text') cur.text = (cur.text || '') + m[5]; continue; }
    const [, close, tag, attrs, self] = m;
    if (close) { stack.pop(); continue; }
    const a = {}; for (const x of attrs.matchAll(/([\w-]+)="([^"]*)"/g)) a[x[1]] = x[2];
    const el = { tag, a, kids: [] };
    stack[stack.length - 1].kids.push(el);
    if (!self) stack.push(el);
  }
  return root.kids;
}
const attrs = a => Object.entries(a).map(([k, v]) => ` ${k}="${v}"`).join('');

/* ---------- geometry: every shape as runs of points ---------- */
/* a run is { pts, straight }: straight runs are drawn edge by edge, curved ones as one stroke */
function arcToPts(x1, y1, rx, ry, phi, fa, fs, x2, y2) {
  phi *= D2R; const c = Math.cos(phi), s = Math.sin(phi);
  const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = c * dx + s * dy, yp = -s * dx + c * dy;
  rx = Math.abs(rx); ry = Math.abs(ry);
  const l = xp * xp / (rx * rx) + yp * yp / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
  const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, den = rx * rx * yp * yp + ry * ry * xp * xp;
  const k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / den)), cxp = k * rx * yp / ry, cyp = -k * ry * xp / rx;
  const cx = c * cxp - s * cyp + (x1 + x2) / 2, cy = s * cxp + c * cyp + (y1 + y2) / 2;
  const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
  const t1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let dt = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
  if (!fs && dt > 0) dt -= 2 * Math.PI; if (fs && dt < 0) dt += 2 * Math.PI;
  const n = Math.max(6, Math.ceil(Math.abs(dt) * Math.max(rx, ry) / 3));
  return Array.from({ length: n }, (_, i) => { const t = t1 + dt * (i + 1) / n; return [cx + rx * Math.cos(t) * c - ry * Math.sin(t) * s, cy + rx * Math.cos(t) * s + ry * Math.sin(t) * c]; });
}
function pathRuns(d) {
  const tk = d.match(/[a-zA-Z]|-?\d*\.?\d+(?:e-?\d+)?/g), subs = [];
  let i = 0, cmd = '', x = 0, y = 0, sx = 0, sy = 0, cpx = 0, cpy = 0, sub = null, run = null;
  const num = () => +tk[i++];
  const startRun = straight => { if (!run || run.straight !== straight) { run = { pts: [[x, y]], straight }; sub.runs.push(run); } };
  const to = (nx, ny, straight, mid = []) => { startRun(straight); run.pts.push(...mid, [nx, ny]); x = nx; y = ny; };
  while (i < tk.length) {
    if (/[a-zA-Z]/.test(tk[i])) cmd = tk[i++];
    const rel = cmd === cmd.toLowerCase(), C = cmd.toUpperCase(), ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === 'M') { x = num() + ox; y = num() + oy; sx = x; sy = y; sub = { runs: [], closed: false }; subs.push(sub); run = null; cmd = rel ? 'l' : 'L'; }
    else if (C === 'L') to(num() + ox, num() + oy, true);
    else if (C === 'H') to(num() + ox, y, true);
    else if (C === 'V') to(x, num() + oy, true);
    else if (C === 'Q' || C === 'T') {
      let qx, qy; if (C === 'Q') { qx = num() + ox; qy = num() + oy; } else { qx = 2 * x - cpx; qy = 2 * y - cpy; }
      const ex = num() + ox, ey = num() + oy, mid = [];
      for (let k = 1; k < 12; k++) { const t = k / 12, u = 1 - t; mid.push([u * u * x + 2 * u * t * qx + t * t * ex, u * u * y + 2 * u * t * qy + t * t * ey]); }
      to(ex, ey, false, mid); cpx = qx; cpy = qy; continue;
    } else if (C === 'C') {
      const x1 = num() + ox, y1 = num() + oy, x2 = num() + ox, y2 = num() + oy, ex = num() + ox, ey = num() + oy, mid = [];
      for (let k = 1; k < 16; k++) { const t = k / 16, u = 1 - t; mid.push([u * u * u * x + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * ex, u * u * u * y + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * ey]); }
      to(ex, ey, false, mid);
    } else if (C === 'A') {
      const rx = num(), ry = num(), ph = num(), fa = num(), fs = num(), ex = num() + ox, ey = num() + oy;
      const pts = arcToPts(x, y, rx, ry, ph, fa, fs, ex, ey); to(ex, ey, false, pts.slice(0, -1));
    } else if (C === 'Z') { if (Math.hypot(x - sx, y - sy) > .01) to(sx, sy, true); sub.closed = true; run = null; }
    else throw new Error('path command ' + cmd);
    cpx = x; cpy = y;
  }
  return subs;
}
const circleRuns = (cx, cy, rx, ry) => [{ runs: [{ pts: Array.from({ length: 37 }, (_, k) => [cx + rx * Math.cos(k * 10 * D2R), cy + ry * Math.sin(k * 10 * D2R)]), straight: false }], closed: true, round: true }];
function shape(el) {
  const a = el.a, n = k => +(a[k] || 0);
  if (el.tag === 'path') return pathRuns(a.d);
  if (el.tag === 'rect') { const x = n('x'), y = n('y'), w = n('width'), h = n('height'); return pathRuns(`M${x} ${y}H${x + w}V${y + h}H${x}Z`); }
  if (el.tag === 'circle') return circleRuns(n('cx'), n('cy'), n('r'), n('r'));
  if (el.tag === 'ellipse') return circleRuns(n('cx'), n('cy'), n('rx'), n('ry'));
  if (el.tag === 'line') return pathRuns(`M${n('x1')} ${n('y1')}L${n('x2')} ${n('y2')}`);
  return null;
}
const outline = subs => subs[0].runs.flatMap((r, i) => (i ? r.pts.slice(1) : r.pts));
const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

/* ---------- drawing ---------- */
/* thin = one light pass; otherwise a main line and its second pass */
function pen(subs, thin) {
  let out = '';
  for (const sub of subs) for (const r of sub.runs) {
    if (sub.round) { const s = r.pts.slice(); out += thin ? P('t', pass(s, { amp: .25 })) : stroke(s, { over: false, double: true }); continue; }
    if (r.straight) for (let k = 1; k < r.pts.length; k++) out += thin ? P('t', pass([r.pts[k - 1], r.pts[k]], { amp: .25, step: 5 })) : stroke([r.pts[k - 1], r.pts[k]]);
    else out += thin ? P('t', pass(r.pts, { amp: .25 })) : stroke(r.pts, { over: false });
  }
  return out;
}
const MOVE_CLASSES = ['mv', 'pop', 'f', 'fx', 'ly', 'dt', 'rt'];
function draw(el, inherited = {}) {
  const a = el.a, cls = (a.class || '').split(/\s+/).filter(Boolean);
  const wrap = body => {
    const keep = cls.filter(c => MOVE_CLASSES.includes(c));
    let g = (keep.length || a['data-k']) ? `<g${keep.length ? ` class="${keep.join(' ')}"` : ''}${a['data-k'] ? ` data-k="${a['data-k']}"` : ''}${a.style ? ` style="${a.style}"` : ''}>${body}</g>` : body;
    if (a.transform) g = `<g transform="${a.transform}">${g}</g>`;
    return g;
  };
  /* words, laser points, tick marks and the laser beam stay as they are: the motion changes their own attributes */
  if (el.tag === 'text') return `<text${attrs(a)}>${el.text || ''}</text>`;
  if (cls.includes('dp')) return `<circle${attrs({ ...a, fill: TAN })}/>`;
  if (cls.includes('tk') || a['data-k'] === 'bm') return `<${el.tag}${attrs({ ...a, stroke: '#E98700', 'stroke-width': cls.includes('tk') ? '1.4' : '.8' })}/>`;
  if (el.tag === 'g') {
    const inh = { ...inherited }; if (a.stroke) inh.stroke = a.stroke; if (a.fill) inh.fill = a.fill; if (a['stroke-width']) inh.sw = a['stroke-width'];
    return wrap(el.kids.map(k => draw(k, inh)).join(''));
  }
  const subs = shape(el); if (!subs) return '';
  if (cls.includes('ln')) return wrap(pen(subs, cls.includes('th')));
  const fill = a.fill ?? inherited.fill ?? '#000', strokeC = a.stroke ?? inherited.stroke, sw = +(a['stroke-width'] ?? inherited.sw ?? 1);
  const pts = outline(subs), [x0, y0, x1, y1] = bbox(pts), big = Math.max(x1 - x0, y1 - y0), small = Math.min(x1 - x0, y1 - y0);
  /* a stroke-only shape: a pen line */
  if (fill === 'none') return wrap(strokeC && strokeC !== '#fff' ? pen(subs, sw < 1.3) : pen(subs, true));
  /* a dot: a small pen circle, filled in */
  if (big <= 7) return wrap(pen(subs, true) + hatchAny(pts, 45, 1.1));
  /* a flat shape: its outline, hatched as densely as it was dark */
  /* pale shapes are only shaded along one side, as the Contact sketch shades its walls */
  const op = +(a['fill-opacity'] ?? 1), gap = op >= .7 ? 1.8 : op >= .3 ? 2.4 : 3, part = small < 14 || op >= .7 ? 1 : op >= .3 ? .6 : .32;
  return wrap(pen(subs, !(strokeC && strokeC !== 'none') && small < 30) + (small > 2.4 ? hatchAny(pts, 50, gap, part) : ''));
}

const STYLE = '.s{stroke:#E98700;stroke-width:1.3}.t{stroke:#E98700;stroke-width:.7;opacity:.65}.h{stroke:#c48a3c;stroke-width:.6;opacity:.8}.c{stroke:#cbb796;stroke-width:.5}text{font-family:Montserrat,sans-serif;font-weight:700;font-size:6.4px;letter-spacing:.14em;fill:#8a8278}text.big{font-size:20px;fill:#E98700;letter-spacing:0}text.stp{font-size:8.5px;fill:#E98700;letter-spacing:.16em}';
mkdirSync('public/img/sk/sc', { recursive: true });
Object.keys(SCN.en).forEach((k, i) => {
  for (const l of ['en', 'ar']) {
    if (l === 'ar' && SCN.ar[k].svg === SCN.en[k].svg) continue;
    seedPen(4111 + i * 7919);
    const body = parse(SCN[l][k].svg).map(el => draw(el)).join('');
    const name = k + (l === 'ar' ? '-ar' : '');
    writeFileSync(`public/img/sk/sc/${name}.svg`, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 -4 248 138" fill="none" stroke-linecap="round" stroke-linejoin="round"><style>${STYLE}</style>${body}</svg>`);
    console.log(name.padEnd(18), (body.length / 1024).toFixed(1) + ' KB');
  }
});
