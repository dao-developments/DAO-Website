'use client';
/* Expertise (Our Services): motion in one scope.
   - the title's letters rise, the intro follows, the row of sixteen sketches is drawn in, one after another
   - each service rises and its sketch draws itself line by line, as the Contact page sketch does
   - pointer over a service (or, on touch screens, the service most in view): the description opens, the icon gives way
     and the service's scene builds itself in the same place, as in the prototype, drawn with the same pen; then its
     moving part plays (loops.ts). Nothing floats: the icon fades where it stands. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';
import { LOOPS } from './loops';

type Tile = HTMLElement & { _on?: boolean; _tl?: gsap.core.Animation; _lp?: gsap.core.Animation | null };

/* a sketch file put inline so each line can be drawn; its own <style> is dropped, the page's CSS colours it */
const inline = (b: HTMLElement) => loadSketch(b).then(() => b.querySelector('style')?.remove());

export default function ExpertiseMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const tiles = q('.ex-t') as Tile[];
    /* the icons are the files the row under the intro already shows (so they come from the cache); the scenes load
       when the services are a screen away */
    const icons = Promise.all((q('.exsk') as HTMLElement[]).map(inline));
    const scenes = new Promise<unknown>(res => ScrollTrigger.create({ trigger: el.querySelector('.ex-list'), start: 'top bottom+=100%', once: true,
      onEnter: () => res(icons.then(() => Promise.all((q('.exsc') as HTMLElement[]).map(inline)))) }));
    const parts = (t: Tile) => ({ ic: t.querySelector<HTMLElement>('.exsk')!, sc: t.querySelector<HTMLElement>('.exsc')!, svg: t.querySelector<SVGSVGElement>('.exsc svg') });
    const mm = gsap.matchMedia();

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
        .from(q('.ex-intro'), { opacity: 0, y: 30, duration: 1.3, ease: 'expo.out' }, .45)
        .fromTo(q('#exBand img'), { clipPath: rtl ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.1, stagger: .07, ease: 'power2.inOut' }, .6);
      const off = whenShown(() => intro.play());

      const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
      const hint = el.querySelector<HTMLElement>('.ex-hint')!;
      if (touch) hint.textContent = hint.dataset.touch!;
      gsap.from(hint, { opacity: 0, y: 20, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el.querySelector('.ex-list'), start: 'top 80%' } });
      tiles.forEach((t, i) => gsap.from(t, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', delay: (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } }));

      const offs: (() => void)[] = [];
      let dead = false;
      const lines = (s: Element) => { const f = (k: string) => Array.from(s.querySelectorAll(k)); return { c: f('.c'), s: f('.s, .t'), h: f('.h') }; };
      /* draws a sketch's lines in order: guides, pen lines, then hatching */
      const draw = (s: Element, speed: number) => { const L = lines(s), all = [...L.c, ...L.s, ...L.h];
        gsap.set(all, { strokeDasharray: 1, strokeDashoffset: 1 });
        return gsap.timeline()
          .to(L.c, { strokeDashoffset: 0, duration: .4 * speed, ease: 'power1.out', stagger: { amount: .2 * speed } }, 0)
          .to(L.s, { strokeDashoffset: 0, duration: .35 * speed, ease: 'power1.out', stagger: { amount: 1.1 * speed } }, .1 * speed)
          .to(L.h, { strokeDashoffset: 0, duration: .2 * speed, ease: 'none', stagger: { amount: .5 * speed } }, .8 * speed); };

      /* each icon draws itself when it comes into view */
      icons.then(() => { if (!dead) ctx.add(() => tiles.forEach((t, i) => {
        const ic = parts(t).ic; gsap.set(Array.from(ic.querySelectorAll('path')), { strokeDasharray: 1, strokeDashoffset: 1 });
        ScrollTrigger.create({ trigger: t, start: 'top 92%', once: true, onEnter: () => { if (!t._on) draw(ic, 1).delay(.2 + (i % 4) * .08); } });
      })); });

      /* hover: the icon fades where it is, the scene opens from its centre and builds itself, then moves */
      const play = (t: Tile) => {
        const { ic, sc, svg } = parts(t);
        if (t._on || !svg) return; t._on = true; t.classList.add('act');
        t._tl?.kill(); t._lp?.kill(); gsap.killTweensOf(Array.from(svg.querySelectorAll('*')));
        const f = (k: string) => Array.from(svg.querySelectorAll(k)), fx = f('.fx'), pp = f('.pop'), tx = f('text:not(.big)');
        gsap.to(ic, { opacity: 0, duration: .35, ease: 'power1.out', overwrite: 'auto' });
        gsap.set(fx, { scaleX: 0, transformOrigin: '0% 50%' }); gsap.set(pp, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }); gsap.set(tx, { opacity: 0 });
        const r = sc.getBoundingClientRect(), cx = r.width / 2, cy = r.height / 2;
        t._tl = gsap.timeline()
          .fromTo(sc, { opacity: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(cx, cy) + 20}px at ${cx}px ${cy}px)`, duration: .9, ease: 'expo.inOut' }, .1)
          .add(draw(svg, .85), .15)
          .to(fx, { scaleX: 1, duration: .6, ease: 'expo.out', stagger: .1 }, .55)
          .to(pp, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)', stagger: .04 }, .6)
          .to(tx, { opacity: 1, duration: .4, stagger: .06 }, .9)
          .add(() => { const loop = LOOPS[t.dataset.k!]; if (t._on && loop) t._lp = loop(svg); });
      };
      const stop = (t: Tile) => {
        if (!t._on) return; t._on = false; t.classList.remove('act');
        const { ic, sc, svg } = parts(t);
        t._tl?.kill(); t._lp?.kill(); t._lp = null; if (svg) gsap.killTweensOf(Array.from(svg.querySelectorAll('*')));
        gsap.to(sc, { opacity: 0, duration: .3, overwrite: true });
        gsap.to(ic, { opacity: 1, duration: .5, delay: .15, ease: 'power1.out', overwrite: 'auto' });
      };
      scenes.then(() => { if (!dead) ctx.add(() => {
        if (!touch) tiles.forEach(t => {
          const on = () => play(t), out = () => stop(t);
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
      return () => { dead = true; off(); offs.forEach(f => f()); tiles.forEach(t => { t._tl?.kill(); t._lp?.kill(); t._on = false; }); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="expertise">{children}</main>;
}
