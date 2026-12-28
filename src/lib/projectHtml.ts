/* A project page's markup, built on the server as the prototype built it in the browser (reference/app.js caseBlock,
   caseHTML, V.project); links point at real routes. First generated from the prototype; since the client's changes
   (15 and 16 Dec) it is edited by hand. Motion and the lightbox live in ProjectMotion. */
/* eslint-disable */
// @ts-nocheck
import CS from '../../content/cases.json';
import IS from '../../content/img-sizes.json';
import { catL, esc, facts, pad, pN, T, wCard, wImg, type Proj, type Work } from './work';
import { cms, tx } from './cms';
import { uploadSize } from './cms/photo';
import type { Locale } from './i18n';
import { projectAwardsHTML } from './awards';
import { ghost, placed } from './ghost';

const CASES = new Proxy({} as Record<string, any>, { get: (_, k: string) => cms().cases[k] });
const CS_SZ = (n: string) => { const z = uploadSize(String(n)); if (z) return ` width="${z[0]}" height="${z[1]}"`; const k = String(n).replace(/^.*\//, '').replace(/\.webp$/, ''); const s = (CS.sz as any)[k]; return s ? ` width="${s[0]}" height="${s[1]}"` : ''; };
export const hasCase = (w: Work, p: Proj) => !!CASES[p.s] && !(w.ar && p.xa);

let w: Work; let l: Locale;
/* the project's id while it is shown in the editor, else ''. Then every part says where it is kept, and what is empty can be filled in */
let G = '', B = '';
const gap = (words, path, act = '', look = '') => (G ? ghost(words, G, path, act, look) : '');
const csFc = c => { const [l, r] = String(c || '').split('|'); return (l || r) ? `<figcaption>${l ? `<span>${l}</span>` : '<span></span>'}${r ? `<span class="sr">${r}</span>` : ''}</figcaption>` : ''; };
const csAr = s => { const m = /width="(\d+)" height="(\d+)"/.exec(CS_SZ(s)); return m ? `--ar:${(m[1] / m[2]).toFixed(4)}` : ''; };
const csIm = (s, cls = '') => !s ? gap('Add a photo', B, '', 'dao-gc') : `<img${cls ? ` class="${cls}"` : ''} src="${s}" alt=""${CS_SZ(s)} loading="lazy">`;
/* a block still being written shows what it has */
const AL = a => (/^(start|center|end)$/.test(a || '') ? a : '');
const turn = (h, a) => (AL(a) ? h.replace(/^<(\w+)([^>]*?)( style="([^"]*)")?>/, (m, t, x, y, z) => `<${t}${x} style="text-align:${a}${z ? ';' + z : ''}">`) : h);
const WORDS = { p: { x: 'Write the text here' }, stmt: { x: 'Write a short statement here' }, q: { x: 'Write the question here' }, lbl: { x: 'Small heading' }, sec: { h: 'Heading' }, act: { name: 'Title of this chapter', n: '' }, end: { x: 'Closing words' }, quote: { x: 'Write the quote here', by: 'Name' }, iq: { x: 'Write the quote here', by: 'Name', note: '' }, split: { x: 'Write the text here' }, seq: { cap: '' }, tl: { h: '' } };
function caseBlock(b) {
  if (!G) return drawn(b); const n = Object.entries(WORDS[b.t] ?? {}).filter(([k]) => !b[k]), list = ['imgs', 'cards', 'rows', 'feat', 'tl', 'seq', 'legend'].includes(b.t) && !b.items?.length;
  B = `caseStudy.blocks[_key=="${b._k}"]`; const h = list && !b.img && !b.big ? `<div>${gap('Fill in this part', B, '', 'dao-gc')}</div>` : drawn({ ...b, ...Object.fromEntries(n) });
  return h.replace(/^\s*<(\w+)/, `<$1${placed(G, 'caseStudy.blocks', b._k)}${n.some(([, v]) => v) || list ? ' data-unfilled' : ''}`);
}
function drawn(b) { return turn(blockHTML({ items: [], ...b }), b.align).replace(/>undefined</g, '><').replace(/“undefined”/g, ''); }
function blockHTML(b) {
  switch (b.t) {
    case 'act': return `<header class="cs-act" data-cs><small>${tx('Act', 'Act', l)} ${b.n}:</small><h2>${b.name}</h2></header>`;
    case 'sec': return `<header class="cs-sec" data-cs><div>${b.pre ? `<p class="pre">${b.pre}</p>` : ''}<div class="hd">${b.no ? `<span class="no">${b.no}.</span>` : ''}<h3>${b.h}</h3></div>${b.k ? `<p class="k">${b.k}</p>` : ''}${b.k2 ? `<p class="kk">${b.k2}</p>` : ''}</div>${b.tag ? `<span class="tag">${b.tag}</span>` : ''}</header>`;
    case 'p': return `<div class="cs-p${b.it ? ' it' : ''}" data-cs><p>${b.x}</p>${b.src ? `<small>${b.src}</small>` : ''}</div>`;
    case 'lbl': return `<h4 class="cs-lbl" data-cs>${b.x}</h4>`;
    case 'img': return `<figure class="cs-img${b.sketch ? ' sk' : ''}" style="${csAr(b.src)}${b.mw ? `;width:${b.mw}px` : ''}" data-cs><button data-lb>${csIm(b.src)}</button>${csFc(b.cap)}</figure>`;
    case 'imgs': return `<div class="cs-imgs n${b.items.length}${b.mid ? ' mid' : ''}${b.pair ? ' pair' : ''}${b.tight ? ' tight' : ''}" data-cs>${b.items.map(([s, c]) => `<figure><button data-lb>${csIm(s)}</button>${csFc(c)}</figure>`).join('')}${b.cap ? `<div class="all">${csFc(b.cap)}</div>` : ''}</div>`;
    case 'draw': return `<figure class="cs-draw" data-cs><div style="${csAr(b.src)}${b.mw ? `;width:${b.mw}px` : ''}"><button data-lb>${csIm(b.src)}</button>${csFc(b.cap)}</div></figure>`;
    case 'split': return `<div class="cs-split" data-cs><div>${b.h ? `<h4>${b.h}</h4>` : ''}<p>${b.x}</p>${b.src ? `<small>${b.src}</small>` : ''}</div><figure style="${csAr(b.img)}"><button data-lb>${csIm(b.img)}</button>${csFc(b.cap)}</figure></div>`;
    case 'quote': return `<blockquote class="cs-quote" data-cs><div class="qt"><p>“${b.x}”</p><cite><b>${b.by}</b>${b.note ? `<span>${b.note}</span>` : ''}</cite></div>${b.portrait ? `<figure class="pt">${csIm(b.portrait)}<figcaption>${tx('Rasem Badran', 'Rasem Badran', l)}</figcaption></figure>` : ''}${b.side ? `<figure class="sd"><button data-lb>${csIm(b.side[0])}</button><figcaption><span>${b.side[1]}</span></figcaption></figure>` : ''}</blockquote>`;
    case 'iq': return `<blockquote class="cs-iq" data-cs><figure><button data-lb>${csIm(b.img)}</button></figure><div><p>“${b.x}”</p><cite><b>${b.by}</b><span>${b.note}</span></cite></div></blockquote>`;
    case 'q': return `<div class="cs-q" data-cs><p>${b.x}</p><i></i></div>`;
    case 'end': return `<div class="cs-end" data-cs>${b.pre ? `<small>${b.pre}</small>` : ''}<p>${b.x}</p>${b.by ? `<cite>${b.by}</cite>` : ''}<i></i></div>`;
    case 'stmt': return `<p class="cs-stmt${b.pl ? ' pn' : ''}" data-cs>${b.x}</p>`;
    case 'legend': return `<ol class="cs-leg" data-cs>${b.items.map((x, i) => `<li><b>${i + 1}</b>${x}</li>`).join('')}</ol>`;
    case 'rows': return `<div class="cs-rows${b.g ? ' g' : ''}">${b.items.map(it => `<div class="cs-row" data-cs><div>${it.k ? `<span class="k">${it.k}</span>` : ''}<h5>${it.h}</h5><p>${it.x}</p></div>${csIm(it.img, 'pg')}</div>`).join('')}</div>`;
    case 'cards': return `<div class="cs-cards n${b.items.length}" data-cs>${b.items.map(([h, s, x, im]) => `<div>${im ? csIm(im, 'pg') : ''}<h5>${h}</h5>${s ? `<b>${s}</b>` : ''}<p>${x}</p></div>`).join('')}</div>`;
    case 'feat': return `<div class="cs-feat${b.g ? ' g' : ''}${b.img || b.big ? '' : ' solo'}" data-cs><div class="tx">${b.items.map(it => `<div>${it.k ? `<span class="k">${it.k}</span>` : ''}${it.yr ? `<span class="yr">${it.yr}</span>` : ''}${it.h ? `<h5>${it.h}</h5>` : ''}<p>${it.x}</p>${it.note ? `<p class="nt">${it.note}</p>` : ''}</div>`).join('')}</div>${b.img ? `<figure class="${b.logo ? 'lg' : ''}" style="${csAr(b.img)}">${b.logo ? csIm(b.img) : `<button data-lb>${csIm(b.img)}</button>`}${csFc(b.cap)}</figure>` : ''}${b.big ? `<span class="big">${b.big}</span>` : ''}</div>`;
    case 'seq': return `<div class="cs-seq" data-cs><ol>${b.items.map(x => `<li>${x}</li>`).join('')}</ol><small>${b.cap}</small></div>`;
    case 'tl': return `<div class="cs-tl" data-cs><div class="lbl">${b.h}</div><div class="ax" style="grid-template-columns:repeat(${b.items.length},1fr)">${b.items.map(it => `<div class="${(b.hi || []).includes(it[0]) ? 'hi' : (b.ol || []).includes(it[0]) ? 'ol' : ''}"><em>${it[4] || ''}</em><i></i><span>${it[0]}</span></div>`).join('')}</div><ol>${b.items.map(it => `<li class="${(b.hi || []).includes(it[0]) ? 'hi' : (b.ol || []).includes(it[0]) ? 'ol' : ''}"><b>${it[0]}</b><div><h5>${it[1]}</h5><p>${it[2]}</p><small>${tx('Source:', 'Source:', l)} ${it[3]}</small></div></li>`).join('')}</ol></div>`;
  } return '';
}
/* back to the explorer: a plain link at the top of the opening photo, level with the counter (client, 16 Dec: no floating pill) */
const backA = (l, ar) => `<a class="pj-bk" href="/${l}/work"><i></i>${tx('All projects', 'جميع المشاريع', l)}</a>`;
function caseHTML(c, p, l) {
  const at = k => 'caseStudy.' + k;
  return `<section class="cs-hero" data-navw>${c.hero || !G ? `<img src="${c.hero}" alt="${c.title}">` : gap('Add the opening photo', at('hero'), '', 'dao-gh')}<div class="sh"></div>${backA(l, false)}
    <div class="t"><div class="tg">${c.tag || gap('Line above the title', at('tag'))}</div><h1>${c.title.split(' ').map(w => `<span class="ln"><span>${w}</span></span>`).join(' ')}</h1><div class="ar">${c.ar || gap('Arabic title', at('ar'))}</div><p class="sb">${c.sub || gap('Line under the title', at('sub'))}</p></div>
    ${c.award ? `<div class="aw"><b>${c.award[0]}</b><span>${c.award[1]}</span></div>` : ''}<div class="hc">${c.heroCap || ''}</div></section>
  <section class="cs"><div class="cs-in">
    <div class="cs-open${c.emblem ? ' em' : ''}"><div><p class="st${c.bar ? ' bar' : ''}">${c.statement || gap('Opening statement', at('statement'))}</p><ul class="mt">${c.meta.map(m => `<li>${m}</li>`).join('')}${c.meta.length ? '' : gap('Key facts', at('meta'))}</ul></div>${c.emblem ? `<img class="emb" src="${c.emblem}" alt="1995 Aga Khan Award"${CS_SZ(c.emblem)}>` : ''}</div>
    ${c.blocks.map(caseBlock).join('')}${gap('Add a part to this page', at('blocks'), 'add', 'dao-gb')}
    ${projectAwardsHTML(p.s, l)}
  </div></section>`;
}

export function projectHTML(W: Work, L: Locale, slug: string): { html: string; imgs: string[]; isCase: boolean } {
  w = W; l = L;
  const r = { slug };
  const p = w.by[r.slug], f = facts(p) || Object.assign({}, p.f || {}, p.d ? { d: p.d[0], d2: p.d[1] } : {}), sib = w.p.filter(x => x.c.includes(p.c[0])), i = sib.indexOf(p);
  G = cms().guide ? p.id ?? '' : ''; const LN = w.ar && p.xa ? 'Ar' : 'En';
  const imgs = p.img || [], lay = ['w', 'w2', 'f', 'h', 'h'];
  const CS = hasCase(w, p);
  if (CS) return { html: caseHTML(CASES[p.s], p, l), imgs, isCase: true };
  const html = (() => {
  const X = (w.ar && p.xa) || p.x || null, rest = imgs.slice(1), LT = w.ar && !p.xa ? ' dir="ltr" lang="en"' : '';
  const facts = X && X.f.length ? [[T(w, 'Sector', 'القطاع'), p.c.map(c => catL(w, c)).join(' · ')], ...X.f] : [['Sector', p.c.map(c => catL(w, c)).join(' · ')], ...['Location', 'Client', 'Services', 'Area', 'Year', 'Status', 'Award'].filter(k => f[k]).map(k => [k, f[k]])];
  const acts = X && X.a.length ? X.a : [[T(w, 'The project', 'المشروع'), w.ar ? [`${pN(w, p)}، ضمن أعمالنا في ${catL(w, p.c[0])}.`] : f.d ? [f.d].concat(f.d2 ? [f.d2] : []) : [`${p.n}, part of our ${catL(w, p.c[0]).toLowerCase()} portfolio.`]]];
  const rel = w.p.filter(x => x !== p && x.img && x.c.some(c => p.c.includes(c))).slice(0, 3);
  const fv = (k, v) => /servic|الخدمات/i.test(k) ? `<span class="tags">${v.split(/\s*[|·,]\s*/).filter(Boolean).map(t => `<i>${t}</i>`).join('')}</span>` : v;
  /* key figures: area, construction cost and completion year are lifted out and drawn large; everything else sits in a quiet line */
  const kf = [], used = new Set();
  const num = (k, v, label) => { if (/confidential|n\/a|tbd/i.test(v)) return; const m = v.match(/^(.*?)(\d[\d,]*(?:\.\d+)?)(.*)$/); if (!m) return;
    let n = parseFloat(m[2].replace(/,/g, '')), pre = m[1].trim(), post = m[3].trim().replace(/^m2\b/i, 'm²').replace(/\bm2\b/i, 'm²'), dec = 0, show;
    if (/cost|تكلفة/i.test(k) && n < 1000 || /area|plot|size|مساحة|المساحة/i.test(k) && n < 10 || m[3].trim().length > 14) return;
    if (/cost|تكلفة/i.test(k) && n >= 1e6) { n = +(n / 1e6).toFixed(n >= 1e8 ? 0 : 1); dec = n % 1 ? 1 : 0; post = T(w, 'M ', 'مليون ') + post; }
    if (/^(19|20)\d\d$/.test(m[2])) { show = m[2]; return { k: label, n: null, show, pre: pre.replace(/[,]/g, ''), post: post.replace(/^[-–]\s*/, '– '), dec: 0 }; }
    show = n.toLocaleString('en', { maximumFractionDigits: dec }); return { k: label, n, show, pre, post: post.trim().replace(/^m2$/i, 'm²'), dec }; };
  const pick = (re, label) => { const e = facts.find(([k, v]) => re.test(k) && !used.has(k) && !/confidential/i.test(v)); if (!e) return; const r = num(e[0], e[1], label || e[0]); if (r) { kf.push(r); used.add(e[0]); } };
  pick(/built.?up area|total.*area|^area$|project area|site area|plot size|total plot|المساحة|مساحة/i, w.ar ? 'المساحة' : undefined);
  pick(/construction cost|^cost$|approximate construction cost|تكلفة/i, T(w, 'Construction cost', 'تكلفة البناء'));
  pick(/completion date|completion year|year of completion|^year$|الانتهاء|الإنجاز|^السنة$/i, w.ar ? 'سنة الإنجاز' : /^year$/i.test((facts.find(([k]) => /^year$/i.test(k)) || [])[0] || '') ? 'Year' : 'Completed');
  const meta = facts.filter(([k]) => !used.has(k));
  /* a pair shares one height: each photo's width follows its own shape (--r, from content/img-sizes.json), so neither is cropped */
  const ratio = src => { const z = uploadSize(src) ?? IS[String(src).replace(/^\//, '')]; return z ? (z[0] / z[1]).toFixed(4) : '1.5'; };
  const fig = (src, pair = false) => `<button class="pj-im"${pair ? ` style="--r:${ratio(src)}"` : ''} data-k="${imgs.indexOf(src)}"><img src="${src}" alt="${pN(w, p)}" loading="lazy"></button>`;
  let ri = 0; const take = n => { const o = rest.slice(ri, ri + n); ri += o.length; return o; };
  /* photos between the sections: one, then two, then one … unless the section says otherwise (none, one, two) */
  const media = (i, want = '') => { if (want === 'none') return ''; const slot = t => (G ? gap(t, 'photos', 'photos', 'dao-gc') : '');
    if (want ? want === 'one' : i % 2 === 0) { const o = take(1); return o.length ? `<div class="pj-full">${fig(o[0])}<span class="cap">${pN(w, p)}</span></div>` : G ? `<div class="pj-full dao-e">${slot(imgs.length ? 'Add a wide photo here' : 'Add photos')}</div>` : ''; }
    const o = take(2); return o.length === 2 ? `<div class="pj-pair">${fig(o[0], true)}${fig(o[1], true)}</div>` : o.length ? `<div class="pj-full">${fig(o[0])}</div>` : G ? `<div class="pj-pair dao-e">${slot('Add a photo')}${slot('Add a photo')}</div>` : ''; };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const paras = ps => { let lead = '', body = ps.slice();
    if (typeof body[0] === 'string') { const m = w.ar ? body[0].match(/^(.{40,260}?[.!?؟])\s+(?=\S)/) : body[0].match(/^(.{40,260}?[.!?])\s+(?=[A-Z“"(])/); if (m) { lead = m[1]; body[0] = body[0].slice(m[0].length); } else { lead = body.shift(); } }
    const len = body.reduce((a, t) => a + (Array.isArray(t) ? t.join(' ').length : t.length), 0), fold = len > 520;
    const mk = t => esc(t).replace(/(\d[\d,.]*(?:[\s-]?(?:by|x|×)[\s-]?\d[\d,.]*)?(?:[\s-]?(?:-?meters?|-?metres?|m²|m2|sqm|km|hectares|ha|%|SAR|USD|JOD|worshippers|visitors|people|rooms|beds|units|floors|storeys|stories|متر مربع|م²|كم|مصلٍّ|مصل|سرير|غرفة|طابق|هكتار))?)/g, '<mark>$1</mark>');
    return (lead ? `<p class="lead">${esc(lead)}</p>` : '') + (body.length ? `<div class="bd${fold ? ' fold' : ''}"><div class="bi">${body.map(t => Array.isArray(t) ? `<ul>${t.map(li => `<li>${mk(li)}</li>`).join('')}</ul>` : `<p>${mk(t)}</p>`).join('')}</div>${fold ? `<button class="more" type="button"><span>${T(w, 'Read more', 'اقرأ المزيد')}</span><i></i></button>` : ''}</div>` : ''); };
  const big = h => /impact|result|outcome|legacy|الأثر|التأثير/i.test(h);
  const actsHTML = acts.map(([h, ps, al, ph, key], i) => `<section class="pj-a${big(h) ? ' big' : ''}${G && key && !ps.length ? ' dao-e' : ''}" id="pa${i}"${G ? placed(G, 'sections' + LN, key) : ''}${AL(al) ? ` style="text-align:${al}"` : ''}><div class="pj-ah"><span class="no" data-optical>${pad(i + 1)}</span><h2>${esc(h)}</h2></div>
      <div class="pj-ab">${ps.length ? paras(ps) : gap(`Write the text of “${esc(h)}” here`, `sections${LN}[_key=="${key}"].body`, 'add', 'dao-gt')}</div></section>${i < acts.length - 1 || ph ? media(i, ph) : acts.length === 1 ? media(0) + media(1) : ''}`).join('') + gap('Add a section', 'sections' + LN, 'add', 'dao-gb');
  const left = rest.slice(ri);
  return `
  <section class="pj-h${imgs[0] ? '' : ' noimg'}"${imgs[0] ? ' data-navw' : ''}>${imgs[0] ? `<img src="${imgs[0]}" alt="${pN(w, p)}">` : gap('Add the opening photo', 'photos', 'photos', 'dao-gh')}${backA(l, w.ar)}<span class="ix">${pad(i + 1)} / ${pad(sib.length)}</span>
    <div class="t"><div class="k">${p.c.map(c => `<a href="/${l}/work?cat=${c}" data-cat="${c}">${catL(w, c)}</a>`).join('')}</div><h1 dir="auto">${pN(w, p).split(' ').map(w => `<span class="ln"><span>${w}</span></span>`).join(' ')}</h1></div></section>
  <section class="pj-fb"${LT}>${kf.length ? `<div class="pj-kf">${kf.map(x => `<div class="kf"><span class="l">${esc(x.k)}</span><span class="v">${x.pre ? `<small>${esc(x.pre)}</small>` : ''}<b${x.n != null ? ` data-n="${x.n}" data-d="${x.dec}"` : ''}>${esc(x.show)}</b>${x.post ? `<small>${esc(x.post)}</small>` : ''}</span></div>`).join('')}</div>` : ''}
    <dl class="pj-meta">${meta.map(([k, v, key]) => `<div${/servic|الخدمات/i.test(k) ? ` class="w${G && !v ? ' dao-e' : ''}"` : G && !v ? ' class="dao-e"' : ''}${G ? placed(G, 'facts' + LN, key) : ''}><dt>${esc(k)}</dt><dd>${G && !v ? gap('Fill in', `facts${LN}[_key=="${key}"].value`) : fv(k, esc(v))}</dd></div>`).join('')}${G ? `<div class="dao-e">${gap('Add a fact', 'facts' + LN, 'add')}</div>` : ''}</dl></section>
  ${acts.length > 1 ? `<nav class="pj-cn"${LT} aria-label="${T(w, 'Chapters', 'Chapters')}"><a class="bk" href="/${l}/work" dir="${w.ar ? 'rtl' : 'ltr'}"><i></i>${T(w, 'All projects', 'جميع المشاريع')}</a>${acts.map(([h], i) => `<a href="#" data-a="${i}"><b>${pad(i + 1)}</b>${esc(h)}</a>`).join('')}<i class="pg"></i></nav>` : ''}
  <article class="pj-st"${LT}>${actsHTML}
    ${left.length ? `<div class="pj-strip"><div class="hd"><span>${T(w, 'Gallery', 'المعرض')}</span><span class="pjc">${pad(left.length)} ${T(w, 'images', 'صور')}</span><button class="pv" aria-label="Previous"><i class="chv l"></i></button><button class="nx" aria-label="Next"><i class="chv"></i></button></div><div class="tr">${left.map(x => fig(x)).join('')}</div></div>` : ''}${imgs.length ? gap('Add more photos', 'photos', 'photos', 'dao-gb') : ''}
    
  </article>
  ${projectAwardsHTML(p.s, l)}
  ${rel.length ? `<section class="pj-r"><div class="lbl l" style="margin-bottom:16px">${T(w, 'More in', 'المزيد في')} ${catL(w, p.c[0])}</div><h3>${T(w, 'Related <em>work.</em>', 'أعمال <em>ذات صلة.</em>')}</h3><div class="wg">${rel.map(x => wCard(w, l, x)).join('')}</div></section>` : ''}`;
  })();
  return { html, imgs, isCase: false };
}
