/* The projects, shaped as the prototype shaped them in the browser (reference/app.js: wkP, txLoad, pN, catL, wImg,
   wLoc, wCard), once on the server per language. Content: content/work.json (+ work-tx.json for English stories,
   work-ar.json for Arabic ones), FACTS, PAR and CATAR from content/prototype-data.json. */
import { LIST_TEXTS, type WorkData } from './workList';
import { cms, once, pic, tx, type Content } from './cms';
import { abs } from './cms/photo';
import DATA from '../../content/prototype-data.json';
import COVERS from '../../content/sector-covers.json';
import FILM from '../../content/work-film.json';
import { getFocus } from './focus';
import type { Locale } from './i18n';

export type Story = { t?: string; f: [string, string][]; a: [string, (string | string[])[]][] };
export type Proj = { n: string; s: string; c: string[]; img?: string[]; hq?: number; new?: number; f?: Record<string, string>; d?: string[]; an?: string; x?: Story; xa?: Story; id?: string; fresh?: number };
export type Work = { cats: [string, string][]; p: Proj[]; by: Record<string, Proj>; ar: boolean };

const CATAR = DATA.CATAR as unknown as Record<string, string>;

export const getWork = (l: Locale): Work => once('work-' + l, () => makeWork(l, cms()));
export function makeWork(l: Locale, { work: RAW, workTx: TX, workAr: XA, PAR }: Pick<Content, 'work' | 'workTx' | 'workAr' | 'PAR'>): Work {
  const ar = l === 'ar';
  const raw = RAW as unknown as { cats: [string, string][]; p: Proj[] };
  const cats = raw.cats.map(([k, v]) => [k, tx(v, CATAR[k] || v, l)] as [string, string]);
  const p = raw.p.map(o => {
    const q: Proj = { ...o, img: o.img?.map(abs) };
    const story = (TX as unknown as Record<string, Story>)[q.s], xa = (XA as unknown as Record<string, Story>)[q.s];
    if (story) q.x = story;
    if (ar && PAR[q.s] && !q.an) q.an = PAR[q.s][0];
    if (ar && xa) { q.xa = xa; if (!q.an) q.an = xa.t; }
    return q;
  });
  const by: Record<string, Proj> = {};
  p.forEach(x => { by[x.s] = x; });
  return { cats, p, by, ar };
}

export const facts = (p: Proj) => cms().FACTS[p.s] as Record<string, string> | undefined;
export const pad = (n: number) => String(n).padStart(2, '0');
export const pN = (w: Work, p: Proj) => (w.ar && p.an ? p.an : p.n);
export const catL = (w: Work, c: string) => w.cats.find(x => x[0] === c)?.[1] || '';
export const wImg = (p: Proj) => p.img?.[0];
export const wLoc = (w: Work, p: Proj) => {
  if (w.ar) { const v = p.xa && (p.xa.f.find(([k]) => /الموقع/.test(k)) || [])[1]; return v ? v.split(/[،,]/)[0].trim() : ''; }
  const f = facts(p) || p.f || {};
  return f.Location ? f.Location.split(',')[0].replace(/^(Diplomatic Quarter|DQ)$/, 'Riyadh') : '';
};
export const T = (w: Work, en: string, ar: string) => tx(en, ar, w.ar ? 'ar' : 'en');
export const href = (l: Locale, s: string) => `/${l}/work/${s}`;
export const esc = (t: unknown) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export const attr = (t: unknown) => esc(t).replace(/"/g, '&quot;');

/* a project card, as the prototype's wCard */
export const wCard = (w: Work, l: Locale, p: Proj) =>
  `<a class="pc2" href="${href(l, p.s)}"><span class="im"><img src="${wImg(p)}" alt="${attr(pN(w, p))}" loading="lazy"><span class="k">${catL(w, p.c[0])}</span>${p.new ? `<span class="nw">${T(w, 'New', 'جديد')}</span>` : ''}</span><b>${pN(w, p)}</b><small>${[wLoc(w, p), catL(w, p.c[0])].filter(Boolean).join(' · ')}</small></a>`;

/* the slim list the projects explorer filters in the browser (src/lib/workList.ts) */
export const workData = (l: Locale): WorkData => {
  const w = getWork(l);
  const film = (FILM as { img: string; s?: string; n?: Record<Locale, string>; sky?: [number, number] }[]).map(f => ({ img: pic('/' + f.img), f: getFocus(pic('/' + f.img)), sky: f.sky, N: (f.n && tx(f.n.en, f.n.ar, l)) || (f.s && w.by[f.s] ? pN(w, w.by[f.s]) : '') }));
  const words = Object.fromEntries(LIST_TEXTS.map(([en, ar]) => [w.ar ? ar : en, tx(en, ar, l)] as const).filter(([a, b]) => a !== b));
  return { ...(Object.keys(words).length ? { tx: words } : {}), ar: w.ar, l, cats: w.cats, covers: Object.fromEntries(Object.entries(COVERS as Record<string, string>).map(([k, v]) => [k, pic('/' + v)])), film, p: w.p.map(p => ({ s: p.s, n: p.n, N: pN(w, p), c: p.c, img: wImg(p), hq: p.hq ? 1 : undefined, nw: p.new ? true : undefined, loc: wLoc(w, p), ...(p.fresh && !p.img?.length ? { add: p.id } : {}) })) };
};
