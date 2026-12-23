/* The texts and photos that sit in the pages' code, listed page by page for the editor.
   1. CMS_OFF=1 CMS_RECORD=<rec> next dev -p 3177   2. node record.mjs <rec> <built html folder> crawl.json   3. node fixed.mjs crawl.json fixed.ndjson */
import fs from 'node:fs';
import { pieces, plain } from '../../src/lib/cms/plain.mjs';
const PAGE = { site: 'Header, menu and footer (every page)', home: 'Home page: small labels', about: 'About: Who we are', 'rasem-badran': 'About: Leadership', 'school-of-thought': 'About: School of Thought', expertise: 'Expertise page', people: 'People page', awards: 'Awards page', work: 'Our Work page', 'work/*': 'Project pages: labels and buttons', journal: 'News page and articles', blogs: 'Blogs page', publications: 'Publications page', careers: 'Careers page and job form', contact: 'Contact page' };
const id = g => 'copy-fixed-' + g.replace('/*', '-page').replace('rasem-badran', 'leadership');
const crawl = JSON.parse(fs.readFileSync(process.argv[2])), assets = JSON.parse(fs.readFileSync(new URL('../../content/cms-assets.json', import.meta.url))), focus = JSON.parse(fs.readFileSync(new URL('../../content/focus.json', import.meta.url)));
const group = u => { const p = u.split('/'); return p.length === 1 ? 'home' : p.length === 2 ? p[1] : p[1] + '/*'; };
const T = new Map(), P = new Map();
for (const { u, b } of crawl) for (const x of b) { const M = 'path' in x ? P : T, k = 'path' in x ? x.path : x.en + '\0' + x.ar; (M.get(k) ?? M.set(k, new Set()).get(k)).add(group(u)); }
const all = new Set(crawl.map(x => group(x.u))).size;
/* a text used on several kinds of page is listed with the first of them; one used nearly everywhere with the header and footer */
const home = s => { if (s.size >= all - 1) return 'site'; const g = [...s].map(x => ({ 'post/*': 'journal', 'careers/*': 'careers' })[x] ?? x); return g.length > 4 ? 'site' : ['work/*', 'careers', 'contact', 'journal', ...Object.keys(PAGE)].find(k => g.includes(k)); };
let n = 0; const key = () => 'k' + (++n).toString(36).padStart(4, '0'), docs = {}, doc = g => (docs[g] ??= { _id: id(g), _type: 'pageCopy', title: PAGE[g], fixed: true, texts: [], photos: [] });
const say = s => s.replace(/&amp;/g, '&').trim(), wordy = s => /[\p{L}\p{N}]/u.test(s), arabic = s => /[\u0600-\u06ff]/.test(s);
const seen = new Set(), add = (g, x) => { const k = x.key + '\0' + (x.keyAr ?? ''); if (seen.has(k)) return; seen.add(k); doc(g).texts.push({ _type: 'copy', _key: key(), ...x }); };
for (const [k, s] of T) {
  const [en, ar] = k.split('\0'), g = home(s), a = plain(en), b = plain(ar);
  const one = (t, label) => wordy(t) && add(g, { key: t, label, single: t });
  if (a !== null && b !== null) {
    if (a === b) one(a, arabic(a) ? 'Arabic page' : 'Both languages');
    else if (wordy(a) || wordy(b)) add(g, { key: a, keyAr: b, label: 'English and Arabic', en: a, ar: b });
  } else {
    const x = pieces(en).filter((_, i) => i % 2 === 0).map(say), y = pieces(ar).filter((_, i) => i % 2 === 0).map(say);
    if (x.length === y.length) x.forEach((t, i) => { if (t === y[i]) one(t, 'Both languages'); else if (wordy(t) && wordy(y[i])) add(g, { key: t, keyAr: y[i], label: 'English and Arabic', en: t, ar: y[i] }); else { one(t, 'English page'); one(y[i], 'Arabic page'); } });
    else { x.forEach(t => one(t, 'English page')); y.forEach(t => one(t, 'Arabic page')); }
  }
}
const todo = [];
for (const [path, s] of P) {
  const k = path.replace(/^\//, ''), f = focus[k]; if (!assets[k]) todo.push(k);
  const photo = { _type: 'photo', path, ...(assets[k] ? { asset: { _type: 'reference', _ref: assets[k] } } : {}), ...(f ? { hotspot: { _type: 'sanity.imageHotspot', x: f[0], y: f[1], width: .3, height: .3 }, ...(f[2] === undefined ? {} : { roofTop: f[2] }) } : {}) };
  const d = doc(home(s)); if (!d.photos.some(x => x.key === path)) d.photos.push({ _type: 'slot', _key: key(), key: path, label: k.replace(/^img\/sk\/ic\/(.*)\.svg$/, 'Service drawing: $1').replace(/^img\/sk\/sc\/(.*)\.svg$/, 'Service scene: $1').replace(/^img\/|\.\w+$/g, '').replace(/[-/]/g, ' '), photo });
}
if (todo.length) { fs.writeFileSync('missing-photos.json', JSON.stringify(todo)); console.log('photos to upload first', todo.length); }
fs.writeFileSync(process.argv[3], Object.values(docs).map(d => JSON.stringify(d)).join('\n'));
for (const d of Object.values(docs)) console.log(d._id, d.texts.length, 'texts', d.photos.length, 'photos');
