'use client';
/* Optical edge: large Montserrat (and FF Shamel) letters carry built-in space on their start side, 3 to 12 px at
   title size, and how much depends on the letter (R, B, D wide; O, S small; A none). So a title never lines up with
   the label and text around it by CSS alone. This measures the first letter of each line of every start-aligned
   title once its font has loaded and pulls that line back by exactly its built-in space (in em, so it scales with
   the title). It works on the right edge in Arabic. The pull is a relative offset on the logical start side (.oe in
   globals.css): it moves nothing else on the page, and leaves transform and translate to the motion (GSAP resets
   translate on what it animates). */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const TITLES = 'h1, h2, h3, [data-optical]';
const MIN = 22;   // px: smaller type has a side space under a pixel

const cv = typeof document !== 'undefined' ? document.createElement('canvas').getContext('2d') : null;

/* the built-in space before the first letter of `word`, in px (positive: the ink starts inside the box) */
function bearing(word: string, el: Element, rtl: boolean) {
  if (!cv) return 0;
  const cs = getComputedStyle(el);
  cv.font = cs.font || `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
  cv.direction = rtl ? 'rtl' : 'ltr';
  cv.textAlign = 'start';
  const w = cs.textTransform === 'uppercase' ? word.toUpperCase() : cs.textTransform === 'lowercase' ? word.toLowerCase() : word;
  const m = cv.measureText(w);
  return rtl ? -m.actualBoundingBoxRight : -m.actualBoundingBoxLeft;
}

/* translation that the element's own ancestors below the title add (the motion's rise), to read the laid-out place */
function shift(el: Element | null, stop: Element) {
  let x = 0, y = 0;
  for (; el && el !== stop; el = el.parentElement) {
    const t = getComputedStyle(el).transform;
    if (t && t !== 'none') { const m = new DOMMatrixReadOnly(t); x += m.e; y += m.f; }
  }
  return { x, y };
}

/* a static element, or a relative one with no offset of its own, holding nothing placed against it */
function movable(el: HTMLElement) {
  const cs = getComputedStyle(el);
  if (cs.position !== 'static' && !(cs.position === 'relative' && !parseFloat(cs.left) && !parseFloat(cs.right))) return false;
  if (cs.position === 'static') for (const d of el.querySelectorAll('*')) if (/absolute|fixed/.test(getComputedStyle(d).position)) return false;
  return true;
}

function clear(root: ParentNode) {
  root.querySelectorAll<HTMLElement>('.oe').forEach(e => { e.classList.remove('oe'); e.style.removeProperty('--ox'); });
}

function align(title: HTMLElement, rtl: boolean) {
  const cs = getComputedStyle(title);
  if (parseFloat(cs.fontSize) < MIN || cs.display === 'none') return;
  const ta = cs.textAlign;
  if (!(ta === 'start' || ta === (rtl ? 'right' : 'left') || ta === 'justify')) return;

  /* first letter of each line, in reading order */
  const starts: { node: Text; i: number }[] = [];
  const walk = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
  const rg = document.createRange();
  let bottom = -Infinity;   // lowest edge of the line so far: a new line starts below most of it
  for (let n = walk.nextNode() as Text | null; n; n = walk.nextNode() as Text | null) {
    const pe = n.parentElement;
    if (!pe || pe.closest('[aria-hidden="true"]') || getComputedStyle(pe).position === 'absolute') continue;
    const sh = shift(pe, title);
    for (let i = 0; i < n.data.length; i++) {
      if (/\s/.test(n.data[i])) continue;
      rg.setStart(n, i); rg.setEnd(n, i + 1);
      const r = rg.getClientRects()[0];
      if (!r) continue;
      const top = r.top - sh.y;
      if (top > bottom - r.height * .5) { starts.push({ node: n, i }); bottom = top + r.height; } else bottom = Math.max(bottom, top + r.height);
    }
  }

  let base = 0;   // px the title itself is pulled by; inner lines move with it
  starts.forEach(({ node, i }, k) => {
    if (node.data.slice(0, i).trim()) return;   // a line that wraps inside a run of text cannot be pulled on its own
    /* the outermost element below the title that begins with this letter */
    let el: HTMLElement = node.parentElement!;
    const firstLetter = (e: Element) => { const t = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let x = t.nextNode() as Text | null; x; x = t.nextNode() as Text | null) { const j = x.data.search(/\S/); if (j >= 0) return x === node && j === i; } return false; };
    while (el.parentElement && el.parentElement !== title && firstLetter(el.parentElement)) el = el.parentElement;
    const target = k === 0 && firstLetter(title) ? title : el;
    if (!movable(target)) return;
    const word = node.data.slice(i).split(/\s/)[0];
    const b = bearing(word, node.parentElement!, rtl);
    const px = target === title ? -b : base - b;
    if (target === title) base = b;
    if (Math.abs(px) < .5) return;
    const fs = parseFloat(getComputedStyle(target).fontSize);
    target.classList.add('oe');
    target.style.setProperty('--ox', `${(px / fs).toFixed(4)}em`);
  });
}

function run() {
  const main = document.body;
  clear(main);
  /* each title's own direction: English blocks inside Arabic pages (dir="ltr") line up on their left edge */
  main.querySelectorAll<HTMLElement>(TITLES).forEach(t => { if (!t.closest('[data-optical="off"]')) align(t, getComputedStyle(t).direction === 'rtl'); });
}

export default function OpticalEdge() {
  const path = usePathname();
  useEffect(() => {
    let raf = 0, tm = 0, live = true;
    const go = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => requestAnimationFrame(() => { if (live) run(); })); };
    document.fonts.ready.then(go);
    const onResize = () => { clearTimeout(tm); tm = window.setTimeout(go, 200); };
    window.addEventListener('resize', onResize);
    /* titles whose text changes after load (People overlay, Work filters) are measured again */
    const touches = (n: Node) => { const e = n instanceof Element ? n : n.parentElement; return !!e && (!!e.closest(TITLES) || !!e.querySelector?.(TITLES)); };
    const mo = new MutationObserver(rs => { if (rs.some(r => touches(r.target) || [...r.addedNodes].some(touches))) onResize(); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => { live = false; cancelAnimationFrame(raf); clearTimeout(tm); mo.disconnect(); window.removeEventListener('resize', onResize); };
  }, [path]);
  return null;
}
