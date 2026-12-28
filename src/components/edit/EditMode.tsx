'use client';
/* The website inside /admin: a text or photo under the pointer gets an orange frame, a click opens its box beside the page, and an
   item of a list can be dragged to another place. Loaded only for someone signed in to /admin. */
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { EditMap } from '@/lib/cms/editmap';
import { NUMBERED } from '@/lib/cms/marks';
import { DRAG, MARK, loosely, tagPage, type Item, type Spot } from './tag';
import { hear, say, type Down } from './talk';

const LOOK = `dao-edit{position:fixed;inset:0;pointer-events:none;z-index:2147480000;font:500 12px/1 var(--font-body),system-ui,sans-serif;direction:ltr}
dao-edit>i{position:fixed;display:none;box-sizing:border-box;border:2px solid #e98700;border-radius:2px}dao-edit>i[data-on]{display:block}
dao-edit>i.pick{border-style:solid;box-shadow:0 0 0 4px rgba(233,135,0,.25)}dao-edit>i.lift{border-style:dashed;background:rgba(233,135,0,.12)}dao-edit>i.drop{border:0;background:#e98700;border-radius:3px}
dao-edit>b{position:fixed;display:none;padding:6px 9px;background:#e98700;color:#231d14;border-radius:3px;font-weight:600;white-space:nowrap}dao-edit>b[data-on]{display:block}
html[data-edit-on] [data-edit]{cursor:pointer;pointer-events:auto!important}
dao-edit>nav{position:fixed;display:none;gap:1px;padding:3px;background:#231d14;border-radius:4px;pointer-events:auto;box-shadow:0 4px 16px rgba(35,29,20,.35)}dao-edit>nav[data-on]{display:flex}
dao-edit>nav button{all:unset;cursor:pointer;color:#f5f0e9;font:600 13px/1 var(--font-body),system-ui,sans-serif;padding:9px 10px;border-radius:3px;white-space:nowrap}dao-edit>nav button:hover,dao-edit>nav button:focus-visible{background:#e98700;color:#231d14}
dao-add{display:none}html[data-edit-on] dao-add{display:flex;flex-wrap:wrap;align-items:center;gap:12px 20px;margin:0 0 28px;padding:16px;border:2px dashed #e98700;border-radius:4px;direction:ltr;font:500 15px/1.4 var(--font-body),system-ui,sans-serif;color:#2b2b2b}
dao-add button{all:unset!important;cursor:pointer!important;background:#e98700!important;color:#231d14!important;font-weight:700!important;padding:14px 22px!important;border-radius:4px!important}dao-add button:hover,dao-add button:focus-visible{background:#ffa21f!important}
.dao-g{display:none}html:not([data-edit-on]) :is(.dao-e,.dao-g){display:none!important}
html[data-edit-on] .dao-g{display:inline-flex;align-items:center;justify-content:center;gap:10px;box-sizing:border-box;padding:12px 18px;border:2px dashed #e98700;border-radius:4px;background:rgba(233,135,0,.1);color:#2b2b2b;font:600 15px/1.35 var(--font-body),system-ui,sans-serif;letter-spacing:0;text-transform:none;text-shadow:none;text-align:center;opacity:1}
html[data-edit-on] .dao-g b{color:#c96f00;font:600 22px/1 var(--font-body),system-ui,sans-serif;display:inline;margin:0}html[data-edit-on] .dao-g:hover{background:rgba(233,135,0,.24)}
html[data-edit-on] .dao-g.dao-gc{display:flex;width:100%;min-height:220px}html[data-edit-on] .pj-full .dao-gc{margin:0 var(--pad);width:auto;min-height:300px}html[data-edit-on] .pj-pair .dao-gc{flex:1 1 0;min-height:260px}
html[data-edit-on] .dao-g.dao-gp{position:absolute;inset:0;width:100%;height:100%}html[data-edit-on] .dao-g.dao-gt{display:flex;width:100%;min-height:120px}html[data-edit-on] .dao-g.dao-gb{display:flex;margin:28px var(--pad);min-height:64px}html[data-edit-on] .cs .dao-g.dao-gb{margin:28px 0}
html[data-edit-on] .dao-g.dao-gh{position:absolute;z-index:3;top:22vh;left:var(--pad);min-height:110px;min-width:min(420px,70vw);background:#f5f0e9}html[data-edit-on] .pj-h.noimg:has(.dao-gh){flex-direction:column;align-items:flex-start;justify-content:flex-end;padding-top:calc(20vh + 52px)}html[data-edit-on] .pj-h.noimg .dao-gh{position:relative;top:auto;left:auto;margin:0 var(--pad) 26px;min-height:170px;min-width:min(620px,70vw);background:rgba(233,135,0,.1)}html[data-edit-on] .cs-hero:has(.dao-gh){background:#3a3024}html[data-edit-on] .cs-hero .t .dao-g{background:#f5f0e9;margin:4px 0}
html[data-edit-on] [data-unfilled]{outline:2px dashed rgba(233,135,0,.6);outline-offset:8px}html[data-dragging],html[data-dragging] *{cursor:grabbing!important;user-select:none!important}`;

/* Our Work: a button above the projects. Outside the page's own markup, so nothing of it can reach a visitor */
function addBar(path: string) {
  const head = /^\/(en|ar)\/work$/.test(path) ? document.getElementById('wkHead') : null; if (!head || document.querySelector('dao-add')) return;
  const e = document.createElement('dao-add'), b = document.createElement('button'), t = document.createElement('span'); b.type = 'button'; b.textContent = '+ Add a project'; b.dataset.testid = 'work-add'; t.textContent = 'Drag a project to change its place.';
  b.addEventListener('click', () => { const c = document.querySelector<HTMLElement>('#wkChips .on')?.dataset.c; say(window.parent, { dao: 'new', sector: c && c !== 'all' ? c : '' }); }); e.append(b, t); head.after(e);
}

export default function EditMode() {
  const path = usePathname(), router = useRouter(), go = useRef(router); go.current = router;
  const map = useRef<EditMap | null>(null), load = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    let live = true, t = 0, busy = false, numbered: Document | null = null;
    const mo = new MutationObserver(ms => { if (!busy && ms.some(m => !(m.target as Element).closest?.('dao-edit'))) later(); });
    const now = () => { if (!live || !map.current) return; busy = true; mo.disconnect(); tagPage(map.current, numbered); addBar(path); busy = false; mo.observe(document.body, { childList: true, subtree: true, characterData: true }); document.documentElement.setAttribute('data-edit-ready', path); };
    const later = () => { clearTimeout(t); t = window.setTimeout(now, 350); };
    load.current = async () => {
      const [r, n] = await Promise.all([fetch(`/admin/api/edit-map?path=${encodeURIComponent(path)}`, { cache: 'no-store' }), fetch(path, { cache: 'no-store', headers: { [NUMBERED]: path } }).then(x => (x.ok ? x.text() : ''), () => '')]);
      if (r.ok && live) { map.current = await r.json(); numbered = n ? new DOMParser().parseFromString(n, 'text/html') : null; later(); }
    };
    map.current = null; load.current(); addEventListener('resize', later); say(window.parent, { dao: 'here', path });
    return () => { live = false; clearTimeout(t); mo.disconnect(); removeEventListener('resize', later); document.querySelector('dao-add')?.remove(); };
  }, [path]);

  useEffect(() => {
    const root = document.documentElement, ui = document.createElement('dao-edit'), make = (n: string, c = '') => { const e = document.createElement(n); e.className = c; ui.append(e); return e; };
    const frame = make('i'), pick = make('i', 'pick'), lift = make('i', 'lift'), drop = make('i', 'drop'), tip = make('b'), bar = make('nav'); document.body.append(ui);
    let on = true, hot: Element | null = null, chosen: Element | null = null, raf = 0, again = 0, hint = 0, barOf: Element | null = null; root.setAttribute('data-edit-on', '');
    let drag: { el: HTMLElement; item: Item; x: number; y: number; id: number; moving: boolean; to: { near: string; after: boolean } | null } | null = null, px = 0, py = 0;
    const at = (e: HTMLElement, r: { left: number; top: number; width: number; height: number } | null, pad = 0) => { if (!r) return e.removeAttribute('data-on'); e.setAttribute('data-on', ''); e.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`; };
    const seen = (el: Element | null) => (el?.isConnected ? el.getBoundingClientRect() : null);
    const draw = () => {
      raf = 0; const h = on && !drag?.moving && hot?.hasAttribute(MARK) ? seen(hot) : null; at(frame, h, 3); at(pick, on && chosen !== hot ? seen(chosen) : null, 3); at(lift, drag?.moving ? seen(drag.el) : null);
      const it = hot?.closest(`[${DRAG}]`); if (h && !drag?.moving) { tip.textContent = picks(hot!) ? 'Click to show these, click again to change the words' : it ? 'Click to change, drag to move' : 'Click to change'; tip.setAttribute('data-on', ''); tip.style.left = Math.max(4, Math.min(h.left - 3, innerWidth - 200)) + 'px'; tip.style.top = (h.top > 32 ? h.top - 29 : Math.min(innerHeight - 30, Math.max(4, h.top + 4))) + 'px'; } else if (!drag?.moving && !hint) tip.removeAttribute('data-on');
      tools(h ? it as HTMLElement | null : null);
      if (h || chosen || drag?.moving) raf = requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
    /* what a person sees at this point. Shades, films and whole layers that let clicks fall through lie over many texts and photos, so
       the topmost element of the browser's own search is not enough: look through them, down to the first solid ground */
    const visible = (el: Element | null) => { let o = 1; for (let e = el; e && o > .05; e = e.parentElement) o *= +getComputedStyle(e).opacity; return o > .05; };
    const solid = (el: Element) => { const m = /rgba?\(([^)]+)\)/.exec(getComputedStyle(el).backgroundColor)?.[1].split(/[,/]\s*/); return !!m && (m[3] === undefined || +m[3] > .8) && visible(el); };
    const find = (x: number, y: number, what = MARK): Element | null => { for (const t of document.elementsFromPoint(x, y)) { if (t.closest('dao-edit')) continue; const m = t.closest(`[${what}]`); if (m && visible(t)) return m; if (solid(t)) return null; } return null; };
    /* the sector and view buttons of Our Work still choose what is shown; a click on the one already chosen opens its words */
    const picks = (el: Element) => !!el.closest('.wkx-bar button:not(.on)');
    const under = (e: MouseEvent) => find(e.clientX, e.clientY);
    const mine = (e: Event) => e.target instanceof Element && !!e.target.closest('dao-edit,dao-add');

    /* the small bar on an item: move it, add after it, take it out */
    const peers = (el: HTMLElement, k: Item) => [...document.querySelectorAll<HTMLElement>(`[${DRAG}]`)].map(x => ({ el: x, k: JSON.parse(x.getAttribute(DRAG)!) as Item })).filter(x => x.k[0] === k[0] && x.k[2] === k[2] && (loosely(k) || x.el.parentElement === el.parentElement));
    const tools = (el: HTMLElement | null) => {
      if (!el) { bar.removeAttribute('data-on'); barOf = null; return; }
      if (barOf !== el) {
        barOf = el; bar.replaceChildren(); const k = JSON.parse(el.getAttribute(DRAG)!) as Item, L = peers(el, k), i = L.findIndex(x => x.el === el), order = k[0].startsWith('order-'), flat = order || k[2] === 'photos';
        const put = (t: string, f: () => void) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.addEventListener('click', f); bar.append(b); }, to = (j: number, after: boolean) => () => say(window.parent, { dao: 'move', item: k, near: L[j].k[3], after });
        const page = order && el.closest('#wkOut') ? (el.closest('a[href]') ?? el.querySelector('a[href]'))?.getAttribute('href') : null; if (page) put('Open page', () => go.current.push(page));
        if (i > 1 && order) put('First', to(0, false)); if (i > 0) put(flat ? 'Earlier' : 'Up', to(i - 1, false)); if (i > -1 && i < L.length - 1) put(flat ? 'Later' : 'Down', to(i + 1, true));
        if (k[1] === 'project' && !flat) put('+ Add below', () => say(window.parent, { dao: 'add', item: k })); if (k[1] === 'project') put('Take out', () => { hot = null; say(window.parent, { dao: 'drop', item: k }); });
      }
      if (!bar.childElementCount) return bar.removeAttribute('data-on'); bar.setAttribute('data-on', ''); const r = el.getBoundingClientRect();
      const x = Math.max(4, Math.min(r.right, innerWidth) - bar.offsetWidth - 8), low = Math.min(r.bottom - 42, innerHeight - 46); let y = Math.max(r.top + 8, 6);
      /* where a menu or a fixed line covers the top of the item, the bar stands below it: the way to it must not lead over something else */
      if (r.top < 200) for (; y < low; y += 22) if (find(x + 6, y + 2)?.closest(`[${DRAG}]`) === el) break;
      bar.style.left = x + 'px'; bar.style.top = Math.max(6, Math.min(y, low)) + 'px';
    };

    /* the items of the same list that stand beside this one */
    const mates = (d: NonNullable<typeof drag>) => peers(d.el, d.item);
    const aim = () => {
      if (!drag) return; const L = mates(drag).map(m => ({ ...m, r: m.el.getBoundingClientRect() })).filter(m => m.r.width && m.r.height); if (!L.length) return;
      const near = L.reduce((a, b) => { const d = (r: DOMRect) => Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom)); return d(b.r) < d(a.r) ? b : a; }), i = L.indexOf(near), r = near.r;
      /* beside each other: no shared width, some shared height. Also at the end of a row and where one column hangs lower */
      const across = [L[i + 1]?.r, L[i - 1]?.r].some(n => n && (n.left > r.right - 4 || n.right < r.left + 4) && Math.min(n.bottom, r.bottom) - Math.max(n.top, r.top) > Math.min(n.height, r.height) * .3), rtl = getComputedStyle(near.el.parentElement!).direction === 'rtl';
      const after = across ? (px > r.left + r.width / 2) !== rtl : py > r.top + r.height / 2;
      const stays = near.el === drag.el || (after ? L[i + 1] : L[i - 1])?.el === drag.el; drag.to = stays ? null : { near: near.k[3], after };
      const right = across && after !== rtl; at(drop, across ? { left: (right ? r.right : r.left) - 3, top: r.top, width: 6, height: r.height } : { left: r.left, top: (after ? r.bottom : r.top) - 3, width: r.width, height: 6 });
      tip.textContent = !drag.to ? 'It stays here' : 'Let go to put it here'; tip.setAttribute('data-on', ''); tip.style.left = Math.min(px + 14, innerWidth - 170) + 'px'; tip.style.top = Math.min(py + 16, innerHeight - 30) + 'px';
    };
    const edge = () => { if (!drag?.moving) return; const v = py < 70 ? -14 : py > innerHeight - 70 ? 14 : 0; if (v) { scrollBy(0, v); aim(); } requestAnimationFrame(edge); };
    const end = () => { if (!drag) return; const d = drag; drag = null; root.removeAttribute('data-dragging'); at(drop, null); at(lift, null); tip.removeAttribute('data-on'); wake(); return d; };

    const over = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (drag && !drag.moving && e.buttons === 0) drag = null;
      if (drag && !drag.moving && Math.hypot(px - drag.x, py - drag.y) > 8) { drag.moving = true; root.setAttribute('data-dragging', ''); wake(); edge(); }
      if (drag?.moving) { e.preventDefault(); aim(); return; }
      if (mine(e)) return; look();
    };
    const look = () => { const h = on ? find(px, py) : null; if (h !== hot) { hot = h; wake(); } };
    /* the page moved under a pointer that stands still */
    let rolled = 0; const roll = () => { if (!rolled && !drag?.moving) rolled = requestAnimationFrame(() => { rolled = 0; look(); }); };
    const down = (e: PointerEvent) => { if (!on || e.button || e.pointerType === 'touch' || mine(e)) return; const el = find(e.clientX, e.clientY, DRAG) as HTMLElement | null; if (el) drag = { el, item: JSON.parse(el.getAttribute(DRAG)!), x: e.clientX, y: e.clientY, id: e.pointerId, moving: false, to: null }; };
    let quiet = 0;
    const up = () => { const d = end(); if (!d?.moving) return; quiet = Date.now(); if (d.to) say(window.parent, { dao: 'move', item: d.item, ...d.to }); };
    const click = (e: MouseEvent) => { if (!on) return; if (Date.now() - quiet < 300) { e.preventDefault(); e.stopImmediatePropagation(); return; } if (mine(e)) return; const el = under(e);
      if (!el) { if (!(e.target instanceof Element && e.target.closest('a,button,input,label,select'))) { clearTimeout(hint); tip.textContent = 'Nothing to change just here. Point at a text or a photo.'; tip.setAttribute('data-on', ''); tip.style.left = Math.max(4, Math.min(e.clientX + 12, innerWidth - 370)) + 'px'; tip.style.top = Math.min(e.clientY + 14, innerHeight - 30) + 'px'; hint = window.setTimeout(() => { hint = 0; tip.removeAttribute('data-on'); }, 2200); } return; }
      if (picks(el)) return;
      e.preventDefault(); e.stopImmediatePropagation(); const act = el.getAttribute('data-do'), [id, type, path] = JSON.parse(el.getAttribute(MARK)!) as Spot;
      if (act === 'photos') return say(window.parent, { dao: 'photos', id }); if (act === 'add') return say(window.parent, { dao: 'add', item: [id, type, path, ''] });
      chosen = el; wake(); say(window.parent, { dao: 'open', spot: JSON.parse(el.getAttribute(MARK)!) }); };
    const still = (e: Event) => { if (on && !mine(e) && e.target instanceof Element && e.target.closest(`[${DRAG}],[${MARK}]`)) e.preventDefault(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    const out = () => { hot = null; };
    addEventListener('pointermove', over, true); addEventListener('pointerdown', down, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', end, true); addEventListener('click', click, true); addEventListener('dragstart', still, true); addEventListener('keydown', key, true); document.addEventListener('pointerleave', out); addEventListener('scroll', roll, { passive: true, capture: true });
    const quit = hear<Down>(() => window.parent, m => {
      if (m.dao === 'go' && m.path !== location.pathname) go.current.push(m.path);
      if (m.dao === 'edit') { on = m.on; root.toggleAttribute('data-edit-on', on); hot = null; if (!on) chosen = null; wake(); }
      /* something was changed: fetch the page as it now stands, without leaving the place on the page */
      if (m.dao === 'again') { clearTimeout(again); again = window.setTimeout(() => { go.current.refresh(); load.current(); }, 60); }
      if (m.dao === 'show') { const el = [...document.querySelectorAll(`[${MARK}]`)].find(x => { const s = JSON.parse(x.getAttribute(MARK)!) as Spot; return s[0] === m.spot[0] && s[2].startsWith(m.spot[2]); }); chosen = el ?? null; if (el) { const r = el.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) el.scrollIntoView({ block: 'center' }); } wake(); }
    });
    return () => { quit(); cancelAnimationFrame(raf); clearTimeout(again); ui.remove(); root.removeAttribute('data-edit-on'); removeEventListener('pointermove', over, true); removeEventListener('pointerdown', down, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', end, true); removeEventListener('click', click, true); removeEventListener('dragstart', still, true); removeEventListener('keydown', key, true); document.removeEventListener('pointerleave', out); removeEventListener('scroll', roll, true); clearTimeout(hint); cancelAnimationFrame(rolled); };
  }, []);
  return <style>{LOOK}</style>;
}
