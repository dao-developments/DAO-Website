/* Click-to-edit, browser half: puts a mark (data-edit = entry, type and place in it) on every element whose text or photo is in the page's list
   (src/lib/cms/editmap.ts), and data-drag on each item of a list that can be dragged. */
import { bare, elementsFor } from '@/lib/cms/find';
import type { EditMap } from '@/lib/cms/editmap';
import { marksIn, noMarks, photoMarksIn } from '@/lib/cms/marks';

type Hit = { doc: number; path: string };
/** photos of a project stand in several rows; they are one list all the same */
export const loosely = (k: Item) => k[1] === 'project' && k[2] === 'photos';
export const MARK = 'data-edit', MINE = 'data-edit-of', DRAG = 'data-drag';
export type Spot = [id: string, type: string, path: string];
/** entry, type, list, key of the item */
export type Item = [id: string, type: string, list: string, key: string];
/** a photo's name whatever size or address it is shown at */
const photoKey = (u: string) => { let s = u; try { const x = new URL(u, location.origin); s = x.pathname.endsWith('/_next/image') ? x.searchParams.get('url') || '' : x.pathname; if (s.startsWith('http')) s = new URL(s).pathname; } catch { /* as it is */ } return decodeURIComponent(s).replace(/^\/+/, '').replace(/\.\w+$/, '').replace(/(-\d{3,4})+$/, ''); };

/** an element's place on the page, whatever scripts add beside it */
const kids = (p: Element) => [...p.children].filter(x => !/^(SCRIPT|STYLE|LINK|TEMPLATE|NEXT-ROUTE-ANNOUNCER|DAO-EDIT|DAO-ADD)$/i.test(x.tagName));
const placeOf = (el: Element) => { const s: number[] = []; for (let e = el; e.parentElement && e.tagName !== 'BODY'; e = e.parentElement) s.unshift(kids(e.parentElement).indexOf(e)); return s; };
const alike = (a: number[], b: number[]) => { let i = 0; while (i < a.length && a[i] === b[i]) i++; return i - Math.abs(a.length - b.length) / 10; };

export function tagPage(map: EditMap, numbered: Document | null) {
  document.querySelectorAll(`[${MINE}],[${DRAG}]`).forEach(el => { el.removeAttribute(MARK); el.removeAttribute(MINE); el.removeAttribute(DRAG); });
  const own = new Set(map.own), texts = new Map<string, Hit[]>(), photos = new Map<string, Hit[]>();
  const add = (m: Map<string, Hit[]>, k: string, doc: number, path: string) => { const L = m.get(k); if (L) L.push({ doc, path }); else m.set(k, [{ doc, path }]); };
  map.texts.forEach(([t, d, p]) => add(texts, t, d, p)); map.photos.forEach(([u, d, p]) => add(photos, photoKey(u), d, p));
  const done = new Map<Element, Hit>(), later: [HTMLElement, Hit[]][] = [];
  const byPage = new Map(map.docs.flatMap(([, , page], i) => (page ? [[page, i] as [string, number]] : [])));
  const put = (el: Element, h: Hit) => {
    const [id, type] = map.docs[h.doc];
    el.setAttribute(MARK, JSON.stringify([id, type, h.path] satisfies Spot)); el.setAttribute(MINE, id); done.set(el, h);
  };
  /* the same words may be kept in several places: the card's own project, then this page's own text, then the only one there is */
  const choose = (el: Element, L: Hit[]): Hit | undefined => {
    const card = byPage.get(el.closest('a[href]')?.getAttribute('href')?.split(/[?#]/)[0] ?? '');
    return L.find(h => h.doc === card) ?? L.find(h => own.has(h.doc)) ?? (L.every(h => h.doc === L[0].doc) ? L[0] : undefined);
  };
  /* the numbered copy of the page: the element at the same place, else the one most like it with the same words */
  const twin = (el: Element) => { let e: Element | undefined = numbered?.body; for (const i of placeOf(el)) e = e && kids(e)[i]; return e; };
  const said = new Map<string, [Element, number[]][]>();
  if (numbered) for (const [e, t] of elementsFor(numbered.body, x => marksIn(x).length > 0)) { const k = noMarks(t), L = said.get(k); if (L) L.push([e, placeOf(e)]); else said.set(k, [[e, placeOf(e)]]); }
  const loose = (x: string) => x.replace(/[·|,،:–-]/g, '');
  const hit = (i: number, t: string, whole: boolean): Hit | undefined => { const x = map.texts[i]; return x && (whole ? x[0] === t : x[0].includes(t) || t.includes(x[0]) || loose(x[0]).includes(loose(t))) ? { doc: x[1], path: x[2] } : undefined; };
  /* a text shown in parts ("Name" and "City" of "Name · City") has its number at the end of the last part: the first number that follows */
  const after = (T: Element): number | undefined => { const w = numbered!.createTreeWalker(numbered!.body, NodeFilter.SHOW_TEXT); w.currentNode = T; for (let n = w.nextNode(), k = 0; n && k < 30; n = w.nextNode()) { if (/^(SCRIPT|STYLE)$/.test(n.parentElement!.tagName)) continue; const m = marksIn(n.nodeValue || ''); if (m.length) return m[0]; k++; } return undefined; };
  /** undefined: not known; null: known to be no text of the editor (a counter, a year worked out by the page) */
  const exact = (el: Element, t: string): Hit | null | undefined => {
    const T = twin(el), same = !!T && noMarks(bare(T.textContent || '')) === t, here = same ? marksIn(T!.textContent || '') : [];
    for (const whole of [true, false]) for (const i of here) { const h = hit(i, t, whole); if (h) return h; }
    if (same) { const i = after(T!), h = i === undefined ? undefined : hit(i, t, false); return h && map.texts[i!][0].includes(t) ? h : here.length ? undefined : null; }
    const L = said.get(t); if (!L) return undefined;
    const at = placeOf(el), best = L.length > 1 ? [...L].sort((a, b) => alike(b[1], at) - alike(a[1], at))[0][0] : L[0][0];
    for (const i of marksIn(best.textContent || '')) { const h = hit(i, t, true); if (h) return h; }
    return undefined;
  };
  const shown = new Map<string, [number, number[]][]>();
  numbered?.querySelectorAll('img,[style*="background-image"]').forEach(e => { for (const i of photoMarksIn((e.cloneNode(false) as Element).outerHTML)) { const x = map.photos[i]; if (x) { const k = photoKey(x[0]), L = shown.get(k) ?? []; shown.set(k, L); L.push([i, placeOf(e)]); } } });
  const exactPhoto = (im: Element, k: string): Hit | undefined => { const T = twin(im); for (const i of T ? photoMarksIn(T.outerHTML) : []) { const x = map.photos[i]; if (x && photoKey(x[0]) === k) return { doc: x[1], path: x[2] }; }
    const at = placeOf(im), best = (shown.get(k) ?? []).sort((a, b) => alike(b[1], at) - alike(a[1], at))[0]; return best && { doc: map.photos[best[0]][1], path: map.photos[best[0]][2] }; };
  const settle = (el: HTMLElement, L: Hit[], sure?: Hit | null) => { if (done.has(el) || sure === null) return; const h = sure ?? choose(el, L); if (h) put(el, h); else later.push([el, L]); };

  for (const [el, t] of elementsFor(document.body, x => texts.has(x))) settle(el, texts.get(t)!, exact(el, t));

  /* a text shown in parts (a lead line and the rest, a number lifted out of a sentence), or inside a longer line */
  const ownTexts = map.texts.filter(([, d]) => own.has(d)), any = map.texts.filter(([t, , path]) => t.length > 7 && !path.startsWith('office'));
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement; if (!el || el.closest(`[${MARK}],script,style,noscript,option,[data-no-edit]`)) continue;
    const box = el.closest<HTMLElement>('p,li,dd,dt,h1,h2,h3,h4,h5,h6,figcaption,blockquote,small,a,button,label') ?? el, t = bare(box.textContent || '');
    if (t.length < 2 || done.has(box)) continue;
    const sure = exact(box, t); if (sure) put(box, sure); if (sure !== undefined) continue;
    const part = (t.length > 3 ? ownTexts.filter(([x]) => x.includes(t) && (t.length > 14 || t.length > x.length * .6)) : []).sort((a, b) => a[0].length - b[0].length)[0]
      ?? any.filter(([x]) => t.includes(x)).sort((a, b) => b[0].length - a[0].length)[0];
    if (part) put(box, { doc: part[1], path: part[2] });
  }

  /* photos: a photo that fills its box is often under a shade, so the box takes the mark */
  const box = (im: Element): Element => {
    let el = im; const r = im.getBoundingClientRect(); if (!r.width) return im;
    for (let p = im.parentElement; p && !/^(BODY|MAIN|BUTTON|A)$/.test(p.tagName); p = p.parentElement) {
      const q = p.getBoundingClientRect(); if (p.hasAttribute(MARK) || p.querySelectorAll('img').length > 1 || Math.abs(q.width - r.width) > r.width * .12 || Math.abs(q.height - r.height) > r.height * .25) break; el = p;
    }
    return el;
  };
  document.querySelectorAll<HTMLElement>('img,[style*="background-image"]').forEach(im => {
    const u = im.tagName === 'IMG' ? (im as HTMLImageElement).currentSrc || im.getAttribute('src') || im.getAttribute('data-src') || '' : /url\(["']?([^"')]+)/.exec(im.style.backgroundImage)?.[1] ?? '';
    const L = u && photos.get(photoKey(u)); if (L) settle(box(im) as HTMLElement, L, exactPhoto(im, photoKey(u)));
  });

  /* words such as "Architect" belong to many people: the one whose name stands beside them */
  for (const [el, L] of later) {
    if (done.has(el)) continue; const ids = new Set(L.map(h => map.docs[h.doc][0])); let hit: Hit | undefined;
    for (let p = el.parentElement, k = 0; p && k < 6 && !hit; p = p.parentElement, k++) { const near = [...p.querySelectorAll(`[${MINE}]`)].map(x => x.getAttribute(MINE)!).filter(x => ids.has(x)); if (near.length) hit = L.find(h => map.docs[h.doc][0] === near[0]); }
    put(el, hit ?? L[0]);
  }

  /* lists that can be dragged: sections, photos, facts, questions of this page, and cards kept in a hand-made order */
  const groups = new Map<string, Map<string, Element[]>>();
  const note = (g: string, k: string, el: Element) => { const m = groups.get(g) ?? new Map<string, Element[]>(); groups.set(g, m); m.set(k, [...(m.get(k) ?? []), el]); };
  done.forEach((h, el) => {
    const [id, type] = map.docs[h.doc];
    if (type !== 'pageCopy') { let at = 0; for (const m of h.path.matchAll(/\[_key=="([^"]+)"\]/g)) { at = m.index!; note(JSON.stringify([h.doc, h.path.slice(0, at)]), m[1], el); } }
    if (!own.has(h.doc) && map.order[type]?.[id]) note('order:' + type, id, el);
  });
  groups.forEach((items, g) => {
    const free = !g.startsWith('order:') && (([d, p]) => p === 'photos' && map.docs[d][1] === 'project')(JSON.parse(g) as [number, string]);
    if (items.size < 2) return;
    const all = new Map<Element, string>(); items.forEach((els, k) => els.forEach(el => all.set(el, k)));
    const holds = (p: Element, k: string) => { for (const [el, q] of all) if (q !== k && p.contains(el)) return false; return true; };
    const tops = [...items].flatMap(([k, els]) => { const t = new Set<Element>(); els.forEach(el => { let e = el; while (e.parentElement && e.parentElement !== document.body && holds(e.parentElement, k)) e = e.parentElement; t.add(e); }); return [...t].map(e => [k, e] as const); });
    const rows = new Map<Element, (readonly [string, Element])[]>(); tops.forEach(x => { const p = x[1].parentElement!; rows.set(p, [...(rows.get(p) ?? []), x]); });
    rows.forEach(list => {
      if (list.length < 2 && !free) return;
      /* a group shown in another order than the list's own, such as the mixed faces above People, cannot be moved by hand */
      if (g.startsWith('order:') && !list[0][1].closest('#wkOut .wg')) { const by = Object.keys(map.order[g.slice(6)]), at = [...list].sort((a, b) => (a[1].compareDocumentPosition(b[1]) & 4 ? -1 : 1)).map(x => by.indexOf(x[0])); if (at.some((n, i) => i && n < at[i - 1])) return; }
      list.forEach(([k, el]) => {
        if (g.startsWith('order:')) { const t = g.slice(6); el.setAttribute(DRAG, JSON.stringify(['order-' + t, 'ordering', 'items', map.order[t][k]] satisfies Item)); return; }
        const [doc, path] = JSON.parse(g) as [number, string]; if (!el.hasAttribute(DRAG)) el.setAttribute(DRAG, JSON.stringify([map.docs[doc][0], map.docs[doc][1], path, k] satisfies Item));
        /* a click beside the words of an item opens the item */
        if (!el.hasAttribute(MARK)) { el.setAttribute(MARK, JSON.stringify([map.docs[doc][0], map.docs[doc][1], `${path}[_key=="${k}"]`] satisfies Spot)); el.setAttribute(MINE, map.docs[doc][0]); }
      });
    });
  });
  /* parts of a project page say themselves where they are kept: one that is still empty has no words to find it by */
  document.querySelectorAll<HTMLElement>('[data-at]').forEach(el => {
    const at = el.getAttribute('data-at')!, [id, type, list, key] = JSON.parse(at) as Item; if (!el.hasAttribute(DRAG)) el.setAttribute(DRAG, at);
    if (!el.hasAttribute(MARK)) { el.setAttribute(MARK, JSON.stringify([id, type, `${list}[_key=="${key}"]`] satisfies Spot)); el.setAttribute(MINE, id); }
  });
  return done;
}
