import { html, like, pieces, plain } from './plain.mjs';
import { fromHTML, toHTML } from './richtext.mjs';
/* Site JSON <-> editor documents. toDocs() is used once for the import; fromDocs() is what the site will run on every
   page, giving back exactly the JSON shapes the present code reads. Photos carry the original path in `path`; the import
   replaces it by the uploaded original. Nothing here resizes a photo. */
const key = (() => { let n = 0; return () => 'k' + (n++).toString(36).padStart(6, '0'); })();
const K = o => ({ _key: key(), ...o });
const clean = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
const isImg = s => s === '/img/rasem/rasem-bw' || typeof s === 'string' && /^\/?(img|video)\/.+\.(webp|png|jpe?g|svg|avif|mp4)$/i.test(s);
export const photo = (path, focus) => {
  const f = focus?.[path.replace(/^\//, '')];
  return clean({ _type: 'photo', path, hotspot: f && { x: f[0], y: f[1] }, roofTop: f?.[2] });
};

/* ---------- fixed copy: every text and photo of a file as two keyed lists laid over the original JSON ---------- */
const words = p => p.map(x => (typeof x === 'number' ? x + 1 : String(x).replace(/([A-Z])/g, ' $1').toLowerCase())).join(' · ');
const isText = v => v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).length && Object.keys(v).every(k => k === 'en' || k === 'ar') && Object.values(v).every(x => typeof x === 'string');
const SKIP = /^(_|_note|slug|s|id|tz|fit|arLogo|old|blur6|blur10|width|height)$/;
export function flatten(json, focus) {
  const texts = [], photos = [];
  const add = (p, label, v) => texts.push(K(clean({ _type: 'copy', key: p, label, ...v })));
  /* a text with markup of its own (a list, a link) is offered phrase by phrase: the key ends in #<place> */
  const split = (v, p, label) => pieces(v).forEach((s, i) => { if (i % 2 === 0 && s.trim()) add(JSON.stringify(p) + '#' + i, label + ' · part ' + (i / 2 + 1), { single: plain(s.trim()) ?? s.trim() }); });
  const walk = (v, p) => {
    if (SKIP.test(String(p.at(-1) ?? '')) || p.join() === 'hero,image,src') return; /* the opening photo is a fixed photo of the whole site (Hero.tsx) */
    if (typeof v === 'number') return add(JSON.stringify(p), words(p), { single: String(v) });
    if (isText(v)) { const a = Object.fromEntries(Object.entries(v).map(([l, x]) => [l, plain(x)])); if (Object.values(a).every(x => x !== null)) add(JSON.stringify(p), words(p), a); else for (const l of Object.keys(v)) split(v[l], [...p, l], words(p) + (l === 'ar' ? ' (Arabic)' : ' (English)')); }
    else if (isImg(v)) photos.push(K({ _type: 'slot', key: JSON.stringify(p), label: words(p), photo: photo(v, focus) }));
    else if (typeof v === 'string') { const s = plain(v); if (s === null) split(v, p, words(p)); else add(JSON.stringify(p), words(p), { single: s }); }
    else if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], [...p, Array.isArray(v) ? +k : k]);
  };
  walk(json, []);
  return { texts, photos };
}
export function overlay(base, doc, src = p => p?.path ?? '') {
  const out = structuredClone(base);
  const at = (k, f) => { const p = JSON.parse(k); let o = out; for (const x of p.slice(0, -1)) o = o?.[x]; const q = p.at(-1); if (o && typeof o === 'object' && q in o) o[q] = f(o[q]); };
  const put = (old, now) => (now === undefined || now === null || plain(old) === now ? old : like(old, now));
  for (const x of doc?.texts ?? []) {
    const [, key, n] = /^(.*?)(?:#(\d+))?$/s.exec(x.key);
    if (n !== undefined) at(key, old => { const a = pieces(old); if (a[+n] !== undefined && x.single !== undefined) { const t = a[+n].trim(), now = put(t, x.single); a[+n] = a[+n].replace(t, () => now); } return a.join(''); });
    else at(key, old => (typeof old === 'number' ? (/\uE000/.test(x.single ?? '') ? x.single : Number(String(x.single ?? '').replace(/\D/g, '')) || old) : typeof old === 'string' ? put(old, x.single) : clean({ ...old, en: old.en === undefined ? undefined : put(old.en, x.en), ar: old.ar === undefined ? undefined : put(old.ar, x.ar) })));
  }
  for (const x of doc?.photos ?? []) if (x.photo) at(x.key, () => src(x.photo));
  return out;
}

/* ---------- search and sharing: one box on every page, project, article and job ---------- */
export const seoTo = (e, focus) => e && clean({ _type: 'seo', title: e.t, description: e.d, shareTitle: e.ot, shareText: e.od, sharePicture: e.oi && photo(e.oi, focus), article: e.type === 'article' ? true : undefined });
export const seoFrom = (d, src = p => p?.path ?? '') => clean({ t: d.title || undefined, d: d.description || undefined, ot: d.shareTitle || undefined, od: d.shareText || undefined, oi: (d.sharePicture && src(d.sharePicture)) || undefined, type: d.article ? 'article' : 'website' });
const PAGES = [['home', '', 'Home'], ['about', '/about', 'Who we are'], ['school-of-thought', '/school-of-thought', 'School of Thought'], ['rasem-badran', '/rasem-badran', 'Leadership'], ['people', '/people', 'People'], ['expertise', '/expertise', 'Expertise'], ['awards', '/awards', 'Awards'], ['work', '/work', 'Our Work'], ['journal', '/journal', 'News'], ['blogs', '/blogs', 'Blogs'], ['publications', '/publications', 'Publications'], ['careers', '/careers', 'Careers'], ['contact', '/contact', 'Contact']];
export const HOME_SECTIONS = ['rasem', 'disciplines', 'grandMosque', 'honours', 'standards', 'offices'];
export const pagesTo = (seo, focus) => PAGES.map(([id, path, title]) => clean({ _id: 'page-' + id, _type: 'page', title, path: path || '/', seoEn: seoTo(seo['/en' + path], focus), seoAr: seoTo(seo['/ar' + path], focus), sections: id === 'home' ? HOME_SECTIONS.map(name => ({ _key: name, _type: 'homeSection', name })) : undefined }));
/** the home sections in the editor's order; one added to the site later comes before the offices, which end the page */
export const sectionsFrom = d => { const L = (d?.sections ?? []).filter(s => HOME_SECTIONS.includes(s.name)), known = new Set(L.map(s => s.name)); if (!L.length) return HOME_SECTIONS; const o = L.filter(s => !s.hidden && s.name !== 'offices').map(s => s.name); return [...o, ...HOME_SECTIONS.filter(n => !known.has(n) && n !== 'offices'), 'offices']; };

/* ---------- lists put in order by hand ---------- */
export const orderTo = (type, docs) => ({ _id: 'order-' + type, _type: 'ordering', of: type, items: docs.map(d => ({ _key: d._id, _type: 'reference', _ref: d._id })) });

/* ---------- FAQ, and what Google and AI tools are told about the company ---------- */
const two = (n, v) => ({ [n + 'En']: v.en, [n + 'Ar']: v.ar }), both = (d, n) => ({ en: d[n + 'En'] ?? '', ar: d[n + 'Ar'] ?? '' });
export const faqTo = (F, focus) => clean({ _id: 'faq', _type: 'faq', arReady: F.arReady, ...two('heading', { en: plain(F.heading.en), ar: plain(F.heading.ar) }), ...two('intro', F.intro), items: F.items.map(i => K(clean({ _type: 'question', ...two('q', i.q), ...two('a', i.a), photo: i.photo }))), photos: Object.entries(F.photos).map(([k, p]) => ({ _key: k, _type: 'faqPhoto', name: k, photo: photo(p.src, focus), ...two('credit', p.credit) })), ...two('title', F.title), ...two('description', F.description), share: photo(F.share, focus) });
export const faqFrom = (d, src = p => p?.path ?? '') => ({ arReady: !!d.arReady, title: both(d, 'title'), description: both(d, 'description'), share: d.share ? src(d.share) : '', heading: { en: html(d.headingEn ?? ''), ar: html(d.headingAr ?? '') }, intro: both(d, 'intro'), photos: Object.fromEntries((d.photos ?? []).filter(p => p.name && p.photo).map(p => [p.name, { src: src(p.photo), credit: both(p, 'credit') }])), items: (d.items ?? []).filter(i => i.qEn || i.qAr).map(i => clean({ q: both(i, 'q'), a: both(i, 'a'), photo: i.photo })) });
export const companyTo = C => { const { _, description, offices, ...r } = C; return clean({ _id: 'company', _type: 'company', ...r, ...two('description', description), offices: offices.map(({ geo, hours, ...o }) => ({ _key: o.id, _type: 'office', ...o, place: { _type: 'geopoint', lat: geo[0], lng: geo[1] }, opens: hours[0], closes: hours[1] })) }); };
export const companyFrom = (d, base) => ({ ...base, ...Object.fromEntries(Object.keys(base).filter(k => k in d && !['_', 'description', 'offices'].includes(k)).map(k => [k, d[k]])), region: d.region, description: both(d, 'description'), offices: (d.offices ?? []).filter(o => o.city).map(({ _key, _type, place, opens, closes, ...o }) => clean({ zip: '', street: '', co: '', tel: '', email: '', name: base.legalName, days: [], ...o, id: o.id ?? _key, geo: [place?.lat ?? 0, place?.lng ?? 0], hours: [opens ?? '08:00', closes ?? '17:00'] })) });

/* ---------- projects ---------- */
const facts = f => f?.map(([label, value]) => K({ _type: 'fact', label, value }));
/* what is still empty is not shown to visitors; `keep` (the editor's own view) keeps it, with its key, so that it can be filled in */
const said = v => (typeof v === 'string' ? v.trim() : v) ? true : false;
const unfacts = (f, keep) => (f ?? []).filter(x => keep || said(x.value)).map(x => [x.label ?? '', x.value ?? '', ...(keep ? [x._key] : [])]);
const sections = a => a?.map(([title, ps]) => K({ _type: 'section', title, body: ps.map(t => K(Array.isArray(t) ? { _type: 'bullets', items: t } : { _type: 'para', text: t })) }));
const wrote = s => (s.body ?? []).some(b => (b._type === 'bullets' ? (b.items ?? []).some(said) : said(b.text)));
const unsections = (a, keep) => (a ?? []).filter(s => keep || wrote(s)).map(s => [s.title ?? '', wrote(s) ? s.body.map(b => (b._type === 'bullets' ? b.items ?? [] : b.text ?? '')) : [], ...(keep || s.photos ? [s.align ?? '', s.photos ?? ''] : s.align ? [s.align] : []), ...(keep ? [s._key] : [])]);
const obj = o => o && Object.entries(o).map(([label, value]) => K({ _type: 'fact', label, value }));
const unobj = a => Object.fromEntries((a ?? []).map(x => [x.label, x.value]));

/* case study blocks. Tuples become named fields; [json name, editor name] */
const TUP = { imgs: ['photo', 'cap'], cards: ['h', 'sub', 'x', 'photo'], tl: ['year', 'h', 'x', 'source', 'phase'] };
const PH = new Set(['img', 'portrait', 'photo']);   // fields holding a photo path
const blockTo = (b, focus) => {
  const { t, ...r } = b, o = K({ _type: 'cb_' + t });
  for (const [k, v] of Object.entries(r)) {
    if (k === 'items') o.items = v.map(it => {
      if (typeof it === 'string') return K({ _type: 'line', text: it });
      const e = Array.isArray(it) ? Object.fromEntries(it.map((x, i) => [TUP[t]?.[i] ?? 'f' + i, x])) : { ...it };
      const n = Array.isArray(it) ? it.length : undefined;
      for (const q of Object.keys(e)) if (PH.has(q) && isImg(e[q])) e[q] = photo(e[q], focus);
      return K(clean({ _type: 'item', n, ...e }));
    });
    else if (k === 'side') o.side = { _type: 'sidePhoto', photo: photo(v[0], focus), cap: v[1] };
    else if (isImg(v)) o[k === 'src' ? 'photo' : k] = photo(v, focus);
    else o[k] = typeof v === 'number' ? (k === 'mw' ? v : !!v) : v;
  }
  return o;
};
const blockFrom = (d, src) => {
  const t = d._type.slice(3), o = { t };
  for (const [k, v] of Object.entries(d)) {
    if (k === '_type' || k === '_key') continue;
    if (k === 'items') o.items = (v ?? []).map(it => {
      if (it._type === 'line') return it.text ?? '';
      const { _type, _key, n, ...e } = it;
      for (const q of Object.keys(e)) if (e[q]?._type === 'photo') e[q] = src(e[q]);
      if (!TUP[t]) return e;
      return TUP[t].slice(0, n ?? TUP[t].length).map(f => e[f] ?? '');
    });
    else if (k === 'side') o.side = [src(v.photo), v.cap ?? ''];
    else if (v?._type === 'photo') o[k === 'photo' ? 'src' : k] = src(v);
    else o[k] = typeof v === 'boolean' ? (v ? 1 : 0) : v;
  }
  return o;
};
export const caseTo = (c, focus) => clean({ _type: 'caseStudy', ...c, bar: c.bar ? true : undefined, award: c.award && { _type: 'caseAward', year: c.award[0], name: c.award[1] }, hero: photo(c.hero, focus), emblem: c.emblem && photo(c.emblem, focus), blocks: c.blocks.map(b => blockTo(b, focus)) });
/* a part of a case study with nothing in it yet */
const hollow = b => {
  if (b.t === 'img' || b.t === 'draw') return !b.src; if (b.t === 'split' || b.t === 'iq') return !b.x && !b.img; if (b.t === 'sec') return !b.h; if (b.t === 'act') return !b.name;
  if (['imgs', 'cards', 'rows', 'feat', 'tl', 'seq', 'legend'].includes(b.t)) return !b.img && !b.big && !(b.items ?? []).some(it => (typeof it === 'string' ? it : Object.values(it).some(said)));
  return !b.x;
};
export const caseFrom = (d, src = p => p?.path ?? '', keep = false) => { const { _type, blocks, hero, emblem, award, ...r } = d;
  return clean({ tag: '', sub: '', statement: '', ar: '', ...r, meta: r.meta ?? [], bar: r.bar ? 1 : undefined, award: award && [award.year ?? '', award.name ?? ''], hero: src(hero), emblem: emblem && src(emblem), blocks: (blocks ?? []).map(b => ({ ...blockFrom(b, src), ...(keep ? { _k: b._key } : {}) })).filter(b => keep || !hollow(b)).map(b => (keep || b.t !== 'imgs' ? b : { ...b, items: b.items.filter(it => it[0]) })) }); };

export function projectsTo({ work, tx, ar, cases, FACTS, PAR, focus, seo = {} }) {
  return work.p.map((p, i) => clean({
    _id: 'project-' + p.s, _type: 'project', order: i, slug: { _type: 'slug', current: p.s }, nameEn: p.n, nameAr: ar[p.s]?.t, cardAr: PAR[p.s], sectors: p.c, oldUrl: p.src,
    photos: p.img?.map(x => K(photo(x, focus))), highlighted: p.hq ? true : undefined, isNew: p.new ? true : undefined,
    basicFacts: obj(p.f), intro: p.d, cardFacts: obj(FACTS[p.s]),
    factsEn: facts(tx[p.s]?.f), sectionsEn: sections(tx[p.s]?.a), factsAr: facts(ar[p.s]?.f), sectionsAr: sections(ar[p.s]?.a),
    layout: cases[p.s] ? 'case' : 'standard', caseStudy: cases[p.s] && caseTo(cases[p.s], focus),
    seoEn: seoTo(seo['/en/work/' + p.s], focus), seoAr: seoTo(seo['/ar/work/' + p.s], focus),
  }));
}
export function projectsFrom(docs, cats, src = p => p?.path ?? '', keep = false) {
  const out = { work: { cats, p: [] }, tx: {}, ar: {}, cases: {}, FACTS: {}, PAR: {} };
  for (const d of [...docs].sort((a, b) => a.order - b.order)) {
    const s = d.slug.current;
    out.work.p.push(clean({ n: d.nameEn, s, c: d.sectors ?? [], src: d.oldUrl, img: d.photos?.map(p => src(p)).filter(Boolean), hq: d.highlighted ? 1 : undefined, new: d.isNew ? 1 : undefined, f: d.basicFacts && unobj(d.basicFacts), d: d.intro, ...(keep ? { id: d._id.replace(/^drafts\./, ''), fresh: /^project-/.test(d._id.replace(/^drafts\./, '')) ? undefined : 1 } : {}) }));
    if (d.factsEn || d.sectionsEn) out.tx[s] = { f: unfacts(d.factsEn, keep), a: unsections(d.sectionsEn, keep) };
    const f = unfacts(d.factsAr, keep), a = unsections(d.sectionsAr, keep);
    if (f.length || a.length) out.ar[s] = clean({ t: d.nameAr, f, a }); else if (d.nameAr && !d.cardAr) out.PAR[s] = [d.nameAr];
    if (d.cardFacts) out.FACTS[s] = unobj(d.cardFacts);
    if (d.cardAr) out.PAR[s] = d.cardAr;
    if (d.layout === 'case' && (keep || d.caseStudy?.hero)) out.cases[s] = caseFrom({ ...d.caseStudy, title: d.caseStudy?.title || d.nameEn }, src, keep);
  }
  return out;
}

/* ---------- awards ---------- */
export const awardsTo = (a, focus) => a.items.map((x, i) => clean({ _id: 'award-' + String(i + 1).padStart(3, '0'), _type: 'award', order: i, year: x.year, titleEn: x.title.en, titleAr: x.title.ar, byEn: x.by.en, byAr: x.by.ar, photo: x.img && photo(x.img, focus), show: x.fit, projects: x.p?.map(s => K({ _type: 'reference', _ref: 'project-' + s })), oldPath: x.old }));
export const awardsFrom = (docs, src = p => p?.path ?? '', slugOf = id => id.slice(8)) => [...docs].sort((a, b) => a.order - b.order).map(d => clean({ year: d.year, old: d.oldPath, title: { en: d.titleEn, ar: d.titleAr ?? d.titleEn }, by: { en: d.byEn ?? '', ar: d.byAr ?? d.byEn ?? '' }, img: (d.photo && src(d.photo)) || undefined, fit: d.show, p: d.projects?.map(r => slugOf(r._ref)).filter(Boolean) }));

/* ---------- clients: name, link and logo (some have a logo of their own for the Arabic page) ---------- */
export const clientsTo = (C, focus) => C.clients.map((x, i) => clean({ _id: 'client-' + x.id, _type: 'client', order: i, nameEn: x.en, nameAr: x.ar, url: x.url, logo: photo(`/img/clients/${x.id}.webp`, focus), logoAr: x.arLogo ? photo(`/img/clients/${x.id}-ar.webp`, focus) : undefined }));
export const clientsFrom = (docs, src = p => p?.path ?? '') => [...docs].sort((a, b) => a.order - b.order).map(d => clean({ id: d._id.replace(/^client-/, ''), en: d.nameEn, ar: d.nameAr ?? d.nameEn, url: d.url ?? '', logo: src(d.logo), logoAr: d.logoAr?.path ? src(d.logoAr) : undefined })).filter(c => c.logo);

/* ---------- people: the English and Arabic lists hold the same person at the same place ---------- */
export const peopleTo = (P, focus) => P.en.map((e, i) => { const a = P.ar[i]; return clean({ _id: 'person-' + String(i + 1).padStart(3, '0'), _type: 'person', order: i, nameEn: e.n, nameAr: a.n, roleEn: e.t, roleAr: a.t, office: e.s, officeEn: e.sl, officeAr: a.sl, group: e.g, photo: e.img && photo(e.img, focus), noPhoto: !!e.ph }); });
export const peopleFrom = (docs, src = p => p?.path ?? '') => { const s = [...docs].sort((a, b) => a.order - b.order), one = L => d => clean({ n: d['name' + L] ?? d.nameEn, t: d['role' + L] ?? d.roleEn ?? '', s: d.office, sl: d['office' + L] ?? d.officeEn ?? d.office, g: d.group, img: (d.photo && src(d.photo)) || 'img/people/placeholder.webp', ph: !!d.noPhoto || !d.photo }); return { en: s.map(one('En')), ar: s.map(one('Ar')) }; };

/* newest first; on the same day, the order they came in */
const newest = (a, b) => (b.date ?? '').localeCompare(a.date ?? '') || a.order - b.order;
const count = body => (body ?? []).flatMap(b => b.children ?? []).map(c => c.text ?? '').join(' ').split(/\s+/).filter(Boolean).length;

/* ---------- news and blogs (one document per language), publications, jobs ---------- */
export const postsTo = (I, focus, seo = {}) => ['en', 'ar'].flatMap(l => I[l].map((x, i) => clean({ _id: `post-${l}-${String(i + 1).padStart(3, '0')}`, _type: 'post', language: l, order: i, kind: x.k, title: x.t, slug: { _type: 'slug', current: x.s }, date: x.d, excerpt: x.x, cover: x.i ? photo(x.i, focus) : undefined, body: fromHTML(x.h).blocks, words: x.w, oldUrl: x.u, pairWith: x.bf, pdf: x.pdf, seo: seoTo(seo[`/${l}/post/${x.s}`], focus) })));
export const postsFrom = (docs, src = p => p?.path ?? '') => { const one = l => docs.filter(d => d.language === l).sort(newest).map(d => clean({ s: d.slug.current, d: d.date, t: d.title, x: d.excerpt ?? '', h: toHTML(d.body, src), i: (d.cover && src(d.cover)) || undefined, w: d.words ?? count(d.body), u: d.oldUrl, k: d.kind, pdf: d.pdf, bf: d.pairWith, al: d.align || undefined })); return { en: one('en'), ar: one('ar') }; };
export const jobsTo = (C, focus, seo = {}) => C.jobs.map((x, i) => clean({ _id: 'job-' + String(i + 1).padStart(3, '0'), _type: 'job', order: i, title: x.t, slug: { _type: 'slug', current: x.s }, date: x.d, code: x.c, city: x.city, country: x.co, body: fromHTML(x.h).blocks, seoEn: seoTo(seo['/en/careers/' + x.s], focus), seoAr: seoTo(seo['/ar/careers/' + x.s], focus) }));
export const jobsFrom = docs => ({ jobs: [...docs].sort(newest).map(d => ({ s: d.slug.current, d: d.date ?? '', t: d.title, c: d.code ?? '', city: d.city ?? '', co: d.country ?? '', h: toHTML(d.body) })) });
export const pubsTo = (P, focus) => P.en.map((e, i) => { const a = P.ar[i]; return { _id: 'book-' + (i + 1), _type: 'book', order: i, cover: photo(P.cov[i], focus), titleEn: e.t, titleAr: a.t, byEn: e.by, byAr: a.by, textEn: e.p, textAr: a.p, linkEn: e.u, linkAr: a.u, buttonEn: e.btn, buttonAr: a.btn }; });
export const pubsFrom = (docs, src = p => p?.path ?? '') => { const s = [...docs].sort((a, b) => a.order - b.order), o = L => s.map(d => ({ t: d['title' + L] ?? d.titleEn, by: d['by' + L] ?? d.byEn ?? '', p: d['text' + L] ?? d.textEn ?? [], u: d['link' + L] ?? d.linkEn ?? '', btn: d['button' + L] ?? d.buttonEn ?? '' })); return { en: o('En'), ar: o('Ar'), cov: s.map(d => src(d.cover)) }; };
