'use client';
/* The projects explorer: the prototype's V.projects (reference/app.js) in one scope.
   - hero: the film (content/work-film.json) crossfades with a slow push-in, "Now showing" names each
   - sectors: the tiles open from the bottom; a tile filters the explorer below
   - explorer: sector chips, search, Gallery / Index; cards open from the bottom as they arrive
   - Index: a small picture follows the pointer over a row
   - the bar sits under the header while the header shows
   - back from a project, the explorer opens as it was left (sector, view, place) */
import { useEffect, useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { whenShown } from '@/components/motion/pageShown';
import { listHTML, type WorkData } from '@/lib/workList';
import { coverPosition } from '@/lib/cover';

const KEY = 'dao:wkst';
/* header film (client, 16 Dec): each photo holds 8 s and crossfades over 2.4 s; the push-in lasts until the next has faded in */
const HOLD = 8, FADE = 2.4;

export default function WorkMotion({ className, d, children }: { className: string; d: WorkData; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  /* the list changes under an open page only in the editor: draw it again as it is filtered now */
  const list = useRef(d), again = useRef<(() => void) | null>(null);
  useEffect(() => { if (list.current === d) return; list.current = d; again.current?.(); }, [d]);
  useSectionMotion(() => {
    const el = root.current!;
    const one = <E extends Element = HTMLElement>(s: string) => el.querySelector<E>(s)!;
    const all = <E extends Element = HTMLElement>(s: string) => Array.from(el.querySelectorAll<E>(s));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const offs: (() => void)[] = [];
    const H = d.film;

    /* hero film */
    const sl = all<HTMLImageElement>('#wkSl img'), now = one('#wkNow');
    /* each photo is framed on its focal point, so a roofline is never cut (content/focus.json) */
    const fit = (k: number) => { const im = sl[k]; if (im?.naturalWidth) im.style.objectPosition = coverPosition(H[k].f, im.naturalWidth, im.naturalHeight, im.clientWidth, im.clientHeight); };
    /* nothing over the building (client, 16 Dec): the title and intro stay inside the photo's open sky.
       Where the sky ends on this screen is worked out from the photo's framing; the type shrinks until the block fits. */
    const tx = one('.wk-tx'), h1 = tx.querySelector('h1')!, para = tx.querySelector('p')!;
    const fitText = () => {
      h1.style.fontSize = ''; para.style.fontSize = ''; tx.style.maxWidth = '';
      const im = sl[0], sky = H[0]?.sky;
      if (!sky || !im?.naturalWidth) return;
      const cw = im.clientWidth, ch = im.clientHeight, s = Math.max(cw / im.naturalWidth, ch / im.naturalHeight);
      const w = im.naturalWidth * s, h = im.naturalHeight * s;
      const [px, py] = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100);
      const bottom = (ch - h) * (isNaN(py) ? .5 : py) + sky[1] * h - 28, right = (cw - w) * (isNaN(px) ? .5 : px) + sky[0] * w - 28;
      const maxW = Math.max(220, Math.min(980, right - tx.offsetLeft));
      tx.style.maxWidth = maxW + 'px';
      const lines = Array.from(h1.querySelectorAll<HTMLElement>('.ln > span'));
      let fs = parseFloat(getComputedStyle(h1).fontSize), pf = parseFloat(getComputedStyle(para).fontSize);
      const over = () => tx.offsetTop + tx.offsetHeight > bottom || lines.some(l => l.scrollWidth > maxW + 1);
      for (let i = 0; i < 60 && over(); i++) {
        /* the title gives way first, down to a size that still reads as a headline; then the intro */
        if (fs > 64) { fs *= .96; h1.style.fontSize = fs + 'px'; }
        else if (pf > 15) { pf *= .96; para.style.fontSize = pf + 'px'; }
        else if (fs > 40) { fs *= .96; h1.style.fontSize = fs + 'px'; }
        else break;
      }
    };
    const fitAll = () => { sl.forEach((_, k) => fit(k)); fitText(); };
    document.fonts?.ready.then(fitText);
    sl.forEach((im, k) => im.addEventListener('load', () => fit(k)));
    fitAll(); addEventListener('resize', fitAll); offs.push(() => removeEventListener('resize', fitAll));
    const load = (k: number) => { const im = sl[k]; if (im?.dataset.src) { im.src = im.dataset.src; delete im.dataset.src; } };
    let si = 0;
    const showS = () => {
      load(si); load((si + 1) % sl.length);
      sl.forEach((im, k) => {
        if (k === si) { gsap.to(im, { opacity: 1, duration: reduce ? 0 : FADE, ease: 'power2.out' }); if (!reduce && sl.length > 1) gsap.fromTo(im, { scale: 1.12 }, { scale: 1, duration: HOLD + FADE, ease: 'none' }); }
        else gsap.to(im, { opacity: 0, duration: reduce ? 0 : FADE });
      });
      now.textContent = H[si].N; si = (si + 1) % sl.length;
    };
    showS();
    // one still photo (client, 16 Dec): the film only runs when there is more than one
    if (!reduce && sl.length > 1) { const film = setInterval(showS, HOLD * 1000); offs.push(() => clearInterval(film)); }

    /* explorer */
    const out = one('#wkOut'), chips = one('#wkChips');
    let cat = 'all', view = 'g', q = '', trigs: ScrollTrigger[] = [];
    function render(anim: boolean) {
      trigs.forEach(t => t.kill()); trigs = [];
      const r = listHTML(list.current, cat, view, q);
      one('#wkT').innerHTML = r.title; one('#wkC').textContent = r.count; out.innerHTML = r.out;
      if (!reduce) {
        const ims = Array.from(out.querySelectorAll<HTMLElement>('.pc2 .im')).filter(im => im.getBoundingClientRect().top > innerHeight * .95);
        gsap.set(ims, { clipPath: 'inset(100% 0% 0% 0%)' });
        if (ims.length) trigs = ScrollTrigger.batch(ims, { start: 'top 95%', once: true, onEnter: b => { gsap.to(b, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, stagger: .08, ease: 'expo.out' }); } });
        if (anim) gsap.fromTo(out, { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power2.out' });
      }
    }
    offs.push(() => trigs.forEach(t => t.kill()));
    again.current = () => { all<HTMLElement>('#wkChips button').forEach(b => b.classList.toggle('on', b.dataset.c === cat)); render(false); };
    /* moves to the explorer only after a press on a chip, a sector or a view. The target ignores the explorer's own
       drift (a transform while it is being covered), which had made the page land up to a tenth of a screen off. */
    const toTop = (done: () => void) => {
      const x = one('#wkX'), y = scrollY + x.getBoundingClientRect().top - (Number(gsap.getProperty(x, 'y')) || 0), dist = Math.abs(scrollY - y);
      if (dist <= 4) return false;
      const dur = Math.min(1.6, .8 + dist / 6000), t = window.setTimeout(done, dur * 1000 + 400);
      const end = () => { clearTimeout(t); done(); };
      if (lenisRef.current) lenisRef.current.scrollTo(y, { duration: dur, force: true, onComplete: end });
      else { window.scrollTo({ top: y, behavior: reduce ? 'auto' : 'smooth' }); }
      return true;
    };
    const blur = () => (document.activeElement as HTMLElement | null)?.blur?.();
    const centre = (b: HTMLElement, dur: number) => gsap.to(chips, { scrollLeft: b.offsetLeft - chips.clientWidth / 2 + b.offsetWidth / 2, duration: dur, ease: 'power3.out' });
    /* a new list: the old one fades out, the page travels to the explorer while it keeps the old list's height
       (so a shorter list never cuts the page under the reader and jumps them thousands of pixels), the new list
       comes in, and the height is let go once the page has arrived. Before, the list was swapped at once. */
    let seq = 0;
    function change(scroll: boolean) {
      const id = ++seq; gsap.killTweensOf(out);
      if (reduce) { render(false); ScrollTrigger.refresh(); if (scroll) toTop(() => {}); return; }
      out.style.minHeight = out.offsetHeight + 'px';
      let left = 2;
      const step = () => { if (id !== seq || --left) return; out.style.minHeight = ''; ScrollTrigger.refresh(); };
      if (!(scroll && toTop(step))) left--;
      gsap.to(out, { opacity: 0, duration: .25, ease: 'power1.in', onComplete: () => {
        if (id !== seq) return;
        render(false); gsap.to(out, { opacity: 1, duration: .6, ease: 'power2.out' }); step();
      } });
    }
    function setCat(c: string, scroll: boolean) {
      cat = c; all<HTMLElement>('#wkChips button').forEach(b => b.classList.toggle('on', b.dataset.c === c));
      const on = chips.querySelector<HTMLElement>(`button[data-c="${c}"]`); if (on) centre(on, .7);
      blur(); change(scroll);
    }
    function setView(v: string) { if (v === view) return; view = v; all<HTMLElement>('#wkV button').forEach(b => b.classList.toggle('on', b.dataset.v === v)); blur(); change(true); }
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      const c = t.closest<HTMLElement>('#wkChips button, .sc'); if (c) return setCat(c.dataset.c!, true);
      const v = t.closest<HTMLElement>('#wkV button'); if (v) return setView(v.dataset.v!);
      if (t.closest('#wkOut [data-go]')) setView('i');
    };
    el.addEventListener('click', onClick); offs.push(() => el.removeEventListener('click', onClick));
    let qt = 0;
    const onInput = (e: Event) => { clearTimeout(qt); const v = (e.target as HTMLInputElement).value; qt = window.setTimeout(() => { q = v; render(false); ScrollTrigger.refresh(); }, 200); };
    const qi = one<HTMLInputElement>('#wkQ'); qi.addEventListener('input', onInput); offs.push(() => { qi.removeEventListener('input', onInput); clearTimeout(qt); });

    /* index hover picture */
    const fl = one('#hfl2'), fx = gsap.quickTo(fl, 'x', { duration: .6, ease: 'power3' }), fy = gsap.quickTo(fl, 'y', { duration: .6, ease: 'power3' });
    const mv = (e: MouseEvent) => { fx(e.clientX + 30); fy(e.clientY - 120); };
    const ov = (e: MouseEvent) => { const a = (e.target as Element).closest<HTMLElement>('.wi a');
      if (a && a.dataset.img) { fl.querySelector('img')!.src = a.dataset.img; fl.style.opacity = '1'; fl.style.transform = 'scale(1)'; } else { fl.style.opacity = '0'; fl.style.transform = 'scale(.85)'; } };
    if (matchMedia('(hover:hover)').matches) { addEventListener('mousemove', mv); document.addEventListener('mouseover', ov); offs.push(() => { removeEventListener('mousemove', mv); document.removeEventListener('mouseover', ov); }); }

    /* the bar follows the header */
    const bar = one('#wkBar'), nv = document.getElementById('nav');
    const barT = () => { if (!nv) return; bar.style.setProperty('--nh', nv.offsetHeight + 'px'); bar.classList.toggle('nv', !nv.hasAttribute('data-hide')); };
    gsap.ticker.add(barT); offs.push(() => gsap.ticker.remove(barT));

    /* back from a project: the explorer as it was left */
    let back: { cat: string; view: string; y: number } | null = null;
    try { const st = JSON.parse(sessionStorage.getItem(KEY) || 'null'), left = sessionStorage.getItem('dao:left'); sessionStorage.removeItem('dao:left');
      if (st && left && Date.now() - +left < 8000) back = st; } catch { /* storage off */ }
    if (back) {
      cat = back.cat; view = back.view;
      all<HTMLElement>('#wkChips button').forEach(b => b.classList.toggle('on', b.dataset.c === cat));
      all<HTMLElement>('#wkV button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
    }
    render(false);
    if (back) {
      document.documentElement.dataset.restoreY = String(back.y);
      requestAnimationFrame(() => { delete document.documentElement.dataset.restoreY; });
      const on = chips.querySelector<HTMLElement>('.on'); if (on) chips.scrollLeft = on.offsetLeft - chips.clientWidth / 2 + on.offsetWidth / 2;
    }
    /* a sector link on a project page (/work?cat=religious) */
    const pend = new URLSearchParams(location.search).get('cat');
    if (pend && d.cats.some(c => c[0] === pend)) {
      history.replaceState(history.state, '', location.pathname);
      const t = window.setTimeout(() => setCat(pend, true), 400); offs.push(() => clearTimeout(t));
    }
    offs.push(() => { try { sessionStorage.setItem(KEY, JSON.stringify({ cat, view, y: scrollY })); } catch { /* storage off */ } fl.style.opacity = '0'; });

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true })
        .from(all('.wk-tx h1 .ln>span'), { yPercent: 110, duration: 1.6, stagger: .1, ease: 'expo.out' }, .2)
        .from(all('.wk-tx p, .wk-now'), { opacity: 0, y: 30, duration: 1.4, ease: 'expo.out' }, .6);
      /* a section being covered dims and drifts back as the next slides over it */
      Array.from(el.children).filter((c): c is HTMLElement => c.tagName === 'SECTION' && (c as HTMLElement).offsetHeight >= innerHeight * .6).forEach(sc => {
        sc.classList.add('vx');
        gsap.fromTo(sc, { '--dim': 0 }, { '--dim': .72, ease: 'none', immediateRender: false, scrollTrigger: { trigger: sc, start: 'bottom bottom', end: 'bottom top', scrub: true } });
        /* the prototype moved it 30% of its own height: a screen-tall section drifts a third of a screen, but the explorer
           (many screens tall) jumped thousands of pixels and showed earlier rows again. Capped at 30% of a screen. */
        gsap.fromTo(sc, { y: 0 }, { y: () => .3 * Math.min(sc.offsetHeight, innerHeight), ease: 'none', immediateRender: false, scrollTrigger: { trigger: sc, start: 'bottom bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true } });
      });
      /* from the header to the sectors (client, 16 Dec): as the header leaves, the photo leans in, the title and intro lift
         away faster than the page and fade, and the sectors rise over it as a card whose rounded top flattens on arrival */
      const hd = one('.wk-h'), cats = one('#wkCats');
      const out = { trigger: hd, start: 'top top', end: 'bottom top', scrub: true };
      gsap.fromTo(one('#wkSl'), { scale: 1 }, { scale: 1.14, ease: 'none', immediateRender: false, scrollTrigger: out });
      gsap.fromTo(one('.wk-tx'), { yPercent: 0, opacity: 1 }, { yPercent: -45, opacity: 0, ease: 'power1.in', immediateRender: false, scrollTrigger: { ...out, end: '65% top' } });
      gsap.fromTo(all('.wk-now, .wk-dn'), { opacity: 1 }, { opacity: 0, ease: 'none', immediateRender: false, scrollTrigger: { ...out, end: '25% top' } });
      const rr = Math.round(Math.min(44, Math.max(24, innerWidth * .03)));
      gsap.fromTo(cats, { clipPath: `inset(0% 0% 0% 0% round ${rr}px ${rr}px 0px 0px)` }, { clipPath: 'inset(0% 0% 0% 0% round 0px 0px 0px 0px)', ease: 'none', immediateRender: true, scrollTrigger: { trigger: cats, start: 'top bottom', end: 'top top', scrub: true } });
      gsap.from(all('.sc'), { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: one('.sc-g'), start: 'top 80%' } });
      return whenShown(() => intro.play());
    });
    return () => offs.forEach(f => f());
  }, { scope: root });
  return <main ref={root} className={className} data-v="projects">{children}</main>;
}
