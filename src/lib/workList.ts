/* The projects explorer's lists, as the prototype built them (reference/app.js V.projects).
   Pure functions over a slim list, so the server sends the first view as HTML and the browser
   rebuilds the same markup when a visitor filters, searches or switches view. */
import type { Focus } from './cover';
import { ghost } from './ghost';
export type Item = { s: string; n: string; N: string; c: string[]; img?: string; hq?: number; nw?: boolean; loc: string; /* a new project without photos, shown only in the editor */ add?: string };
/* film: the header photo(s), in order (content/work-film.json): a photo and the name shown under Now showing.
   sky: [right, bottom] of the open sky in the photo (0-1); the title and intro are kept inside it */
export type WorkData = { tx?: Record<string, string>; ar: boolean; l: string; cats: [string, string][]; covers?: Record<string, string>; film: { img: string; N: string; f?: Focus; sky?: [number, number] }[]; p: Item[] };

const pad = (n: number) => String(n).padStart(2, '0');
const attr = (t: string) => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const T = (d: WorkData, en: string, ar: string) => d.tx?.[d.ar ? ar : en] ?? (d.ar ? ar : en);
export const catL = (d: WorkData, c: string) => d.cats.find(x => x[0] === c)?.[1] || '';
const href = (d: WorkData, s: string) => `/${d.l}/work/${s}`;

/** the wordings above and below, given to the browser with the list (the editor can change them) */
export const LIST_TEXTS: [string, string][] = [['All <em>work.</em>', '<em>جميع الأعمال.</em>'], ['All work', 'جميع الأعمال'], ['New', 'جديد'], ['Sector', 'قطاع'], ['Sectors', 'القطاعات'],
  ['project', 'مشروع'], ['projects', 'مشروع'], ['more project without photographs yet, see them all in the', 'مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في'], ['more projects without photographs yet, see them all in the', 'مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في'], ['Index', 'الفهرس'],
  ['No projects match.', 'No projects match.'], ['Photographs', 'Photographs'], ['No photographs yet', 'No photographs yet']];

export const counts = (d: WorkData) => { const o: Record<string, number> = {}; d.p.forEach(p => p.c.forEach(c => { o[c] = (o[c] || 0) + 1; })); return o; };

/* only the first photo loads with the page; each next one is fetched while the one before is showing */
/* the full-screen film keeps the original photos as they are (no resizing, no second compression) */
export const slidesHTML = (d: WorkData) => d.film.map((f, k) => `<img ${k ? 'data-src' : 'src'}="${f.img}" alt="">`).join('');

export const catsHTML = (d: WorkData) => {
  const n = counts(d), all = d.p;
  /* a sector's cover: the client's chosen photo (content/sector-covers.json), else its first highlighted project */
  const cover = (c: string) => { if (d.covers?.[c]) return d.covers[c]; const p = all.find(p => p.c[0] === c && p.hq) || all.find(p => p.c.includes(c) && p.hq) || all.find(p => p.c.includes(c) && p.img); return p?.img || ''; };
  return `<div class="lbl l">${T(d, 'Sectors', 'القطاعات')}</div><div class="sc-g">${d.cats.map(([k, l]) => `<button class="sc" data-c="${k}"><img src="${cover(k)}" alt="" loading="lazy"><span class="n">${n[k] || 0}</span><span class="t"><span>${T(d, 'Sector', 'قطاع')}</span><b>${l}</b></span></button>`).join('')}</div>`;
};

export const chipsHTML = (d: WorkData, cat = 'all') => {
  const n = counts(d);
  return `<button${cat === 'all' ? ' class="on"' : ''} data-c="all">${T(d, 'All work', 'جميع الأعمال')}<sup>${d.p.length}</sup></button>` + d.cats.map(([k, l]) => `<button${cat === k ? ' class="on"' : ''} data-c="${k}">${l}<sup>${n[k] || 0}</sup></button>`).join('');
};

const card = (d: WorkData, p: Item) => `<a class="pc2${p.add ? ' dao-e' : ''}" href="${href(d, p.s)}"><span class="im">${p.add ? ghost('Add its photos', p.add, 'photos', 'photos') : `<img src="${p.img}" alt="${attr(p.N)}" loading="lazy">`}<span class="k">${catL(d, p.c[0])}</span>${p.nw ? `<span class="nw">${T(d, 'New', 'جديد')}</span>` : ''}</span><b>${p.N}</b><small>${[p.loc, catL(d, p.c[0])].filter(Boolean).join(' · ')}</small></a>`;

/* the explorer's title, count and list for a sector, view (g gallery, i index) and search */
export const listHTML = (d: WorkData, cat: string, view: string, q: string) => {
  const ql = q.trim().toLowerCase();
  const list = d.p.filter(p => (cat === 'all' || p.c.includes(cat)) && (!ql || p.n.toLowerCase().includes(ql) || p.N.includes(q.trim())));
  const title = cat === 'all' ? T(d, 'All <em>work.</em>', '<em>جميع الأعمال.</em>') : catL(d, cat).replace(' & ', ' &amp; ');
  const count = `${list.length} ${list.length === 1 ? T(d, 'project', 'مشروع') : T(d, 'projects', 'مشروع')}`;
  let out: string;
  if (view === 'g') {
    const g = list.filter(p => p.img || p.add).sort((a, b) => (b.hq || 0) - (a.hq || 0)), rest = list.length - g.length;
    out = `<div class="wg">${g.map(p => card(d, p)).join('')}${rest ? `<p class="wg-more">${rest} ${rest > 1 ? T(d, 'more projects without photographs yet, see them all in the', 'مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في') : T(d, 'more project without photographs yet, see them all in the', 'مشروعًا آخر بلا صور حتى الآن، تجدها جميعًا في')} <button class="lnk" data-go="i" style="display:inline-flex">${T(d, 'Index', 'الفهرس')} <i></i></button></p>` : ''}${!list.length ? `<p class="wg-more">${T(d, 'No projects match.', 'No projects match.')}</p>` : ''}</div>`;
  } else {
    const groups = cat === 'all' ? d.cats.map(c => c[0]) : [cat]; let n = 0; const seen = new Set<string>();
    out = `<ul class="wi">${groups.map(gc => { const ps = list.filter(p => p.c.includes(gc) && (cat !== 'all' || (!seen.has(p.s) && !!seen.add(p.s)))); if (!ps.length) return '';
      return `<li class="g"><b>${catL(d, gc)}</b><span>${ps.length}</span></li>` + ps.map(p => `<li><a href="${href(d, p.s)}" data-img="${p.img || ''}"><span class="no">${pad(++n)}</span><span class="nm">${p.N}</span><span class="cg">${p.c.map(c => catL(d, c)).join(' · ')}</span><span class="dt${p.img ? ' y' : ''}" title="${p.img ? T(d, 'Photographs', 'Photographs') : T(d, 'No photographs yet', 'No photographs yet')}"></span></a></li>`).join(''); }).join('')}</ul>`;
  }
  return { title, count, out };
};
