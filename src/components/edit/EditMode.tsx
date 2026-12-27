'use client';
/* The website inside /admin: a text or photo under the pointer gets an orange frame, a click opens its box beside the page, and an
   item of a list can be dragged to another place. Loaded only for someone signed in to /admin. */
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import type { EditMap } from '@/lib/cms/editmap';
import { NUMBERED } from '@/lib/cms/marks';
import { DRAG, MARK, tagPage, type Item, type Spot } from './tag';
import { hear, say, type Down } from './talk';

const LOOK = `dao-edit{position:fixed;inset:0;pointer-events:none;z-index:2147480000;font:500 12px/1 var(--font-body),system-ui,sans-serif;direction:ltr}
dao-edit>i{position:fixed;display:none;box-sizing:border-box;border:2px solid #e98700;border-radius:2px}dao-edit>i[data-on]{display:block}
dao-edit>i.pick{border-style:solid;box-shadow:0 0 0 4px rgba(233,135,0,.25)}dao-edit>i.lift{border-style:dashed;background:rgba(233,135,0,.12)}dao-edit>i.drop{border:0;background:#e98700;border-radius:3px}
dao-edit>b{position:fixed;display:none;padding:6px 9px;background:#e98700;color:#231d14;border-radius:3px;font-weight:600;white-space:nowrap}dao-edit>b[data-on]{display:block}
html[data-edit-on] [data-edit]{cursor:pointer}html[data-dragging],html[data-dragging] *{cursor:grabbing!important;user-select:none!important}`;

export default function EditMode() {
  const path = usePathname(), router = useRouter(), go = useRef(router); go.current = router;
  const map = useRef<EditMap | null>(null), load = useRef<() => Promise<void>>(async () => {});

  useEffect(() => {
    let live = true, t = 0, busy = false, numbered: Document | null = null;
    const mo = new MutationObserver(ms => { if (!busy && ms.some(m => !(m.target as Element).closest?.('dao-edit'))) later(); });
    const now = () => { if (!live || !map.current) return; busy = true; mo.disconnect(); tagPage(map.current, numbered); busy = false; mo.observe(document.body, { childList: true, subtree: true, characterData: true }); document.documentElement.setAttribute('data-edit-ready', path); };
    const later = () => { clearTimeout(t); t = window.setTimeout(now, 350); };
    load.current = async () => {
      const [r, n] = await Promise.all([fetch(`/admin/api/edit-map?path=${encodeURIComponent(path)}`, { cache: 'no-store' }), fetch(path, { cache: 'no-store', headers: { [NUMBERED]: path } }).then(x => (x.ok ? x.text() : ''), () => '')]);
      if (r.ok && live) { map.current = await r.json(); numbered = n ? new DOMParser().parseFromString(n, 'text/html') : null; later(); }
    };
    map.current = null; load.current(); addEventListener('resize', later); say(window.parent, { dao: 'here', path });
    return () => { live = false; clearTimeout(t); mo.disconnect(); removeEventListener('resize', later); };
  }, [path]);

  useEffect(() => {
    const root = document.documentElement, ui = document.createElement('dao-edit'), make = (n: string, c = '') => { const e = document.createElement(n); e.className = c; ui.append(e); return e; };
    const frame = make('i'), pick = make('i', 'pick'), lift = make('i', 'lift'), drop = make('i', 'drop'), tip = make('b'); document.body.append(ui);
    let on = true, hot: Element | null = null, chosen: Element | null = null, raf = 0, again = 0; root.setAttribute('data-edit-on', '');
    let drag: { el: HTMLElement; item: Item; x: number; y: number; id: number; moving: boolean; before: string | null | undefined } | null = null, px = 0, py = 0;
    const at = (e: HTMLElement, r: { left: number; top: number; width: number; height: number } | null, pad = 0) => { if (!r) return e.removeAttribute('data-on'); e.setAttribute('data-on', ''); e.style.cssText = `left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px`; };
    const seen = (el: Element | null) => (el?.isConnected ? el.getBoundingClientRect() : null);
    const draw = () => {
      raf = 0; const h = on && !drag?.moving && hot?.hasAttribute(MARK) ? seen(hot) : null; at(frame, h, 3); at(pick, on && chosen !== hot ? seen(chosen) : null, 3); at(lift, drag?.moving ? seen(drag.el) : null);
      const it = hot?.closest(`[${DRAG}]`); if (h && !drag?.moving) { tip.textContent = it ? 'Click to change, drag to move' : 'Click to change'; tip.setAttribute('data-on', ''); tip.style.left = Math.max(4, Math.min(h.left - 3, innerWidth - 200)) + 'px'; tip.style.top = (h.top > 32 ? h.top - 29 : Math.min(innerHeight - 30, Math.max(4, h.top + 4))) + 'px'; } else if (!drag?.moving) tip.removeAttribute('data-on');
      if (h || chosen || drag?.moving) raf = requestAnimationFrame(draw);
    };
    const wake = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const under = (e: Event) => (e.target instanceof Element ? e.target.closest(`[${MARK}]`) : null);

    /* the items of the same list that stand beside this one */
    const mates = (d: NonNullable<typeof drag>) => [...document.querySelectorAll<HTMLElement>(`[${DRAG}]`)].map(el => ({ el, k: JSON.parse(el.getAttribute(DRAG)!) as Item })).filter(x => x.k[0] === d.item[0] && x.k[2] === d.item[2] && x.el.parentElement === d.el.parentElement);
    const aim = () => {
      if (!drag) return; const L = mates(drag).map(m => ({ ...m, r: m.el.getBoundingClientRect() })).filter(m => m.r.width && m.r.height); if (!L.length) return;
      const near = L.reduce((a, b) => { const d = (r: DOMRect) => Math.hypot(Math.max(r.left - px, 0, px - r.right), Math.max(r.top - py, 0, py - r.bottom)); return d(b.r) < d(a.r) ? b : a; }), i = L.indexOf(near), r = near.r;
      const next = L[i + 1]?.r ?? L[i - 1]?.r, across = !!next && Math.abs(next.top - r.top) < r.height * .5, rtl = getComputedStyle(near.el.parentElement!).direction === 'rtl';
      const after = across ? (px > r.left + r.width / 2) !== rtl : py > r.top + r.height / 2;
      const to = after ? L[i + 1] : near; drag.before = to ? to.k[3] : null;
      if (to?.el === drag.el || (after && near.el === drag.el)) drag.before = undefined;
      const right = across && after !== rtl; at(drop, across ? { left: (right ? r.right : r.left) - 3, top: r.top, width: 6, height: r.height } : { left: r.left, top: (after ? r.bottom : r.top) - 3, width: r.width, height: 6 });
      tip.textContent = drag.before === undefined ? 'It stays here' : 'Let go to put it here'; tip.setAttribute('data-on', ''); tip.style.left = Math.min(px + 14, innerWidth - 170) + 'px'; tip.style.top = Math.min(py + 16, innerHeight - 30) + 'px';
    };
    const edge = () => { if (!drag?.moving) return; const v = py < 70 ? -14 : py > innerHeight - 70 ? 14 : 0; if (v) { scrollBy(0, v); aim(); } requestAnimationFrame(edge); };
    const end = () => { if (!drag) return; const d = drag; drag = null; root.removeAttribute('data-dragging'); at(drop, null); at(lift, null); tip.removeAttribute('data-on'); wake(); return d; };

    const over = (e: PointerEvent) => {
      px = e.clientX; py = e.clientY;
      if (drag && !drag.moving && e.buttons === 0) drag = null;
      if (drag && !drag.moving && Math.hypot(px - drag.x, py - drag.y) > 8) { drag.moving = true; root.setAttribute('data-dragging', ''); wake(); edge(); }
      if (drag?.moving) { e.preventDefault(); aim(); return; }
      const h = on ? under(e) : null; if (h !== hot) { hot = h; wake(); }
    };
    const down = (e: PointerEvent) => { if (!on || e.button || e.pointerType === 'touch' || !(e.target instanceof Element)) return; const el = e.target.closest<HTMLElement>(`[${DRAG}]`); if (el) drag = { el, item: JSON.parse(el.getAttribute(DRAG)!), x: e.clientX, y: e.clientY, id: e.pointerId, moving: false, before: undefined }; };
    let quiet = 0;
    const up = () => { const d = end(); if (!d?.moving) return; quiet = Date.now(); if (d.before !== undefined) say(window.parent, { dao: 'move', item: d.item, before: d.before }); };
    const click = (e: MouseEvent) => { if (!on) return; if (Date.now() - quiet < 300) { e.preventDefault(); e.stopImmediatePropagation(); return; } const el = under(e); if (!el) return; e.preventDefault(); e.stopImmediatePropagation(); chosen = el; wake(); say(window.parent, { dao: 'open', spot: JSON.parse(el.getAttribute(MARK)!) }); };
    const still = (e: Event) => { if (on && e.target instanceof Element && e.target.closest(`[${DRAG}],[${MARK}]`)) e.preventDefault(); };
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') end(); };
    const out = () => { hot = null; };
    addEventListener('pointermove', over, true); addEventListener('pointerdown', down, true); addEventListener('pointerup', up, true); addEventListener('pointercancel', end, true); addEventListener('click', click, true); addEventListener('dragstart', still, true); addEventListener('keydown', key, true); document.addEventListener('pointerleave', out);
    const quit = hear<Down>(() => window.parent, m => {
      if (m.dao === 'go' && m.path !== location.pathname) go.current.push(m.path);
      if (m.dao === 'edit') { on = m.on; root.toggleAttribute('data-edit-on', on); hot = null; if (!on) chosen = null; wake(); }
      /* something was changed: fetch the page as it now stands, without leaving the place on the page */
      if (m.dao === 'again') { clearTimeout(again); again = window.setTimeout(() => { go.current.refresh(); load.current(); }, 60); }
      if (m.dao === 'show') { const el = [...document.querySelectorAll(`[${MARK}]`)].find(x => { const s = JSON.parse(x.getAttribute(MARK)!) as Spot; return s[0] === m.spot[0] && s[2].startsWith(m.spot[2]); }); chosen = el ?? null; if (el) { const r = el.getBoundingClientRect(); if (r.bottom < 80 || r.top > innerHeight - 80) el.scrollIntoView({ block: 'center' }); } wake(); }
    });
    return () => { quit(); cancelAnimationFrame(raf); clearTimeout(again); ui.remove(); root.removeAttribute('data-edit-on'); removeEventListener('pointermove', over, true); removeEventListener('pointerdown', down, true); removeEventListener('pointerup', up, true); removeEventListener('pointercancel', end, true); removeEventListener('click', click, true); removeEventListener('dragstart', still, true); removeEventListener('keydown', key, true); document.removeEventListener('pointerleave', out); };
  }, []);
  return <style>{LOOK}</style>;
}
