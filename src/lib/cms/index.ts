/* Content from the editor (Sanity, dao-badran.sanity.studio), given to the pages in the same shapes as the files in content/.
   Every page and layout calls `await loadCms()` first; after that the ordinary helpers (getWork, getIns, tx, pic …) read it
   through `cms()`. The store lives for one request (React cache), so a draft preview can never leak into a public page.
   Answers are kept by Next under the tag "cms" until /api/revalidate sees a new publish: a visit never calls Sanity.
   If Sanity cannot be reached the page fails to rebuild and the last good page stays online.
   CMS_OFF=1 builds from content/ alone, CMS_DOCS=<file> from a file of documents (both only for checks). */
import { headers } from 'next/headers';
import { cache } from 'react';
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
import faq from '../../../content/faq.json';
import company from '../../../content/company.json';
import focus from '../../../content/focus.json';
import ASSETS from '../../../content/cms-assets.json';
import type { Locale } from '../i18n';
import * as C from './convert.mjs';
import { lookup, type Words } from './words';
import { CDN } from './photo';
import { editing } from './access';
import { NUMBERED, pagePath } from './marks';

export const PROJECT = '46ozft7i', DATASET = 'production', TAG = 'cms';
/* eslint-disable @typescript-eslint/no-explicit-any */
/** a page's search and sharing text: title, description, sharing title, text and picture */
export type Seo = { t?: string; d?: string; ot?: string; od?: string; oi?: string; type?: string };
type Doc = Record<string, any>;
type Photo = { path?: string; asset?: { _ref: string }; hotspot?: { x: number; y: number }; crop?: { top: number; bottom: number; left: number; right: number }; roofTop?: number; mark?: string };
const base = {
  home, work, workTx, workAr, cases: cases.cases as Record<string, any>, FACTS: data.FACTS as Record<string, any>, PAR: data.PAR as Record<string, any>,
  people: data.PEOPLE as any, awards, insights, careers, services, clients, faq, company,
  seo: (seo as unknown as { old: Record<string, Seo> }).old, sections: C.HOME_SECTIONS as string[],
  /* old address -> new one ('en/work/x' has the same for both languages: 'work/x'); set when an address is changed in the editor */
  align: { en: {}, ar: {} } as Record<Locale, Record<string, string>>,
  moved: {} as Record<string, string>,
  focus: focus as unknown as Record<string, number[]>, words: { en: {}, ar: {} } as Record<Locale, Words>, pics: {} as Record<string, string>,
};
export type Content = typeof base;
const store = cache((): { c: Content; memo: Map<string, unknown> } => ({ c: base, memo: new Map() }));
export const cms = () => store().c;
/** work out something once per request */
export const once = <T,>(key: string, make: () => T): T => { const m = store().memo; if (!m.has(key)) m.set(key, make()); return m.get(key) as T; };

const FIELDS = '_id,_type,...';
const QUERIES = [`*[_type == "project" && order < 100]{${FIELDS}}`, `*[_type == "project" && (!defined(order) || order >= 100)]{${FIELDS}}`, `*[_type in ["post","job"]]{${FIELDS}}`, `*[_type in ["award","person","book","client","pageCopy","page","ordering","faq","company"]]{${FIELDS}}`];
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
  const T = '["project","award","person","post","job","book","client","pageCopy","page","ordering","faq","company"]';
  const r = await fetch(`https://${PROJECT}.api.sanity.io/v2025-02-19/data/query/${DATASET}?query=${encodeURIComponent(`{"at": *[_type in ${T}] | order(_updatedAt desc)[0]._updatedAt, "n": count(*[_type in ${T}])}`)}`, fresh ? { cache: 'no-store' } : { cache: 'force-cache', next: { tags: [TAG] } });
  if (!r.ok) throw new Error(`Sanity answered ${r.status}`);
  return (await r.json()).result;
};

const LAST = 1e9;
/** a photo's address; its focus point is noted in F */
export const photoSrc = (F: Record<string, number[]>) => {
  const orig = ASSETS as Record<string, string>;
  const address = (p: Photo): string => {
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
  return (ph?: Photo): string => { const p = ph ?? {}, u = address(p); return u && p.mark ? u + p.mark : u; };
};
export function shape(docs: Doc[]): Content {
  const F: Record<string, number[]> = { ...base.focus }, src = photoSrc(F);
  const byId = new Map(docs.map(d => [d._id.replace(/^drafts\./, ''), d]));
  /* the order set by hand; a project not in the list yet is new and comes first, anything else comes last */
  const of = (t: string) => {
    const L = byId.get('order-' + t)?.items as { _ref: string }[] | undefined, at = new Map((L ?? []).map((r, i) => [r._ref, i]));
    return docs.filter(d => d._type === t).map(d => ({ ...d, order: (L ? at.get(d._id.replace(/^drafts\./, '')) : d.order) ?? (L && t === 'project' ? -1 : LAST) }) as Doc);
  };
  const copy = (n: string) => docs.find(d => d._id === 'copy-' + n || d._id === 'drafts.copy-' + n), has = (t: string) => docs.some(d => d._type === t);
  const lay = <T,>(n: string, b: T): T => (copy(n) ? (C.overlay(b, copy(n), src) as T) : b);
  if (!has('project')) throw new Error('Sanity returned no projects');
  const w = C.projectsFrom(of('project').filter(d => d.slug?.current && d.nameEn), work.cats as any, src);
  const tags: Record<string, Seo> = {}, moved: Record<string, string> = {}, tag = (url: string, d: Doc | undefined, auto: Seo = {}) => { tags[url] = d ? C.seoFrom(d, src) as Seo : auto; };
  const intro = (t?: unknown) => (typeof t === 'string' && t ? t.replace(/\s+/g, ' ').trim().replace(/^(.{0,155})(\s.*)?$/, '$1') : undefined);
  for (const d of docs) {
    const s = d.slug?.current as string | undefined;
    if (d._type === 'page') { const p = d.path === '/' ? '' : d.path; tag('/en' + p, d.seoEn); tag('/ar' + p, d.seoAr); }
    if (!s) continue;
    const dir = ({ project: 'work', post: 'post', job: 'careers' } as Record<string, string>)[d._type];
    if (d._type === 'project') { tag(`/en/work/${s}`, d.seoEn, { d: intro(d.sectionsEn?.[0]?.body?.[0]?.text ?? d.intro?.[0]), type: 'article' }); tag(`/ar/work/${s}`, d.seoAr, { d: intro(d.sectionsAr?.[0]?.body?.[0]?.text), type: 'article' }); }
    if (d._type === 'post') tag(`/${d.language}/post/${s}`, d.seo, { d: intro(d.excerpt), type: 'article' });
    if (d._type === 'job') { tag(`/en/careers/${s}`, d.seoEn, { type: 'article' }); tag(`/ar/careers/${s}`, d.seoAr, { type: 'article' }); }
    for (const o of d.oldAddresses ?? []) if (dir && o !== s) moved[`${dir}/${o}`] = `${dir}/${s}`;
  }
  const slugs = new Map(of('project').map(d => [d._id as string, d.slug?.current as string | undefined]));
  const posts = C.postsFrom(of('post').filter(d => d.slug?.current && d.title && d.date), src);
  const words: Record<Locale, Words> = { en: {}, ar: {} }, pics: Record<string, string> = {};
  for (const d of docs) if (d._type === 'pageCopy' && d.fixed) {
    for (const x of d.texts ?? []) lookup.collect(words, x);
    for (const x of d.photos ?? []) if (x.photo) { const u = src(x.photo); if (u && u !== x.key) pics[x.key] = u; }
  }
  const align: Record<Locale, Record<string, string>> = { en: {}, ar: {} };
  for (const d of docs) if (d._type === 'pageCopy') for (const x of d.texts ?? []) if (x.align) { const en = x.en ?? x.single, ar = x.ar ?? x.single; if (en) align.en[en] = x.align; if (ar) align.ar[ar] = x.align; }
  return {
    ...base, home: lay('home', home), services: lay('services', services), clients: has('client') ? { ...clients, clients: C.clientsFrom(of('client').filter(d => d.nameEn), src) as any } : clients, seo: has('page') ? tags : base.seo,
    faq: byId.has('faq') ? C.faqFrom(byId.get('faq')!, src) as any : faq, company: byId.has('company') ? C.companyFrom(byId.get('company')!, company) as any : company, sections: C.sectionsFrom(byId.get('page-home')), moved, align,
    work: w.work as any, workTx: w.tx as any, workAr: w.ar as any, cases: w.cases, FACTS: w.FACTS, PAR: { ...base.PAR, ...w.PAR },
    people: C.peopleFrom(of('person').filter(d => d.nameEn), src), awards: { ...awards, intro: awards.intro, items: C.awardsFrom(of('award').filter(d => d.titleEn && d.year), src, (id: string) => slugs.get(id) ?? '') as any },
    insights: { ...posts, pub: C.pubsFrom(of('book').filter(d => d.titleEn), src) } as any, careers: C.jobsFrom(of('job').filter(d => d.slug?.current && d.title)) as any,
    focus: F, words, pics,
  };
}

/** the published content, outside a page (site map, list of addresses) */
export const published = async (): Promise<Content> => (process.env.CMS_OFF ? base : process.env.CMS_DOCS ? shape(process.getBuiltinModule('node:fs').readFileSync(process.env.CMS_DOCS, 'utf8').split('\n').map(x => JSON.parse(x) as Doc)) : (await stamp(false), shape((await Promise.all(QUERIES.map(q => ask(q, false)))).flat())));
/** everything as it stands in the editor, unpublished changes included; only after editing() said yes */
export const draftDocs = async (): Promise<Doc[]> => (await Promise.all(QUERIES.map(q => ask(q, true)))).flat();
const load = cache(async () => {
  if (process.env.CMS_OFF) return;
  if (!(await editing())) { store().c = await published(); return; }
  const docs = await draftDocs(), page = (await headers()).get(NUMBERED);
  if (page) (await import('./editmap')).editMap(docs, pagePath(page), true);
  store().c = shape(docs);
});
export const loadCms = () => load();

/** a text fixed in the page's code: the editor's wording if it was changed, else the wording given here */
export const tx = (en: string, ar: string, l: Locale): string => lookup.get(cms().words[l], l === 'ar' ? ar : en, en, ar);
/** a photo fixed in the page's code */
export const pic = (path: string): string => { lookup.photo(path); return cms().pics[path] ?? path; };
