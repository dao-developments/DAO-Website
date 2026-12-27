/* Writes public/_redirects: one permanent (301) redirect for every URL in the old WordPress sitemaps
   (www.dao-badran.com and ar.dao-badran.com, saved in docs/seo/old-urls-en.txt and old-urls-ar.txt on 16 Dec 2026).
   Netlify applies these before the Next.js site, so each old link takes a single hop, with or without its
   trailing slash. Run `node scripts/build-redirects.mjs` after adding projects, posts or jobs, and commit the result.
   The full list, old to new, is printed to docs/seo/redirect-map.md for the client. */
import { readFileSync, writeFileSync } from 'node:fs';

const rd = f => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const W = JSON.parse(rd('content/work.json'));
const INS = JSON.parse(rd('content/insights.json'));
const JOBS = JSON.parse(rd('content/careers.json')).jobs;
const AW = JSON.parse(rd('content/awards.json')).items;
const WP = JSON.parse(rd('docs/seo/wp-redirects.json'));

const work = new Set(W.p.map(p => p.s));
const posts = { en: new Set(INS.en.map(x => x.s)), ar: new Set(INS.ar.map(x => x.s)) };
const blogs = { en: new Set(INS.en.filter(x => x.k === 'blog').map(x => x.s)), ar: new Set(INS.ar.filter(x => x.k === 'blog').map(x => x.s)) };
const jobs = new Set(JOBS.map(j => j.s));
const awards = new Set(AW.map(a => a.old));

/* old project pages whose slug differs on the new site (WordPress duplicates and Arabic slugs) */
const PROJ = {
  'the-national-center-for-records-archives': 'the-national-center-for-records-archives-2',
  'sami-headquarters-2': 'sami-headquarters',
  'مستشفى-البشير': 'al-bashir-hospital',
  'قصر-hic': 'hic-palace',
  'jumaira-gateway-project-description': 'jumaira-gateway',
  'master-plans-for-arbat-darbandikhan-said-sadq': 'arbat-darbandikhan-said-sadq',
  'nabatean-castle-petra': 'movenpick-nabatean-castle-hotel',
  'king-abdul-aziz-mosque-2': 'king-abdul-aziz-mosque',
  'sudais-villas': 'sudais-villa',
};
/* old Arabic-site posts whose slug differs here */
const POST = {
  'dr-rasem-badran-honored-with-the-career-prize': 'dr-rasem-badran-honored-with-the-career-prize-by-the-international-academy-of-architecture-iaa',
  'architecture-of-people-and-place': 'rasem-badran-architecture-of-people-and-place',
};
/* old sector pages: the new Our Work opens with the sector chosen (?cat=) */
const CAT = { 'city-district-planning': 'urban-planning' };
const PAGES = {
  '': '', blogs: 'blogs', expertise: 'expertise', 'school-of-thought': 'school-of-thought', work: 'work', 'projects-2': 'work',
  projects: 'work', 'projects/jordan': 'work', 'projects/ksa': 'work', 'projects/iraq': 'work', publications: 'publications',
  apply: 'careers', faq: 'faq', news: 'journal', 'who-we-are': 'about', 'awards-recognition': 'awards', careers: 'careers',
  leadership: 'rasem-badran', 'people-of-dao-badran': 'people', contact: 'contact', portfolio: 'work', locations: 'contact',
  'locations.kml': 'contact', 'post/locations': 'contact', about: 'about', jobs: 'careers',
  /* old post pages that were moved to projects (visits in the old site's statistics) */
  'post/copy-of-al-khore-mosque': 'work/al-khore-mosque', 'post/specialty-hospital-1': 'work/specialty-hospital', 'post/royal-commission-for-riyadh-city-rcrc': 'work', 'post/jobs': 'careers',
};

/** the new page for an old path (no leading or trailing slash), in language l */
function target(path, l) {
  const to = p => `/${l}${p ? '/' + p : ''}`;
  if (path in PAGES) return to(PAGES[path]);
  const seg = path.split('/'), last = seg[seg.length - 1];
  const head = seg.slice(0, -1).join('/');
  if (head === 'portfolio') { const s = PROJ[last] || last; return work.has(s) ? to('work/' + s) : null; }
  if (head === 'post/award') return awards.has(last) ? to('awards') : null;
  if (head === 'post/jobs') return to(jobs.has(last) ? 'careers/' + last : 'careers');
  if (head === 'post/job-location') return to('careers');
  if (head === 'post/locations' || head === 'locations') return to('contact');
  if (head === 'post/country') return to('work');
  if (head === 'post/service' || head === 'service') return to('expertise');
  if (head === 'post/portfolio-category') return to('work') + '?cat=' + (CAT[last] || last);
  if (head === 'post/category' || head === 'category') return to(last === 'news' ? 'journal' : 'blogs');
  /* posts: /post/<slug> on the English site, /<slug> on the Arabic one */
  if (head === 'post' || (l === 'ar' && seg.length === 1)) {
    if (POST[last]) return to('post/' + POST[last]);
    if (posts[l].has(last)) return to('post/' + last);
    if (posts.en.has(last)) return `/en/post/${last}`;
    return null;
  }
  return null;
}

/* posts on the old Arabic site with Arabic slugs: no copy with that slug here, so their list page */
const AR_ONLY = { 'دار-العمران-بيان-الدخل-الشامل-للسنة-ال': 'journal', 'محاضرة-غداء-مباشرة-من-معهد-المهندسين-ا': 'journal', 'لغة-الفراغات': 'blogs', 'rasem-badran-the-architect-who-dialogued-the-place': 'journal' };

const lines = [], map = [], missing = [];
const add = (from, to, l, old) => { lines.push(`${from}  ${to}  301`); map.push([old, to]); };
const enc = p => p.split('/').map(s => encodeURIComponent(s)).join('/');

lines.push('# Generated by scripts/build-redirects.mjs. Do not edit by hand.', '',
  '# Old Arabic site (ar.dao-badran.com must be added to this Netlify site as a domain alias).');
for (const u of rd('docs/seo/old-urls-ar.txt').split(/\s+/).filter(Boolean)) {
  const url = new URL(u); if (url.search) continue;
  const path = decodeURIComponent(url.pathname).replace(/^\/|\/$/g, '');
  const to = AR_ONLY[path] ? `/ar/${AR_ONLY[path]}` : target(path, 'ar');
  if (!to) { missing.push(u); continue; }
  add(`https://ar.dao-badran.com/${enc(path)}`, `https://www.dao-badran.com${to}`, 'ar', u);
}
/* the redirects the old sites had set in Yoast, followed to their new page */
const wpTo = (src, dst, l) => target(dst.replace(/\/$/, ''), l) || target(src, l);
const AR_URLS = new Set(map.map(m => m[0]));
for (const [src, dst] of WP.ar) {
  const to = wpTo(src, dst, 'ar'), u = `https://ar.dao-badran.com/${src}`;
  if (!to) { missing.push(u); continue; }
  if (!AR_URLS.has(u + '/')) add(`https://ar.dao-badran.com/${enc(src)}`, `https://www.dao-badran.com${to}`, 'ar', u);
}
lines.push('https://ar.dao-badran.com/*  https://www.dao-badran.com/ar  301', '', '# Old English site (www.dao-badran.com)');
for (const u of rd('docs/seo/old-urls-en.txt').split(/\s+/).filter(Boolean)) {
  const path = decodeURIComponent(new URL(u).pathname).replace(/^\/|\/$/g, '');
  if (path === '') continue; // the home page: next.config.ts sends / to /en
  const to = target(path, 'en');
  if (!to) { missing.push(u); continue; }
  add(`/${enc(path)}`, to, 'en', u);
}
for (const [src, dst] of WP.en) {
  const to = wpTo(src, dst, 'en') || ({ portfolio: '/en/work', 'post/jobs': '/en/careers', post: '/en/journal' })[src.split('/').slice(0, -1).join('/')];
  if (!to) { missing.push(src); continue; }
  add(`/${enc(src)}`, to, 'en', `https://www.dao-badran.com/${src}/`);
}
for (const src of ['about', 'post/copy-of-al-khore-mosque', 'post/specialty-hospital-1', 'post/royal-commission-for-riyadh-city-rcrc', 'portfolio/sudais-villas'])
  add(`/${src}`, target(src, 'en'), 'en', `https://www.dao-badran.com/${src}/`);
/* the financial statements, moved from WordPress uploads into public/docs */
for (const [src, to] of [['wp-content/uploads/2025/06/Financial-Audited-Statement-2022English-Version.pdf', '/docs/Financial-Audited-Statement-2022-English.pdf'],
  ['wp-content/uploads/2025/06/Financial-Statement-2023.pdf', '/docs/Financial-Statement-2023.pdf'], ['wp-content/uploads/2026/02/Financial-Statement-2024-Arabic.pdf', '/docs/Financial-Statement-2024-Arabic.pdf']])
  add(`/${src}`, to, 'en', `https://www.dao-badran.com/${src}`);
/* anything indexed that the sitemaps did not list */
lines.push('', '# Fallbacks for old pages not in the sitemaps',
  '/portfolio/*  /en/work  301', '/post/award/*  /en/awards  301', '/post/jobs/*  /en/careers  301', '/post/job-location/*  /en/careers  301',
  '/post/country/*  /en/work  301', '/post/service/*  /en/expertise  301', '/post/portfolio-category/*  /en/work  301',
  '/post/locations/*  /en/contact  301', '/post/job-type/*  /en/careers  301', '/jobs-2/*  /en/careers  301', '/jobs/*  /en/careers  301', '/post/category/*  /en/journal  301', '/post/*  /en/journal  301', '/feed/*  /en/journal  301');

lines.push('', '# The editor: every address under /admin that is not one of its files opens it (also next.config.ts).', '/admin  /admin/index.html  200', '/admin/*  /admin/index.html  200');

if (missing.length) { console.error('No new page for:\n' + missing.join('\n')); process.exit(1); }
writeFileSync(new URL('../public/_redirects', import.meta.url), lines.join('\n') + '\n');
writeFileSync(new URL('../docs/seo/redirect-map.md', import.meta.url),
  `# Old URL to new URL\n\nGenerated by scripts/build-redirects.mjs. ${map.length} old URLs, each with one permanent (301) redirect.\n\n| Old | New |\n|---|---|\n` +
  map.map(([o, n]) => `| ${decodeURIComponent(o)} | ${n} |`).join('\n') + '\n');
console.log(`${map.length} redirects written to public/_redirects`);
