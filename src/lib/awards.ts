/* Awards & Recognition: the old site's list (content/awards.json) plus the client's timeline honours, newest first,
   grouped by year. An award may carry its picture (`img`, from the client's Awards folder, scripts/make-award-images.mjs)
   and the projects it was given for (`p`, slugs): the same entry feeds the Awards page and each project's page.
   `fit`: a photo is cut to its frame around its focal point (content/focus.json); a graphic, banner or badge is shown
   whole; a portrait keeps the face in view. Styles: src/styles/awards.css. */
import { cms, tx } from './cms';
import { uploadSize, isUpload, sized } from './cms/photo';
import SZ from '../../content/hon-sizes.json';
import { t, type Locale, type Text } from './i18n';
import { getFocus } from './focus';

type Award = { year: string; old?: string; title: Text; by: Text; img?: string; fit?: 'banner' | 'badge' | 'graphic' | 'portrait'; p?: string[] };
const awards = () => cms().awards.items as unknown as Award[];

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const W = [828, 1440, 2048];
/* the picture: sized copies made from the original (never re-compressed), width and height for a steady layout */
const fig = (a: Award, sizes: string, l: Locale) => {
  if (!a.img) return '';
  const img = a.img, sz = uploadSize(img) ?? (SZ as Record<string, number[]>)[a.img.replace(/^\//, '')], whole = a.fit && a.fit !== 'portrait';
  const f = getFocus(a.img), pos = f ? ` style="object-position:${Math.round(f[0] * 100)}% ${Math.round(Math.min(f[1], f[2] ?? 1) * 100)}%"` : '';
  const src = a.fit === 'badge' ? `src="${a.img}"` : `src="${esc(sized(img, 1440))}" srcset="${W.map(w => `${esc(sized(img, w))} ${w}w`).join(', ')}" sizes="${sizes}"`;
  return `<figure class="awf${whole ? ' whole' : ''}"><img ${src}${sz ? ` width="${sz[0]}" height="${sz[1]}"` : ''} alt="${esc(t(a.title, l))}" loading="lazy" decoding="async"${whole ? '' : pos}></figure>`;
};

export const awardsHTML = (l: Locale) => {
  const ar = l === 'ar', AWARDS = [...awards()].sort((a, b) => +b.year - +a.year), yrs = [...new Set(AWARDS.map(a => a.year))];
  const meta = `<b>${AWARDS.length}</b> ${tx('awards', 'جائزة', l)} · ${yrs[yrs.length - 1]} – ${yrs[0]}`;
  const body = `<section class="in-ar aw-ar">${yrs.map(y => `<div class="in-yr" data-y="${y}" data-in><h2 class="yr">${y}</h2><ul class="aw-l">${AWARDS.filter(a => a.year === y).map(a =>
    `<li${a.img ? ' class="awi"' : ''}><div><h3>${esc(t(a.title, l))}</h3><p><small>${tx('Recognized by', 'الجهة المانحة', l)}</small>${esc(t(a.by, l))}</p></div>${fig(a, '(max-width: 900px) 90vw, 26vw', l)}</li>`).join('')}</ul></div>`).join('')}</section>`;
  return { intro: tx(cms().awards.intro.en, cms().awards.intro.ar, l), meta, body };
};

/* a project's awards, newest first: those with a picture as cards beside its photos, the rest as a short list under them */
export const projectAwardsHTML = (slug: string, l: Locale) => {
  const list = awards().filter(a => a.p?.includes(slug));
  if (!list.length) return '';
  /* one picture shows once: a later award with the same picture joins the list */
  const seen = new Set<string>(), im = list.filter(a => a.img && !seen.has(a.img) && !!seen.add(a.img)), rest = list.filter(a => !im.includes(a));
  const words = (a: Award, tag: string) => `<span class="y">${a.year}</span><${tag}>${esc(t(a.title, l))}</${tag}><p>${esc(t(a.by, l))}</p>`;
  return `<section class="awp"><div class="awp-in"><div class="lbl l">${tx('Recognition', 'التقدير', l)}</div><h3>${tx('Project <em>awards.</em>', 'جوائز <em>المشروع.</em>', l)}</h3>
    ${im.length ? `<div class="awg n${Math.min(im.length, 3)}">${im.map(a => `<article class="awc">${fig(a, '(max-width: 900px) 92vw, 30vw', l)}<div class="awt">${words(a, 'h4')}</div></article>`).join('')}</div>` : ''}
    ${rest.length ? `<ul class="awx">${rest.map(a => `<li>${words(a, 'h4')}</li>`).join('')}</ul>` : ''}
    <a class="awp-all" href="/${l}/awards">${tx('View all awards', 'جميع الجوائز', l)}<i class="chv"></i></a></div></section>`;
};
