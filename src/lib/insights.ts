/* News, Blogs, Publications and the article reader, built as the prototype built them in the browser
   (reference/app.js "INSIGHTS"), once on the server per language. Wording, dates, images and links come from
   dao-badran.com / ar.dao-badran.com (content/insights.json). Pictures: content/insight-images.json maps each
   original path to its list size (th) and large size (xl), written by scripts/extract-insight-images.mjs. */
import { cms, once, tx } from './cms';
import { abs, isCdn } from './cms/photo';
import IMGS from '../../content/insight-images.json';
import type { Locale } from './i18n';

type Item = { s: string; d: string; t: string; x: string; h: string; i?: string; w: number; u: string; k: 'news' | 'blog'; bf?: string; pdf?: string; al?: string };
type Pub = { t: string; by: string; p: string[]; u: string; btn: string };
type Raw = { en: Item[]; ar: Item[]; pub: { en: Pub[]; ar: Pub[]; cov: string[] } };
const IM_ = IMGS as unknown as Record<string, [string | null, string | null]>;

export type Ins = { l: Locale; ar: boolean; all: Item[]; n: Item[]; b: Item[]; pub: Pub[]; cov: string[]; by: Record<string, Item> };
export const getIns = (l: Locale): Ins => once('ins-' + l, () => makeIns(l, cms().insights as unknown as Raw));
export const makeIns = (l: Locale, R: Raw): Ins => {
  const L = l === 'ar' ? R.ar : R.en, by: Record<string, Item> = {};
  L.forEach(x => { by[x.s] = x; });
  return { l, ar: l === 'ar', all: L, n: L.filter(x => x.k === 'news'), b: L.filter(x => x.k === 'blog'), pub: l === 'ar' ? R.pub.ar : R.pub.en, cov: R.pub.cov, by };
};

const pad = (n: number) => String(n).padStart(2, '0');
const MON = { en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'], ar: ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'] };
export const fdt = (I: { l: Locale }, d: string, noY?: boolean) => { if (!d) return ''; const [y, m, dd] = d.split('-'); return `${+dd} ${MON[I.l][+m - 1]}${noY ? '' : ' ' + y}`; };
const rmin = (I: Ins, w: number) => { const m = Math.max(1, Math.round(w / 200)); return I.ar ? `${m} ${m > 2 && m < 11 ? 'دقائق' : 'دقيقة'} قراءة` : `${m} min read`; };
const isAr = (s: string) => /[؀-ۿ]/.test((s || '').slice(0, 200));
export const dirA = (I: { ar: boolean }, s: string) => (!I.ar && isAr(s) ? ' dir="rtl" lang="ar"' : I.ar && !isAr(s) ? ' dir="ltr" lang="en"' : '');
const T = (I: { ar: boolean }, en: string, ar: string) => tx(en, ar, I.ar ? 'ar' : 'en');
const post = (I: Ins, s: string) => `/${I.l}/post/${s}`;
const docOnly = (x: Item) => !!x.pdf && !x.h.replace(/<[^>]+>/g, '').trim().replace(/Financial Statement 2023\.pdf|Download PDF/g, '').trim();
const iHref = (I: Ins, x: Item) => (docOnly(x) ? x.pdf! : post(I, x.s));
const iExt = (I: Ins, x: Item) => (/^http|\.pdf$/.test(iHref(I, x)) ? ' target="_blank" rel="noopener"' : '');
const IM = (p: string) => (isCdn(p) ? p.replace('w=3200', 'w=900') : abs(IM_[p]?.[0] || p));
const BIG = (p: string) => abs(IM_[p]?.[1] || IM_[p]?.[0] || p);
const thumb = (x: Item) => (x.i ? `<img src="${IM(x.i)}" alt="" loading="lazy">` : `<span class="nim">DAO</span>`);
/* blog cards fill a 5:4 box from the large file; a square cover carries its title at the top, so it is cut at the bottom only */
const TOP = new Set(['img/ins/dsc-2913-01-jpg-medium-2390.webp']);
const cover = (x: Item) => (x.i ? `<img src="${BIG(x.i)}" alt="" loading="lazy"${TOP.has(x.i) ? ' style="object-position:50% 0"' : ''}>` : `<span class="nim">DAO</span>`);
export const DOC = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h8l4 4v16H6z" fill="none" stroke="currentColor" stroke-width="1.2"/><path d="M14 2v4h4M9 12h6M9 15h6M9 18h4" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>`;

export const journalHTML = (I: Ins) => {
  const N = I.n; if (!N.length) return { meta: '', body: '' };
  const top = N.slice(0, 4), rest = N.slice(4), yrs = [...new Set(rest.map(x => x.d.slice(0, 4)))];
  const meta = `<b>${N.length}</b> ${T(I, 'stories', 'خبرًا')} · ${N[N.length - 1].d.slice(0, 4)} – ${N[0].d.slice(0, 4)}`;
  const row = (x: Item) => `<li><a href="${iHref(I, x)}"${iExt(I, x)}><span class="d">${fdt(I, x.d, true)}</span><div class="tx"><h4${dirA(I, x.t)}>${x.t}</h4>${x.x ? `<p${dirA(I, x.x)}>${x.x}</p>` : ''}${x.pdf ? `<span class="pdf">${DOC}${T(I, 'Download PDF', 'تحميل الملف')}</span>` : ''}</div><div class="th">${thumb(x)}</div></a></li>`;
  const body = `
  <section class="in-car" aria-roledescription="carousel" aria-label="${T(I, 'Latest news', 'آخر الأخبار')}" data-in>
  <div class="in-car-w"><div class="in-car-tr" id="inCar">${top.map((x, k) => `<a class="in-lead in-sl" href="${iHref(I, x)}"${iExt(I, x)} aria-label="${pad(k + 1)} / ${pad(top.length)}: ${x.t.replace(/<[^>]+>/g, '').replace(/"/g, '&quot;')}" draggable="false"><figure>${thumb(x).replace(' loading="lazy"', '')}</figure><div class="t"><span class="d">${fdt(I, x.d)} · ${rmin(I, x.w)}</span><h2${dirA(I, x.t)}>${x.t}</h2>${x.x ? `<p${dirA(I, x.x)}>${x.x}</p>` : ''}<span class="more">${T(I, 'Read story', 'اقرأ الخبر')}<i></i></span></div></a>`).join('')}</div><span class="in-car-pk" aria-hidden="true"></span></div>
  <div class="in-car-nav"><button type="button" class="pv" aria-label="${T(I, 'Previous', 'السابق')}"><i class="chv l"></i></button><span class="ct" dir="ltr"><b id="inCarN">01</b> / ${pad(top.length)}</span><button type="button" class="nx" aria-label="${T(I, 'Next', 'التالي')}"><i class="chv"></i></button><span class="hint">${T(I, 'Drag or use the arrows', 'اسحب أو استخدم الأسهم')}</span></div></section>
  <section class="in-ar"><div class="in-ar-h"><h2>${T(I, 'Archive', 'الأرشيف')}</h2><nav class="in-yrs" id="inYrs"><button class="on" data-y="">${T(I, 'All', 'الكل')}</button>${yrs.map(y => `<button data-y="${y}">${y}</button>`).join('')}</nav></div>
  ${yrs.map(y => `<div class="in-yr" data-y="${y}"><h3 class="yr">${y}</h3><ul class="in-l">${rest.filter(x => x.d.startsWith(y)).map(row).join('')}</ul></div>`).join('')}</section>`;
  return { meta, body };
};

export const blogsHTML = (I: Ins) => {
  const B = I.b, f = B[0]; if (!f) return { meta: '', body: '' };
  const meta = `<b>${B.length}</b> ${T(I, 'essays', 'مقالات')} · ${B[B.length - 1].d.slice(0, 4)} – ${B[0].d.slice(0, 4)}`;
  const body = `<a class="in-lead bl-f" href="${post(I, f.s)}" data-in><figure>${thumb(f)}</figure><div class="t"><span class="n">01</span><span class="d">${fdt(I, f.d)} · ${rmin(I, f.w)}</span><h2${dirA(I, f.t)}>${f.t}</h2><p${dirA(I, f.x)}>${f.x}</p><span class="more">${T(I, 'Read essay', 'اقرأ المقال')}<i></i></span></div></a>
  <div class="in-bg">${B.slice(1).map((x, i) => `<a href="${post(I, x.s)}" data-in><figure>${cover(x)}</figure><span class="n">${pad(i + 2)}</span><span class="d">${fdt(I, x.d)} · ${rmin(I, x.w)}</span><h3${dirA(I, x.t)}>${x.t}</h3><p${dirA(I, x.x)}>${x.x}</p></a>`).join('')}</div>`;
  return { meta, body };
};

export const pubsHTML = (I: Ins) => {
  const rel = I.all.find(x => /^discourse-between-heritage/.test(x.s));
  return I.pub.map((b, i) => `<section class="in-bk" data-in><figure class="cv"><img src="${IM(I.cov[i])}" alt="${b.t}" loading="lazy"></figure>
    <div class="tx"><span class="n">${pad(i + 1)}</span><div class="by">${b.by}</div><h2>${b.t}</h2>${b.p.map((p, k) => `<p${k ? '' : ' class="lead"'}>${p}</p>`).join('')}
    <div class="act"><a class="btn" href="${b.u}" target="_blank" rel="noopener">${b.btn}<i></i></a>${/dar-dokka/.test(b.u) && rel ? `<a class="rel" href="${post(I, rel.s)}"><small>${T(I, 'In the news', 'في الأخبار')}</small><span${dirA(I, rel.t)}>${rel.t}</span></a>` : ''}</div></div></section>`).join('');
};

/* the article reader; the prototype's paragraph clean-ups (split <br> runs, short bold lines as subheads) are done here */
export const postHTML = (I: Ins, slug: string) => {
  const x = I.by[slug], L = x.k === 'news' ? I.n : I.b, i = L.indexOf(x), pv = L[i - 1], nx = L[i + 1];
  const back = x.k === 'news' ? [`/${I.l}/journal`, T(I, 'All news', 'جميع الأخبار')] : [`/${I.l}/blogs`, T(I, 'All blogs', 'جميع المدونات')];
  const only = docOnly(x);
  let body = only ? `<a class="po-doc" href="${x.pdf}" target="_blank" rel="noopener">${DOC}<span><b${dirA(I, x.t)}>${x.t}</b><small>PDF</small></span><em>${T(I, 'Download PDF', 'تحميل الملف')}</em></a>`
    : x.h.replace(/src="(img\/ins\/[^"]+)"/g, (_m, p) => `src="${BIG(p)}"`);
  if (!only) {
    body = body.replace(/<p>([\s\S]*?)<\/p>/g, (m, inner: string) => {
      if (!/<br\s*\/?>/i.test(inner)) return m;
      const parts = inner.split(/<br\s*\/?>/i).map(s => s.trim()).filter(s => s.replace(/<[^>]+>/g, '').trim());
      if (parts.length < 2 || parts.some(s => s.replace(/<[^>]+>/g, '').length < 40)) return m;
      return parts.map(s => `<p>${s}</p>`).join('');
    });
    body = body.replace(/<p>\s*<(strong|b)>([^<]*)<\/\1>\s*<\/p>/g, (m, _t, txt: string) => (txt.trim().length < 90 ? m.replace('<p>', '<p class="sh">') : m));
    /* links to other sites open in a new tab */
    body = body.replace(/<a ([^>]*?)href="([^"]*)"([^>]*)>/g, (m, a, h, b) => (/^#|dao-badran\.com\/(?!wp-content)/.test(h) || /target=/.test(a + b) ? m : `<a ${a}href="${h}"${b} target="_blank" rel="noopener">`));
  }
  const card = (y: Item | undefined, lab: [string, string]) => (y ? `<a href="${post(I, y.s)}" class="${lab[1]}"><small><i></i>${lab[0]}</small><span class="d">${fdt(I, y.d)}</span><h4${dirA(I, y.t)}>${y.t}</h4></a>` : '<span></span>');
  const html = `<a class="pj-back" href="${back[0]}" aria-label="${back[1]}"><i></i><span>${back[1]}</span></a>
  <article class="po"><header class="po-h"><a class="po-bk" href="${back[0]}"><i></i>${back[1]}</a><div class="wb-lbl">${x.k === 'news' ? T(I, 'News', 'الأخبار') : T(I, 'Blogs', 'المدونات')} · ${fdt(I, x.d)}</div><h1${dirA(I, x.t)}>${x.t}</h1>
    <div class="po-m">${only ? '' : `<span>${rmin(I, x.w)}</span>`}</div></header>
    ${x.i && !only ? `<figure class="po-f"><img src="${BIG(x.i)}" alt="${x.t.replace(/"/g, '&quot;')}"></figure>` : ''}
    <div class="po-b"${dirA(I, x.h.replace(/<[^>]+>/g, ''))}>${body}</div></article>
  <nav class="po-nx">${card(nx, [T(I, 'Previous', 'السابق'), 'p'])}${card(pv, [T(I, 'Next', 'التالي'), 'n'])}</nav>`;
  return { html, title: x.t.replace(/<[^>]+>/g, ''), img: x.i ? BIG(x.i) : undefined, x: x.x };
};
