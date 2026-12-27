/* Click-to-edit, browser half: puts Sanity's mark (data-sanity) on every element whose text or photo is in the page's list
   (src/lib/cms/editmap.ts), and on each item of a list that can be dragged. */
import { createDataAttribute } from '@sanity/visual-editing/create-data-attribute';
import { bare, elementsFor } from '@/lib/cms/find';
import type { EditMap } from '@/lib/cms/editmap';

type Hit = { doc: number; path: string };
const MARK = 'data-sanity', MINE = 'data-edit-of';
/** a photo's name whatever size or address it is shown at */
const photoKey = (u: string) => { let s = u; try { const x = new URL(u, location.href); s = x.pathname.endsWith('/_next/image') ? x.searchParams.get('url') || '' : x.pathname + (x.host === location.host ? '' : ''); if (s.startsWith('http')) s = new URL(s).pathname; } catch { /* as it is */ } return decodeURIComponent(s).replace(/^\/+/, '').replace(/-\d{3,4}(?=\.\w+$)/, ''); };

export function tagPage(map: EditMap, o: { projectId: string; dataset: string; rtl: boolean }) {
  document.querySelectorAll(`[${MINE}]`).forEach(el => { el.removeAttribute(MARK); el.removeAttribute(MINE); el.removeAttribute('data-sanity-drag-disable'); });
  const own = new Set(map.own), texts = new Map<string, Hit[]>(), photos = new Map<string, Hit[]>();
  const add = (m: Map<string, Hit[]>, k: string, doc: number, path: string) => { const L = m.get(k); if (L) L.push({ doc, path }); else m.set(k, [{ doc, path }]); };
  map.texts.forEach(([t, d, p]) => add(texts, t, d, p)); map.photos.forEach(([u, d, p]) => add(photos, photoKey(u), d, p));
  const done = new Map<Element, Hit>(), later: [HTMLElement, Hit[]][] = [];
  const byPage = new Map(map.docs.flatMap(([, , page], i) => (page ? [[page, i] as [string, number]] : [])));
  const put = (el: Element, h: Hit, drag = false) => {
    const [id, type] = map.docs[h.doc];
    el.setAttribute(MARK, createDataAttribute({ baseUrl: `${location.origin}/admin`, projectId: o.projectId, dataset: o.dataset, id, type, path: h.path }).toString());
    el.setAttribute(MINE, id); if (!drag) el.setAttribute('data-sanity-drag-disable', '1'); done.set(el, h);
  };
  /* the same words may be kept in several places: the card's own project, then this page's own text, then the only one there is */
  const choose = (el: Element, L: Hit[]): Hit | undefined => {
    const card = byPage.get(el.closest('a[href]')?.getAttribute('href')?.split(/[?#]/)[0] ?? '');
    return L.find(h => h.doc === card) ?? L.find(h => own.has(h.doc)) ?? (L.every(h => h.doc === L[0].doc) ? L[0] : undefined);
  };
  const settle = (el: HTMLElement, L: Hit[]) => { if (done.has(el)) return; const h = choose(el, L); if (h) put(el, h); else later.push([el, L]); };

  for (const [el, t] of elementsFor(document.body, x => texts.has(x))) settle(el, texts.get(t)!);

  /* a text shown in parts (a lead line and the rest, a number lifted out of a sentence), or inside a longer line */
  const ownTexts = map.texts.filter(([, d]) => own.has(d)), any = map.texts.filter(([t]) => t.length > 7);
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = w.nextNode(); n; n = w.nextNode()) {
    const el = n.parentElement; if (!el || el.closest(`[${MARK}],script,style,noscript,option,[data-no-edit]`)) continue;
    const box = el.closest<HTMLElement>('p,li,dd,dt,h1,h2,h3,h4,h5,h6,figcaption,blockquote,small,a,button,label') ?? el, t = bare(box.textContent || '');
    if (t.length < 2 || done.has(box)) continue;
    const part = (t.length > 3 ? ownTexts.filter(([x]) => x.includes(t)) : []).sort((a, b) => a[0].length - b[0].length)[0]
      ?? any.filter(([x]) => t.includes(x)).sort((a, b) => b[0].length - a[0].length)[0];
    if (part) put(box, { doc: part[1], path: part[2] });
  }

  /* photos: a photo that fills its box is often under a shade, so the box takes the mark */
  const box = (im: Element): Element => {
    let el = im; const r = im.getBoundingClientRect(); if (!r.width) return im;
    for (let p = im.parentElement; p && p !== document.body && !/^(MAIN|BUTTON|A)$/.test(el.tagName); p = p.parentElement) {
      const q = p.getBoundingClientRect(); if (p.hasAttribute(MARK) || p.querySelectorAll('img').length > 1 || Math.abs(q.width - r.width) > r.width * .12 || Math.abs(q.height - r.height) > r.height * .25) break; el = p;
    }
    return el;
  };
  document.querySelectorAll<HTMLElement>('img,[style*="background-image"]').forEach(im => {
    const u = im.tagName === 'IMG' ? (im as HTMLImageElement).currentSrc || im.getAttribute('src') || im.getAttribute('data-src') || '' : /url\(["']?([^"')]+)/.exec(im.style.backgroundImage)?.[1] ?? '';
    const L = u && photos.get(photoKey(u)); if (L) settle(box(im) as HTMLElement, L);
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
    if (items.size < 2) return;
    const all = new Map<Element, string>(); items.forEach((els, k) => els.forEach(el => all.set(el, k)));
    const holds = (p: Element, k: string) => { for (const [el, q] of all) if (q !== k && p.contains(el)) return false; return true; };
    const tops = [...items].flatMap(([k, els]) => { const t = new Set<Element>(); els.forEach(el => { let e = el; while (e.parentElement && e.parentElement !== document.body && holds(e.parentElement, k)) e = e.parentElement; t.add(e); }); return [...t].map(e => [k, e] as const); });
    const rows = new Map<Element, (readonly [string, Element])[]>(); tops.forEach(x => { const p = x[1].parentElement!; rows.set(p, [...(rows.get(p) ?? []), x]); });
    rows.forEach(list => {
      if (list.length < 2) return;
      const [a, b] = list.map(x => x[1].getBoundingClientRect()), across = !!a.width && !!b.width && Math.abs(a.top - b.top) < a.height * .5;
      list.forEach(([k, el]) => {
        const order = g.startsWith('order:') ? g.slice(6) : '', leaf = done.get(el);
        const path = order ? `items[_key=="${map.order[order][k]}"]` : `${JSON.parse(g)[1]}[_key=="${k}"]`;
        /* an item that is itself one text or photo keeps its own mark (its box opens on a click) and can be dragged by it */
        if (leaf && !order && leaf.path !== path) return;
        if (leaf && order) return;
        const at: [string, string] = order ? ['order-' + order, 'ordering'] : [map.docs[JSON.parse(g)[0]][0], map.docs[JSON.parse(g)[0]][1]];
        el.setAttribute(MARK, createDataAttribute({ baseUrl: `${location.origin}/admin`, projectId: o.projectId, dataset: o.dataset, id: at[0], type: at[1], path }).toString());
        el.setAttribute(MINE, at[0]);
        /* side by side in Arabic: Sanity's dragging counts from the left, so those are moved in the list beside the page */
        if (across && o.rtl) el.setAttribute('data-sanity-drag-disable', '1'); else el.removeAttribute('data-sanity-drag-disable');
      });
    });
  });
  return done;
}
