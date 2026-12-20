'use client';
/* Expertise (Our Services): motion in one scope.
   - the title's letters rise, the intro follows, the row of sixteen sketches is drawn in, one after another
   - each service rises and its sketch draws itself line by line, as the Contact page sketch does
   - pointer over a service (or, on touch screens, the service most in view): the description opens, the icon gives way
     and the service's scene builds itself in the same place, as in the prototype, drawn with the same pen; then its
     moving part plays (loops.ts). Nothing floats: the icon fades where it stands.
   - a press on a service opens its panel from the side: the page dims, the service's drawing glides from its place into
     the panel (finishing itself on the way if it was still being drawn) and the words rise in. Previous and next change
     the service inside the panel; Escape, the dimmed page or Close put it away. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { useLenis } from '@/components/motion/SmoothScroll';
import { loadSketch } from '@/components/motion/sketch';
import { LOOPS } from './loops';

type Tile = HTMLElement & { _on?: boolean; _tl?: gsap.core.Animation; _lp?: gsap.core.Animation | null };

/* a sketch file put inline so each line can be drawn; its own <style> is dropped, the page's CSS colours it */
const inline = (b: HTMLElement) => loadSketch(b).then(() => b.querySelector('style')?.remove());

export default function ExpertiseMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const tiles = q('.ex-t') as Tile[];
    /* the icons are the files the row under the intro already shows (so they come from the cache); the scenes load
       when the services are a screen away */
    const icons = Promise.all((q('.exsk') as HTMLElement[]).map(inline));
    const scenes = new Promise<unknown>(res => ScrollTrigger.create({ trigger: el.querySelector('.ex-list'), start: 'top bottom+=100%', once: true,
      onEnter: () => res(icons.then(() => Promise.all((q('.exsc') as HTMLElement[]).map(inline)))) }));
    const raw: string[] = [];   /* each scene as it came, before any motion touched it */
    scenes.then(() => tiles.forEach((t, i) => { raw[i] = t.querySelector('.exsc')!.innerHTML; }));
    const parts = (t: Tile) => ({ ic: t.querySelector<HTMLElement>('.exsk')!, sc: t.querySelector<HTMLElement>('.exsc')!, svg: t.querySelector<SVGSVGElement>('.exsc svg') });
    const lines = (s: Element) => { const f = (k: string) => Array.from(s.querySelectorAll(k)); return { c: f('.c'), s: f('.s, .t'), h: f('.h') }; };
    /* draws a sketch's lines in order: guides, pen lines, then hatching */
    const draw = (s: Element, speed: number) => { const L = lines(s), all = [...L.c, ...L.s, ...L.h];
      gsap.set(all, { strokeDasharray: 1, strokeDashoffset: 1 });
      return gsap.timeline()
        .to(L.c, { strokeDashoffset: 0, duration: .4 * speed, ease: 'power1.out', stagger: { amount: .2 * speed } }, 0)
        .to(L.s, { strokeDashoffset: 0, duration: .35 * speed, ease: 'power1.out', stagger: { amount: 1.1 * speed } }, .1 * speed)
        .to(L.h, { strokeDashoffset: 0, duration: .2 * speed, ease: 'none', stagger: { amount: .5 * speed } }, .8 * speed); };
    /* a whole scene building itself: lines, then its colour, small parts and words */
    const f = (svg: Element, k: string) => Array.from(svg.querySelectorAll(k));
    const unbuild = (svg: Element) => { gsap.killTweensOf(f(svg, '*')); gsap.set(f(svg, '.fx'), { scaleX: 0, transformOrigin: '0% 50%' }); gsap.set(f(svg, '.pop'), { scale: 0, opacity: 0, transformOrigin: '50% 50%' }); gsap.set(f(svg, 'text:not(.big)'), { opacity: 0 }); };
    const build = (svg: Element) => gsap.timeline()
      .add(draw(svg, .85), 0)
      .to(f(svg, '.fx'), { scaleX: 1, duration: .6, ease: 'expo.out', stagger: .1 }, .4)
      .to(f(svg, '.pop'), { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)', stagger: .04 }, .45)
      .to(f(svg, 'text:not(.big)'), { opacity: 1, duration: .4, stagger: .06 }, .75);

    const mm = gsap.matchMedia();
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
    const hint = el.querySelector<HTMLElement>('.ex-hint')!;
    if (touch) hint.textContent = hint.dataset.touch!;
    let quiet = false;   /* focus coming back from the panel does not start the hover drawing */
    let replay: ((t: Tile) => void) | null = null, halt: ((t: Tile) => void) | null = null;

    /* reduced motion: pointer or focus on a service shows its description and its finished scene, without movement */
    mm.add('(prefers-reduced-motion: reduce)', () => {
      const offs = tiles.map(t => {
        const { ic, sc } = parts(t);
        const on = () => { t.classList.add('act'); if (parts(t).svg) { ic.style.opacity = '0'; sc.style.opacity = '1'; } };
        const out = () => { t.classList.remove('act'); ic.style.opacity = ''; sc.style.opacity = ''; };
        const evs: [string, () => void][] = [['mouseenter', on], ['mouseleave', out], ['focus', on], ['blur', out]];
        evs.forEach(([e, f]) => t.addEventListener(e, f));
        return () => { out(); evs.forEach(([e, f]) => t.removeEventListener(e, f)); };
      });
      return () => offs.forEach(f => f());
    });

    mm.add('(prefers-reduced-motion: no-preference)', ctx => {
      const rtl = document.documentElement.dir === 'rtl';
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(q('.ex-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .04, ease: 'expo.out' })
        .from(q('.ex-hero .wb-lbl, .ex-k'), { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
        .from(q('.ex-intro, .ex-tag'), { opacity: 0, y: 30, duration: 1.3, stagger: .18, ease: 'expo.out' }, .45)
        .fromTo(q('#exBand img'), { clipPath: rtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.1, stagger: .07, ease: 'power2.inOut' }, .6);
      const off = whenShown(() => intro.play());

      gsap.from(hint, { opacity: 0, y: 20, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.ex-list'), start: 'top 80%' } });
      tiles.forEach((t, i) => gsap.from(t, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', delay: (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } }));

      const offs: (() => void)[] = [];
      let dead = false;
      /* each icon draws itself when it comes into view */
      icons.then(() => { if (!dead) ctx.add(() => tiles.forEach((t, i) => {
        const ic = parts(t).ic; gsap.set(Array.from(ic.querySelectorAll('path')), { strokeDasharray: 1, strokeDashoffset: 1 });
        ScrollTrigger.create({ trigger: t, start: 'top 92%', once: true, onEnter: () => { if (!t._on) draw(ic, 1).delay(.2 + (i % 4) * .08); } });
      })); });

      /* hover: the icon fades where it is, the scene opens from its centre and builds itself, then moves */
      const play = (t: Tile) => {
        const { ic, sc, svg } = parts(t);
        if (t._on || !svg) return; t._on = true; t.classList.add('act');
        t._tl?.kill(); t._lp?.kill(); unbuild(svg);
        gsap.to(ic, { opacity: 0, duration: .35, ease: 'power1.out', overwrite: 'auto' });
        const r = sc.getBoundingClientRect(), cx = r.width / 2, cy = r.height / 2;
        t._tl = gsap.timeline()
          .fromTo(sc, { opacity: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(cx, cy) + 20}px at ${cx}px ${cy}px)`, duration: .9, ease: 'expo.inOut' }, .1)
          .add(build(svg), .15)
          .add(() => { const loop = LOOPS[t.dataset.k!]; if (t._on && loop) t._lp = loop(svg); });
      };
      const stop = (t: Tile) => {
        if (!t._on) return; t._on = false; t.classList.remove('act');
        const { ic, sc, svg } = parts(t);
        t._tl?.kill(); t._lp?.kill(); t._lp = null; if (svg) gsap.killTweensOf(Array.from(svg.querySelectorAll('*')));
        gsap.to(sc, { opacity: 0, duration: .3, overwrite: true });
        gsap.to(ic, { opacity: 1, duration: .5, delay: .15, ease: 'power1.out', overwrite: 'auto' });
      };
      replay = play; halt = stop;
      scenes.then(() => { if (!dead) ctx.add(() => {
        if (!touch) tiles.forEach(t => {
          const on = () => { if (!quiet) play(t); }, out = () => stop(t);
          t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', out); t.addEventListener('focus', on); t.addEventListener('blur', out);
          offs.push(() => { t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', out); t.removeEventListener('focus', on); t.removeEventListener('blur', out); });
          if (t.matches(':hover')) play(t);
        });
        else {
          const grid = el.querySelector('#exGrid')!;
          const io = new IntersectionObserver(es => es.forEach(e => (e.intersectionRatio > .6 ? play(e.target as Tile) : stop(e.target as Tile))), { root: grid, threshold: [0, .6, 1] });
          ScrollTrigger.create({ trigger: grid, start: 'top 80%', end: 'bottom 10%', onToggle: st => { if (st.isActive) tiles.forEach(t => io.observe(t)); else { io.disconnect(); tiles.forEach(stop); } } });
          offs.push(() => io.disconnect());
        }
      }); });
      return () => { dead = true; replay = halt = null; off(); offs.forEach(f => f()); tiles.forEach(t => { t._tl?.kill(); t._lp?.kill(); t._on = false; }); };
    });

    /* ---- the service panel ---- */
    const one = <T extends Element = HTMLElement>(k: string) => el.querySelector<T>(k)!;
    const sv = one('.sv'), panel = one('.sv-p'), veil = one('.sv-veil'), stage = one('.sv-st'), fly = one('.sv-fly'), tx = one('.sv-tx');
    const ix = one('.sv-ix b'), nn = one('.sv-nn'), btns = ['.sv-x', '.sv-prev', '.sv-next'].map(k => one<HTMLButtonElement>(k)), [xBtn] = btns;
    const arts = q('.sv-tx article') as HTMLElement[], N = arts.length;
    const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
    let at = -1, on = false, from: Tile | null = null;
    let tl: gsap.core.Timeline | null = null, sceneTl: gsap.core.Animation | null = null, loop: gsap.core.Animation | null = null;
    const quietScene = () => { sceneTl?.kill(); loop?.kill(); sceneTl = loop = null; };
    const put = (host: HTMLElement) => { host.innerHTML = raw[at] ?? ''; return host.querySelector<SVGSVGElement>('svg'); };
    const live = (svg: Element) => { const k = LOOPS[tiles[at].dataset.k!]; if (on && k) loop = k(svg as SVGSVGElement); };
    const grow = (svg: SVGSVGElement) => { unbuild(svg); sceneTl = gsap.timeline().add(build(svg)).add(() => live(svg)); };
    const fill = (i: number) => {
      at = i; arts.forEach((a, k) => a.classList.toggle('on', k === i)); tx.scrollTop = 0;
      ix.textContent = String(i + 1).padStart(2, '0'); nn.textContent = arts[(i + 1) % N].querySelector('h2')!.textContent;
      panel.setAttribute('aria-label', arts[i].querySelector('h2')!.textContent!);
    };
    const words = () => Array.from(arts[at].children);

    const open = contextSafe!((t: Tile) => {
      if (on) return; on = true; from = t; tl?.kill(); quietScene(); stage.innerHTML = fly.innerHTML = '';
      fill(tiles.indexOf(t)); lenisRef.current?.stop(); sv.setAttribute('aria-hidden', 'false');
      const sc = t.querySelector<HTMLElement>('.exsc')!, r0 = sc.getBoundingClientRect();
      const ready = !!t._on && !!t._lp;   /* its drawing is finished and moving */
      gsap.set(sv, { visibility: 'visible' }); gsap.set(panel, { xPercent: 0, opacity: 1 }); gsap.set([...words(), ...q('.sv-bar, .sv-nav')], { clearProps: 'all' });
      xBtn.focus({ preventScroll: true });
      if (reduce) { gsap.set(veil, { opacity: 1 }); put(stage); return; }
      const r1 = stage.getBoundingClientRect();
      halt?.(t);
      gsap.set(sc, { opacity: 0, overwrite: true });
      gsap.set(fly, { left: r1.left, top: r1.top, width: r1.width, height: r1.height });
      const svg = put(fly);
      if (svg && !ready) grow(svg);
      const k = Math.min(r0.width / r1.width, r0.height / r1.height) || 1;
      tl = gsap.timeline()
        .fromTo(veil, { opacity: 0 }, { opacity: 1, duration: .7, ease: 'power2.out' }, 0)
        .fromTo(panel, { xPercent: 100 * dir }, { xPercent: 0, duration: 1, ease: 'power3.out' }, 0)
        .fromTo(fly, { x: r0.left + r0.width / 2 - r1.left - r1.width / 2, y: r0.top + r0.height / 2 - r1.top - r1.height / 2, scale: k }, { x: 0, y: 0, scale: 1, duration: 1.05, ease: 'power3.inOut' }, 0)
        .fromTo(words(), { opacity: 0, y: 34 }, { opacity: 1, y: 0, duration: 1, stagger: .09, ease: 'expo.out' }, .45)
        .fromTo(q('.sv-bar, .sv-nav'), { opacity: 0 }, { opacity: 1, duration: .7 }, .5)
        /* it has arrived: from here it belongs to the panel */
        .add(() => { const g = fly.firstElementChild; if (g) { stage.appendChild(g); if (ready) live(g); } }, 1.06);
    });
    const close = contextSafe!(() => {
      if (!on) return; on = false; tl?.kill(); sv.setAttribute('aria-hidden', 'true');
      const t = tiles[at], home = () => { quiet = true; (from ?? t).focus({ preventScroll: true }); quiet = false; };
      const end = () => { quietScene(); gsap.set(sv, { visibility: 'hidden' }); stage.innerHTML = fly.innerHTML = ''; };
      lenisRef.current?.start(); home();
      if (reduce) { end(); return; }
      if (fly.firstElementChild) stage.appendChild(fly.firstElementChild);
      tl = gsap.timeline({ onComplete: end })
        .to(panel, { xPercent: 100 * dir, duration: .65, ease: 'power3.inOut' }, 0)
        .to(veil, { opacity: 0, duration: .6, ease: 'power1.inOut' }, .1);
      if (touch && from) replay?.(from);
    });
    const step = contextSafe!((d: number) => {
      if (!on) return; const to = (at + d + N) % N;
      if (reduce) { fill(to); put(stage); return; }
      tl?.progress(1); tl?.kill(); sceneTl?.kill(); sceneTl = null;
      const s = d * dir;
      tl = gsap.timeline()
        .to([stage, ...words()], { opacity: 0, x: -24 * s, duration: .28, ease: 'power2.in' })
        .add(() => { const old = words(); quietScene(); fill(to); gsap.set(old, { clearProps: 'all' });
          const svg = put(stage); if (svg) grow(svg);
          gsap.set(stage, { opacity: 1, x: 0 });
          gsap.fromTo(words(), { opacity: 0, x: 24 * s }, { opacity: 1, x: 0, duration: .8, stagger: .07, ease: 'expo.out' }); });
    });
    const onClick = (e: MouseEvent) => { const c = e.target as Element, t = c.closest<HTMLElement>('.ex-t');
      if (t) open(t as Tile); else if (c.closest('.sv-x, .sv-veil')) close(); else if (c.closest('.sv-prev')) step(-1); else if (c.closest('.sv-next')) step(1); };
    const onKey = (e: KeyboardEvent) => {
      if (!on) { const t = (e.target as Element).closest?.('.ex-t'); if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); if (!e.repeat) open(t as Tile); } return; }
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') step(dir); else if (e.key === 'ArrowLeft') step(-dir);
      else if (e.key === 'Tab') { e.preventDefault(); const k = btns.indexOf(document.activeElement as HTMLButtonElement); btns[(k + (e.shiftKey ? -1 : 1) + 3) % 3].focus(); }
    };
    el.addEventListener('click', onClick); addEventListener('keydown', onKey);
    return () => { el.removeEventListener('click', onClick); removeEventListener('keydown', onKey); tl?.kill(); quietScene(); if (on) lenisRef.current?.start(); };
  }, { scope: root });
  return <main ref={root} className={className} data-v="expertise">{children}</main>;
}
