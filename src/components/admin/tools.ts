/* Small helpers for the /admin screens: talking to the server, and finding a place inside an entry. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import * as S from '@/lib/admin/schema.mjs';

export type Any = Record<string, any>;
export class Problem extends Error { constructor(message: string, public status: number) { super(message); } }
let out: () => void = () => {};
/** what to do when the server says that nobody is signed in any more */
export const onSignedOut = (f: () => void) => { out = f; };
const read = async (r: Response) => { const j = await r.json().catch(() => ({})); if (!r.ok) { if (r.status === 401 && j.error === 'Please sign in again.') out(); throw new Problem(j.error || 'The server did not answer. Check the connection and try again.', r.status); } return j; };
const net = (p: Promise<Response>) => p.catch(() => { throw new Problem('The server did not answer. Check the connection and try again.', 0); });
export const ask = async (what: string, q: Record<string, string> = {}): Promise<any> => read(await net(fetch(`/admin/api/${what}?${new URLSearchParams(q)}`, { cache: 'no-store' })));
export const tell = async (what: string, body: unknown = {}): Promise<any> => read(await net(fetch(`/admin/api/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })));
export const send = async (file: File): Promise<{ path: string; w: number; h: number }> => read(await net(fetch('/admin/api/upload', { method: 'POST', headers: { 'Content-Type': file.type || 'application/octet-stream', 'X-Name': encodeURIComponent(file.name) }, body: file })));

export const newKey = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), b => b.toString(16).padStart(2, '0')).join('');
export const slugOf = (t: string) => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90).replace(/-+$/, '');

/* ---- a place inside an entry: photos[_key=="k1"].cap ---- */
export type Step = string | number | { k: string };
export const steps = (p: string): Step[] => [...p.matchAll(/\[_key=="([^"]+)"\]|\[(\d+)\]|([^.[\]]+)/g)].map(m => (m[1] !== undefined ? { k: m[1] } : m[2] !== undefined ? +m[2] : m[3]));
export const written = (L: Step[]) => L.map((s, i) => (typeof s === 'string' ? (i ? '.' : '') + s : typeof s === 'number' ? `[${s}]` : `[_key=="${s.k}"]`)).join('');
const where = (a: any, s: Step) => (typeof s === 'object' ? (a as any[])?.findIndex?.(x => x?._key === s.k) ?? -1 : s);
export const at = (v: any, L: Step[]): any => L.reduce((o, s) => o?.[where(o, s) as any], v);
/** a copy with one place changed; undefined takes the field away */
export function put(v: any, L: Step[], x: any): any {
  if (!L.length) return x; const [s, ...r] = L, i = where(v, s);
  if (typeof s !== 'string') { if (i === -1) return v; const a = [...(v ?? [])]; a[i as number] = put(a[i as number], r, x); return a; }
  const n = put(v?.[s], r, x), o = { ...(v ?? {}) }; if (n === undefined) delete o[s]; else o[s] = n; return o;
}

/** which screen shows a place: the innermost item with boxes of its own, and the box in it */
export function screenOf(type: string, body: Any, path: string): { base: Step[]; box: string; trail: { title: string; base: Step[] }[] } {
  const L = steps(path), trail: { title: string; base: Step[] }[] = []; let t: Any | undefined = S.TYPES[type], v: any = body, base: Step[] = [], box = '';
  for (let i = 0; i < L.length && t; i++) {
    const s = L[i];
    if (typeof s === 'string') { const f: Any | undefined = S.fieldsOf(t)?.find(x => x.name === s); if (!f) break; if (!box) box = s; t = f; v = v?.[s]; continue; }
    v = at(v, [s]); const m: Any | undefined = v === undefined ? undefined : S.memberOf(t, v); if (!m) break; const k = S.kindOf(m);
    if (k === 'object' || k === 'photo') { base = L.slice(0, i + 1); box = ''; trail.push({ title: itemTitle(m, v), base }); } else { box = box || '_'; break; }
    t = m;
  }
  return { base, box, trail };
}
export const typeAt = (type: string, body: Any, base: Step[]): Any | undefined => { let t: Any | undefined = S.TYPES[type], v: any = body; for (const s of base) { if (!t) return; t = typeof s === 'string' ? S.fieldsOf(t)?.find(x => x.name === s) : S.memberOf(t, at(v, [s])); v = at(v, [s]); } return t; };

const pick = (v: any, p?: string): any => (p ? p.split('.').reduce((o, k) => o?.[k], v) : undefined);
const word = (x: any): string => (typeof x === 'string' ? x : Array.isArray(x) ? word(x[0]?.children?.map((c: Any) => c.text).join('') ?? '') : '');
const base = (t: Any): Any => S.TYPES[t.type] ?? t;
/** how an item is shown in a list */
export function look(t: Any, v: any): { title: string; sub: string; photo?: string } {
  if (S.kindOf(t) === 'photo') return { title: v?.path?.startsWith('/media/') ? 'New photo' : (v?.path ?? '').split('/').pop()?.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ') || 'Empty photo', sub: '', photo: v?.path };
  const b = t.preview ? t : base(t), sel: Any = b.preview?.select ?? {}, got = Object.fromEntries(Object.entries(sel).map(([k, p]) => [k, pick(v, p as string)])), r: Any = b.preview?.prepare ? b.preview.prepare(got) : got, m = r.media ?? got.media;
  const cut = (x: any) => word(x).replace(/\s+/g, ' ').slice(0, 110), title = cut(r.title), sub = cut(r.subtitle);
  return { title: title || sub || S.titleOfType(t), sub: title ? sub : '', photo: m?.path };
}
export const nameOf: (d: Any) => string = S.nameOf;
export const itemTitle = (t: Any, v: any) => look(t, v).title;
/** a fresh item for a list */
export const blank = (t: Any): Any => ({ _key: newKey(), _type: t.name ?? t.type });

/** paragraphs hold web text in a page of one's own design */
const safe = (t = '') => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** the start of a page of one's own design: what the project already holds, in the order it stands on its page now, else a set of empty parts */
export function ownDesign(b: Any): Any {
  const part = (t: string, x: Any = {}) => ({ _key: newKey(), _type: 'cb_' + t, ...x }), bare = (p: Any) => { const { _key: _k, ...r } = p; void _k; return r; }, one = (p?: Any) => part('img', p ? { photo: bare(p) } : {}), row = (L: (Any | undefined)[]) => part('imgs', { items: L.map(p => ({ _key: newKey(), _type: 'item', ...(p ? { photo: bare(p) } : {}) })) });
  const P: Any[] = (b.photos ?? []).filter((p: Any) => p.path), [hero, ...rest] = P, S0: Any[] = (b.sectionsEn ?? []).filter((s: Any) => (s.body ?? []).length), blocks: Any[] = [];
  if (!S0.length && !P.length) for (const [i, h] of ['Challenge', 'Approach', 'Impact'].entries()) blocks.push(part('sec', { h }), part('p'), ...(i === 0 ? [one()] : i === 1 ? [row([undefined, undefined])] : []));
  S0.forEach((s, i) => {
    blocks.push(part('sec', { h: safe(s.title) }));
    for (const x of s.body) blocks.push(part('p', { x: x._type === 'bullets' ? (x.items ?? []).map((t: string) => '• ' + safe(t)).join('<br>') : safe(x.text) }));
    const n = s.photos === 'none' ? 0 : s.photos === 'one' ? 1 : s.photos === 'two' ? 2 : i === S0.length - 1 && S0.length > 1 ? 0 : i % 2 ? 2 : 1, L = rest.splice(0, n); if (L.length === 1) blocks.push(one(L[0])); if (L.length === 2) blocks.push(row(L));
  });
  while (rest.length) { const L = rest.splice(0, rest.length === 4 ? 2 : 3); blocks.push(L.length === 1 ? one(L[0]) : row(L)); }
  const meta = (b.factsEn ?? []).filter((x: Any) => x.value).map((x: Any) => safe(`${x.label}: ${x.value}`));
  return { _type: 'caseStudy', title: b.nameEn, ...(b.nameAr ? { ar: b.nameAr } : {}), ...(hero ? { hero: bare(hero) } : {}), ...(meta.length ? { meta } : {}), blocks };
}
/** the parts nearly every project page of the firm has, still empty */
export function likeTheOthers(): Any {
  const fact = (label: string) => ({ _key: newKey(), _type: 'fact', label, value: '' }), sec = (title: string) => ({ _key: newKey(), _type: 'section', title, body: [] });
  return { factsEn: ['Client', 'Location', 'Services Provided', 'Total Built-up Area', 'Construction Cost', 'Starting Date', 'Completion Date'].map(fact), sectionsEn: ['Challenge', 'Approach', 'Impact'].map(sec),
    factsAr: ['العميل', 'الموقع', 'الخدمات المقدمة', 'المساحة المبنية', 'تكلفة البناء', 'تاريخ البدء', 'تاريخ الانتهاء'].map(fact), sectionsAr: ['التحدي', 'النهج', 'التأثير'].map(sec) };
}

/* ---- the pages ---- */
export const PAGES: [string, string][] = [['', 'Home'], ['about', 'Who we are'], ['school-of-thought', 'School of Thought'], ['rasem-badran', 'Leadership'], ['people', 'People'], ['expertise', 'Expertise'], ['awards', 'Awards'], ['work', 'Our Work'], ['journal', 'News'], ['blogs', 'Blogs'], ['publications', 'Publications'], ['careers', 'Careers'], ['contact', 'Contact'], ['faq', 'FAQ']];
export const ORDER: Record<string, string> = { work: 'project', awards: 'award', people: 'person', about: 'client', publications: 'book' };
export const NAMES: Record<string, string> = { project: 'Project', award: 'Award', person: 'Person', post: 'Article', job: 'Job', book: 'Publication', client: 'Client', pageCopy: 'Page texts', page: 'Page settings', ordering: 'Order', faq: 'FAQ', company: 'Company details' };
const PAGE: Record<string, string> = { 'copy-home': '', 'copy-fixed-home': '', 'copy-fixed-site': '', company: '', faq: 'faq', 'copy-services': 'expertise', 'copy-fixed-about': 'about', 'copy-fixed-leadership': 'rasem-badran', 'copy-fixed-school-of-thought': 'school-of-thought', 'copy-fixed-people': 'people', 'copy-fixed-expertise': 'expertise', 'copy-fixed-awards': 'awards', 'copy-fixed-work': 'work', 'copy-fixed-work-page': 'work/royal-art-museum', 'copy-fixed-journal': 'journal', 'copy-fixed-blogs': 'blogs', 'copy-fixed-publications': 'publications', 'copy-fixed-careers': 'careers', 'copy-fixed-contact': 'contact', 'order-project': 'work', 'order-award': 'awards', 'order-person': 'people', 'order-client': 'about', 'order-book': 'publications' };
/** the page that shows an entry */
export function pageOf(e: { id: string; type: string; slug?: string; language?: string }, l: string): string {
  const s = e.slug, u = (p: string, q = l) => `/${q}${p ? '/' + p : ''}`;
  if (e.type === 'project') return u(s ? 'work/' + s : 'work'); if (e.type === 'post') return u(s ? 'post/' + s : 'journal', e.language ?? l); if (e.type === 'job') return u(s ? 'careers/' + s : 'careers');
  if (e.type === 'page') return u(e.id === 'page-home' ? '' : e.id.slice(5));
  return u(({ award: 'awards', person: 'people', book: 'publications', client: 'about' } as Record<string, string>)[e.type] ?? PAGE[e.id] ?? '');
}
/** which way a text runs, and with it the letters it is set in */
export const way = (t?: string) => (/[\u0600-\u06ff]/.test(t ?? '') ? 'rtl' : 'ltr');
export const when = (d: string) => new Date(d).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
/** a small copy of a photo for the screens here */
export const small = (p?: string, w = 384) => { if (!p) return ''; const u = p.startsWith('/') ? p : '/' + p; return /\.(svg|mp4)$/.test(u) ? u : u.startsWith('/media/') ? u.replace(/\.webp$/, `-${w}.webp`) : `/_next/image?url=${encodeURIComponent(/\.\w+$/.test(u) ? u : u + '-900.webp')}&w=${w}&q=75`; };
