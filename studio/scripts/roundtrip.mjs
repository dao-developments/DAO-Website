import fs from 'fs'; import { isDeepStrictEqual as eq } from 'util';
import { same } from '../../src/lib/cms/richtext.mjs';
import * as C from '../../src/lib/cms/convert.mjs';
const r = f => JSON.parse(fs.readFileSync(`../content/${f}.json`, 'utf8'));
const focus = r('focus'), work = r('work'), tx = r('work-tx'), ar = r('work-ar'), cs = r('cases'), D = r('prototype-data'), aw = r('awards'), seo = r('seo').old;
const diff = (a, b, p = '') => { if (eq(a, b)) return []; if (a && b && typeof a == 'object' && typeof b == 'object') return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap(k => diff(a[k], b[k], p + '/' + k)); return [`${p}: ${JSON.stringify(a)?.slice(0, 80)} -> ${JSON.stringify(b)?.slice(0, 80)}`]; };
let bad = 0; const check = (n, a, b) => { const d = diff(a, b); bad += d.length; console.log(d.length ? 'DIFF' : 'same', n, d.length || '', d.slice(0, 6).join('\n     ')); };
const slugs = new Set(work.p.map(p => p.s));
for (const [n, o] of [['FACTS', D.FACTS], ['PAR', D.PAR], ['cases', cs.cases]]) { const x = Object.keys(o).filter(k => !slugs.has(k)); if (x.length) console.log('NOTE', n, 'entries without a project (kept in the base file):', x.join(', ')); }
const pick = o => Object.fromEntries(Object.entries(o).filter(([k]) => slugs.has(k)));
const docs = C.projectsTo({ work, tx, ar, cases: cs.cases, FACTS: D.FACTS, PAR: D.PAR, focus, seo }), b = C.projectsFrom(docs, work.cats);
check('projects', work.p, b.work.p); check('english stories', tx, b.tx); check('arabic stories', ar, b.ar); check('case studies', pick(cs.cases), b.cases); check('FACTS', pick(D.FACTS), b.FACTS); check('PAR', pick(D.PAR), b.PAR);
const ad = C.awardsTo(aw, focus); check('awards', aw.items, C.awardsFrom(ad));
const pd = C.peopleTo(D.PEOPLE, focus); check('people', D.PEOPLE, C.peopleFrom(pd));
const I = r('insights'), J = r('careers'), post = C.postsTo(I, focus, seo), jd = C.jobsTo(J, focus, seo), bd = C.pubsTo(I.pub, focus);
const noH = o => o.map(({ h, ...x }) => x), body = (n, a, b) => { const k = a.filter((x, i) => !same(x.h, b[i].h)).length; bad += k; console.log(k ? 'DIFF' : 'same', n, 'bodies', a.length, k || ''); };
const pb = C.postsFrom(post), jb = C.jobsFrom(jd); for (const l of ['en', 'ar']) { check('news and blogs ' + l, noH(I[l]), noH(pb[l])); body(l, I[l], pb[l]); } check('jobs', noH(J.jobs), noH(jb.jobs)); body('jobs', J.jobs, jb.jobs); check('publications', I.pub, C.pubsFrom(bd));
const pages = [];
const cl = r('clients'), cd = C.clientsTo(cl, focus); check('clients', cl.clients.map(({ arLogo, ...c }) => ({ ...c, logo: `/img/clients/${c.id}.webp`, ...(arLogo ? { logoAr: `/img/clients/${c.id}-ar.webp` } : {}) })), C.clientsFrom(cd));
const F = r('faq'), fd = C.faqTo(F, focus), co = r('company'), cod = C.companyTo(co), pg = C.pagesTo(seo, focus); { const { _, ...x } = F; check('FAQ', x, C.faqFrom(fd)); check('company', co, C.companyFrom(cod, co)); }
{ const tag = {}, put = (u, d) => { if (d) tag[u] = C.seoFrom(d); }; docs.forEach(d => { put('/en/work/' + d.slug.current, d.seoEn); put('/ar/work/' + d.slug.current, d.seoAr); }); post.forEach(d => put(`/${d.language}/post/${d.slug.current}`, d.seo)); jd.forEach(d => { put('/en/careers/' + d.slug.current, d.seoEn); put('/ar/careers/' + d.slug.current, d.seoAr); }); pg.forEach(d => { const p = d.path === '/' ? '' : d.path; put('/en' + p, d.seoEn); put('/ar' + p, d.seoAr); });
  const old = Object.fromEntries(Object.entries(seo).filter(([k]) => k !== '_').map(([k, { from, new: n, ...e }]) => [k, e])); check('search and sharing tags', old, tag); }
const od = [['project', docs], ['award', ad], ['person', pd], ['client', C.clientsTo(r('clients'), focus)], ['book', bd]].map(([t, d]) => C.orderTo(t, d));
for (const f of ['home', 'services']) { const j = r(f), x = C.flatten(j, focus); pages.push({ _id: 'copy-' + f, _type: 'pageCopy', title: f, ...x }); check(`${f} (${x.texts.length} texts, ${x.photos.length} photos)`, j, C.overlay(j, pages.at(-1)));
  // editing really lands: change every text and photo, all must differ
  const m = structuredClone(pages.at(-1)); m.texts.forEach(t => { for (const q of ['en', 'ar', 'single']) if (t[q] !== undefined) t[q] = "XX"; }); m.photos.forEach(t => { t.photo.path = "XX"; });
  const hit = (JSON.stringify(C.overlay(j, m)).match(/XX/g) || []).length, want = pages.at(-1).texts.reduce((n, t) => n + (t.single !== undefined ? +(!/^\[[^\]]*\]$/.test(t.key) || typeof JSON.parse(t.key).reduce((o, k) => o?.[k], j) !== 'number') : (t.en !== undefined) + (t.ar !== undefined)), 0) + m.photos.length; if (hit !== want) { bad++; console.log('DIFF edits', f, hit, 'of', want); } }
const all = [...docs, ...ad, ...pd, ...post, ...jd, ...bd, ...cd, ...pages, ...pg, ...od, fd, cod], A = new Set(), at = (v, p) => { if (Array.isArray(v)) { A.add(p + '|array'); v.forEach(x => { A.add(p + '[]|' + typeof x); at(x, p + '[]'); }); } else if (v && typeof v == 'object') { A.add(p + '|object'); for (const k in v) at(v[k], p + '.' + k); } else A.add(p + '|' + typeof v); };
all.forEach(d => at(d, '')); const ids = all.map(d => d._id); console.log('documents', all.length, 'unique ids', new Set(ids).size, 'bad ids', ids.filter(i => !/^[A-Za-z0-9._-]{1,128}$/.test(i)).length, 'attributes', A.size, 'of 2000');
fs.writeFileSync('import-preview.ndjson', all.map(d => JSON.stringify(d)).join('\n')); process.exit(bad ? 1 : 0);
