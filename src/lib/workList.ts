/* The projects explorer's lists, as the prototype built them (reference/app.js V.projects).
   Pure functions over a slim list, so the server sends the first view as HTML and the browser
   rebuilds the same markup when a visitor filters, searches or switches view. */
export type Item = { s: string; n: string; N: string; c: string[]; img?: string; hq?: number; nw?: boolean; loc: string };
export type WorkData = { ar: boolean; l: string; cats: [string, string][]; p: Item[] };

const pad = (n: number) => String(n).padStart(2, '0');
/* sized copies from the site's image service (next/image, quality 75 as the home page's project photos) */
const opt = (src: string, w: number) => `/_next/image?url=${encodeURIComponent(src)}&amp;w=${w}&amp;q=75`;
const set = (src: string, ws: number[]) => ws.map(w => `${opt(src, w)} ${w}w`).join(', ');
const pic = (src: string, ws: number[], sizes: string) => `src="${opt(src, ws[1] ?? ws[0])}" srcset="${set(src, ws)}" sizes="${sizes}"`;
const attr = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const T = (d: WorkData, en: string, ar: string) => (d.ar ? ar : en);
export const catL = (d: WorkData, c: string) => d.cats.find(x => x[0] === c)?.[1] || '';
const href = (d: WorkData, s: string) => `/${d.l}/work/${s}`;

export const counts = (d: WorkData) => { const o: Record<string, number> = {}; d.p.forEach(p => p.c.forEach(c => { o[c] = (o[c] || 0) + 1; })); return o; };
export const hq = (d: WorkData) => d.p.filter(p => p.hq);

/* only the first cover loads with the page; each next one is fetched while the one before is showing */
/* the full-screen film keeps the original q90 photos (no second compression on full-screen pictures) */
export const slidesHTML = (d: WorkData) => hq(d).map((p, k) => `<img ${k ? 'data-src' : 'src'}="${p.img}" alt="">`).join('');

export const catsHTML = (d: WorkData) => {
  const n = counts(d), all = d.p;
  const cover = (c: string) => { const p = all.find(p => p.c[0] === c && p.hq) || all.find(p => p.c.includes(c) && p.hq) || all.find(p => p.c.includes(c) && p.img); return p?.img || ''; };
  return `<div class="lbl l">${T(d, 'Sectors', 'القطاعات')}</div><h2>${T(d, 'Fourteen ways <em>we build.</em>', 'أربعة عشر <em>مجالًا نبني فيه.</em>')}</h2><div class="sc-g">${d.cats.map(([k, l]) => `<button class="sc" data-c="${k}"><img ${pic(cover(k), [640, 828, 1080], '(max-width: 900px) 50vw, 25vw')} alt="" loading="lazy"><span class="n">${n[k] || 0}</span><span class="t"><span>${T(d, 'Sector', 'قطاع')}</span><b>${l}</b></span></button>`).join('')}</div>`;
};

export const chipsHTML = (d: WorkData, cat = 'all') => {
  const n = counts(d);
  return `<button${cat === 'all' ? ' class="on"' : ''} data-c="all">${T(d, 'All work', 'جميع الأعمال')}<sup>${d.p.length}</sup></button>` + d.cats.map(([k, l]) => `<button${cat === k ? ' class="on"' : ''} data-c="${k}">${l}<sup>${n[k] || 0}</sup></button>`).join('');
};

const card = (d: WorkData, p: Item) => `<a class="pc2" href="${href(d, p.s)}"><span class="im"><img ${pic(p.img!, [640, 828, 1080], '(max-width: 900px) 100vw, 33vw')} alt="${attr(p.N)}" loading="lazy"><span class="k">${catL(d, p.c[0])}</span>${p.nw ? `<span class="nw">${T(d, 'New', 'جديد')}</span>` : ''}</span><b>${p.N}</b><small>${[p.loc, catL(d, p.c[0])].filter(Boolean).join(' · ')}</small></a>`;

/* the explorer's title, count and list for a sector, view (g gallery, i index) and search */
export const listHTML = (d: WorkData, cat: string, view: string, q: string) => {
  const ql = q.trim().toLowerCase();
  const list = d.p.filter(p => (cat === 'all' || p.c.includes(cat)) && (!ql || p.n.toLowerCase().includes(ql) || p.N.includes(q.trim())));
  const title = cat === 'all' ? T(d, 'All <em>work.</em>', '<em>جميع الأعمال.</em>') : catL(d, cat).replace(' & ', ' &amp; ');
  const count = d.ar ? `${list.length} مشروع` : `${list.length} project${list.length === 1 ? '' : 's'}`;
  let out: string;
  if (view === 'g') {
    const g = list.filter(p => p.img).sort((a, b) => (b.hq || 0) - (a.hq || 0)), rest = list.length - g.length;
    out = `<div class="wg">${g.map(p => card(d, p)).join('')}${rest ? `<p class="wg-more">${d.ar ? `${rest} مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في <button class="lnk" data-go="i" style="display:inline-flex">الفهرس <i></i></button>` : `${rest} more project${rest > 1 ? 's' : ''} without photographs yet, see them all in the <button class="lnk" data-go="i" style="display:inline-flex">Index <i></i></button>`}</p>` : ''}${!list.length ? '<p class="wg-more">No projects match.</p>' : ''}</div>`;
  } else {
    const groups = cat === 'all' ? d.cats.map(c => c[0]) : [cat]; let n = 0; const seen = new Set<string>();
    out = `<ul class="wi">${groups.map(gc => { const ps = list.filter(p => p.c.includes(gc) && (cat !== 'all' || (!seen.has(p.s) && !!seen.add(p.s)))); if (!ps.length) return '';
      return `<li class="g"><b>${catL(d, gc)}</b><span>${ps.length}</span></li>` + ps.map(p => `<li><a href="${href(d, p.s)}" data-img="${p.img ? opt(p.img, 640) : ''}"><span class="no">${pad(++n)}</span><span class="nm">${p.N}</span><span class="cg">${p.c.map(c => catL(d, c)).join(' · ')}</span><span class="dt${p.img ? ' y' : ''}" title="${p.img ? 'Photographs' : 'No photographs yet'}"></span></a></li>`).join(''); }).join('')}</ul>`;
  }
  return { title, count, out };
};
