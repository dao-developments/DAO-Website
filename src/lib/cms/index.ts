/* Content from the editor (Sanity, dao-badran.sanity.studio), given to the pages in the same shapes as the files in content/.
   Every page and layout calls `await loadCms()` first; after that the ordinary helpers (getWork, getIns, tx, pic …) read it
   through `cms()`. The store lives for one request (React cache), so a draft preview can never leak into a public page.
   Answers are kept by Next under the tag "cms" until /api/revalidate sees a new publish: a visit never calls Sanity.
   If Sanity cannot be reached the page fails to rebuild and the last good page stays online.
   CMS_OFF=1 builds from content/ alone, CMS_DOCS=<file> from a file of documents (both only for checks). */
import { cache } from 'react';
import { draftMode } from 'next/headers';
import home from '../../../content/home.json';
import work from '../../../content/work.json';
import workTx from '../../../content/work-tx.json';
import workAr from '../../../content/work-ar.json';
import cases from '../../../content/cases.json';
import data from '../../../content/prototype-data.json';
import awards from '../../../content/awards.json';
import insights from '../../../content/insights.json';
import careers from '../../../content/careers.json';
import services from '../../../content/services.json';
import clients from '../../../content/clients.json';
import seo from '../../../content/seo.json';
import focus from '../../../content/focus.json';
import ASSETS from '../../../content/cms-assets.json';
import type { Locale } from '../i18n';
import * as C from './convert.mjs';
import { lookup, type Words } from './words';
import { CDN } from './photo';

export const PROJECT = '46ozft7i', DATASET = 'production', TAG = 'cms';
/* eslint-disable @typescript-eslint/no-explicit-any */
type Doc = Record<string, any>;
type Photo = { path?: string; asset?: { _ref: string }; hotspot?: { x: number; y: number }; crop?: { top: number; bottom: number; left: number; right: number }; roofTop?: number };
const base = {
  home, work, workTx, workAr, cases: cases.cases as Record<string, any>, FACTS: data.FACTS as Record<string, any>, PAR: data.PAR as Record<string, any>,
  people: data.PEOPLE as any, awards, insights, careers, services, clients, seo,
  focus: focus as unknown as Record<string, number[]>, words: { en: {}, ar: {} } as Record<Locale, Words>, pics: {} as Record<string, string>,
};
export type Content = typeof base;
const store = cache((): { c: Content; memo: Map<string, unknown> } => ({ c: base, memo: new Map() }));
export const cms = () => store().c;
/** work out something once per request */
export const once = <T,>(key: string, make: () => T): T => { const m = store().memo; if (!m.has(key)) m.set(key, make()); return m.get(key) as T; };

const FIELDS = '_id,_type,...';
const QUERIES = [`*[_type == "project" && order < 100]{${FIELDS}}`, `*[_type == "project" && (!defined(order) || order >= 100)]{${FIELDS}}`, `*[_type in ["post","job"]]{${FIELDS}}`, `*[_type in ["award","person","book","client","pageCopy"]]{${FIELDS}}`];
async function ask(query: string, draft: boolean): Promise<Doc[]> {
  const url = `https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}?perspective=${draft ? 'drafts' : 'published'}&query=${encodeURIComponent(query)}`;
  let err: unknown;
  for (let i = 0; i < 3; i++) {
    try {
      const r = await fetch(url, draft ? { cache: 'no-store', headers: { Authorization: `Bearer ${process.env.SANITY_READ_TOKEN}` } } : { cache: 'force-cache', next: { tags: [TAG] } });
      if (!r.ok) throw new Error(`Sanity answered ${r.status}`);
      return (await r.json()).result;
    } catch (e) { err = e; await new Promise(ok => setTimeout(ok, 400 * (i + 1))); }
  }
  throw err;
}

/** when the published content last changed, and how much of it there is; kept with the pages, to know later if they are old */
export const stamp = async (fresh: boolean): Promise<{ at: string; n: number }> => {
  const T = '["project","award","person","post","job","book","client","pageCopy"]';
  const r = await fetch(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}?query=${encodeURIComponent(`{"at": *[_type in ${T}] | order(_updatedAt desc)[0]._updatedAt, "n": count(*[_type in ${T}])}`)}`, fresh ? { cache: 'no-store' } : { cache: 'force-cache', next: { tags: [TAG] } });
  if (!r.ok) throw new Error(`Sanity answered ${r.status}`);
  return (await r.json()).result;
};

const LAST = 1e9;
export function shape(docs: Doc[]): Content {
  const F: Record<string, number[]> = { ...base.focus }, orig = ASSETS as Record<string, string>;
  const src = (ph?: Photo): string => {
    const p = ph ?? {};
    const path = p?.path || '', key = path.replace(/^\//, ''), ref = p?.asset?._ref;
    const c = p.crop && (p.crop.top || p.crop.bottom || p.crop.left || p.crop.right) ? p.crop : undefined;
    const spot = (k: string, x: number, y: number, top?: number) => { F[k] = top === undefined ? [x, y] : [x, y, top]; };
    if (!ref) return path;
    if (ref === orig[key] && !c) { const b = base.focus[key]; if (p.hotspot && (!b || b[0] !== p.hotspot.x || b[1] !== p.hotspot.y || b[2] !== p.roofTop)) spot(key, p.hotspot.x, p.hotspot.y, p.roofTop); return path; }
    const m = /^image-(.+)-(\d+)x(\d+)-(\w+)$/.exec(ref); if (!m) return path;
    const [, id, W, H, ext] = m, file = `${CDN}images/${PROJECT}/${DATASET}/${id}-${W}x${H}.${ext}`;
    if (ext === 'svg') return file;
    const rect = c ? `rect=${[c.left * +W, c.top * +H, (1 - c.left - c.right) * +W, (1 - c.top - c.bottom) * +H].map(Math.round).join(',')}&` : '';
    const u = `${file}?${rect}fit=max&auto=format&q=90&w=3200`;
    if (p.hotspot) { const X = (x: number) => (c ? (x - c.left) / (1 - c.left - c.right) : x), Y = (y: number) => (c ? (y - c.top) / (1 - c.top - c.bottom) : y); spot(u, X(p.hotspot.x), Y(p.hotspot.y), p.roofTop === undefined ? undefined : Math.max(0, Y(p.roofTop))); }
    return u;
  };
  const of = (t: string) => docs.filter(d => d._type === t).map(d => (d.order === undefined || d.order === null ? { ...d, order: LAST } : d));
  const copy = (n: string) => docs.find(d => d._id === 'copy-' + n || d._id === 'drafts.copy-' + n), has = (t: string) => docs.some(d => d._type === t);
  const lay = <T,>(n: string, b: T): T => (copy(n) ? (C.overlay(b, copy(n), src) as T) : b);
  if (!has('project')) throw new Error('Sanity returned no projects');
  const w = C.projectsFrom(of('project').filter(d => d.slug?.current && d.nameEn), work.cats as any, src);
  const slugs = new Map(of('project').map(d => [d._id as string, d.slug?.current as string | undefined]));
  const posts = C.postsFrom(of('post').filter(d => d.slug?.current && d.title && d.date), src);
  const words: Record<Locale, Words> = { en: {}, ar: {} }, pics: Record<string, string> = {};
  for (const d of docs) if (d._type === 'pageCopy' && d.fixed) {
    for (const x of d.texts ?? []) lookup.collect(words, x);
    for (const x of d.photos ?? []) if (x.photo) { const u = src(x.photo); if (u && u !== x.key) pics[x.key] = u; }
  }
  return {
    ...base, home: lay('home', home), services: lay('services', services), clients: has('client') ? { ...clients, clients: C.clientsFrom(of('client').filter(d => d.nameEn), src) as any } : clients, seo: lay('seo', seo),
    work: w.work as any, workTx: w.tx as any, workAr: w.ar as any, cases: w.cases, FACTS: w.FACTS, PAR: { ...base.PAR, ...w.PAR },
    people: C.peopleFrom(of('person').filter(d => d.nameEn), src), awards: { ...awards, intro: awards.intro, items: C.awardsFrom(of('award').filter(d => d.titleEn && d.year), src, (id: string) => slugs.get(id) ?? '') as any },
    insights: { ...posts, pub: C.pubsFrom(of('book').filter(d => d.titleEn), src) } as any, careers: C.jobsFrom(of('job').filter(d => d.slug?.current && d.title)) as any,
    focus: F, words, pics,
  };
}

/** the published content, outside a page (site map, list of addresses) */
export const published = async (): Promise<Content> => (process.env.CMS_OFF ? base : process.env.CMS_DOCS ? shape(process.getBuiltinModule('node:fs').readFileSync(process.env.CMS_DOCS, 'utf8').split('\n').map(x => JSON.parse(x) as Doc)) : (await stamp(false), shape((await Promise.all(QUERIES.map(q => ask(q, false)))).flat())));
const load = cache(async () => {
  if (process.env.CMS_OFF) return;
  const { isEnabled } = await draftMode();
  store().c = isEnabled && process.env.SANITY_READ_TOKEN ? shape((await Promise.all(QUERIES.map(q => ask(q, true)))).flat()) : await published();
});
export const loadCms = () => load();

/** a text fixed in the page's code: the editor's wording if it was changed, else the wording given here */
export const tx = (en: string, ar: string, l: Locale): string => lookup.get(cms().words[l], l === 'ar' ? ar : en, en, ar);
/** a photo fixed in the page's code */
export const pic = (path: string): string => { lookup.photo(path); return cms().pics[path] ?? path; };
