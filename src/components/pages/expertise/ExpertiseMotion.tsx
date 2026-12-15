'use client';
/* Expertise (Our Services): motion in one scope.
   - the title's letters rise, the intro follows, the row of sixteen sketches is drawn in, one after another
   - each service tile rises and its sketch draws itself line by line, as the Contact page sketch does
   - pointer over a tile (or, on touch screens, the tile most in view): the description opens, the sketch retraces
     its lines and one part of it moves (loops.ts); the icon itself stays where it is */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';
import { LOOPS, rest } from './loops';

type Tile = HTMLElement & { _on?: boolean; _tl?: gsap.core.Animation; _lp?: gsap.core.Animation | null };

export default function ExpertiseMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    /* the sketches are the files the row under the intro already shows (so they come from the cache), put inline so
       each line can be drawn; their own <style> is dropped, the page's CSS colours them */
    const ready = Promise.all((q('.exsk') as HTMLElement[]).map(b => loadSketch(b).then(() => b.querySelector('style')?.remove())));
    const mm = gsap.matchMedia();
    /* reduced motion: the sketches stay whole; pointer or focus on a tile shows its description */
    mm.add('(prefers-reduced-motion: reduce)', () => {
      const offs = (q('.ex-t') as HTMLElement[]).map(t => {
        const on = () => t.classList.add('act'), out = () => t.classList.remove('act');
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
      const list = el.querySelector('.ex-list')!;
      gsap.from(hint, { opacity: 0, y: 20, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 80%' } });
      const tiles = q('.ex-t') as Tile[], offs: (() => void)[] = [];
      let dead = false;
      ready.then(() => { if (!dead) ctx.add(() => {
      /* the pen lines of a sketch, in drawing order: guides, main lines, then hatching */
      const lines = (t: Tile) => { const s = t.querySelector('svg')!, f = (k: string) => Array.from(s.querySelectorAll(k)); return { c: f('.c'), s: f('.s, .t'), h: f('.h') }; };
      const draw = (t: Tile, speed: number) => { const L = lines(t); gsap.killTweensOf([...L.c, ...L.s, ...L.h]); gsap.set([...L.c, ...L.s, ...L.h], { strokeDasharray: 1, strokeDashoffset: 1 });
        return gsap.timeline()
          .to(L.c, { strokeDashoffset: 0, duration: .4 * speed, ease: 'power1.out', stagger: { amount: .2 * speed } }, 0)
          .to(L.s, { strokeDashoffset: 0, duration: .35 * speed, ease: 'power1.out', stagger: { amount: 1.1 * speed } }, .1 * speed)
          .to(L.h, { strokeDashoffset: 0, duration: .2 * speed, ease: 'none', stagger: { amount: .5 * speed } }, .8 * speed); };
      tiles.forEach((t, i) => {
        const L = lines(t); gsap.set([...L.c, ...L.s, ...L.h], { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.from(t, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', delay: (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } });
        ScrollTrigger.create({ trigger: t, start: 'top 92%', once: true, onEnter: () => { if (!t._on) t._tl = draw(t, 1).delay(.2 + (i % 4) * .08); } });
      });
      const play = (t: Tile) => {
        if (t._on) return; t._on = true; t.classList.add('act');
        const s = t.querySelector('svg')!, loop = LOOPS[t.dataset.k!];
        t._tl?.kill(); t._lp?.kill(); rest(s);
        t._tl = draw(t, .55).add(() => { if (t._on && loop) t._lp = loop(s); });
      };
      const stop = (t: Tile) => {
        if (!t._on) return; t._on = false; t.classList.remove('act');
        t._lp?.kill(); t._lp = null; rest(t.querySelector('svg')!);
        if (t._tl?.isActive()) t._tl.progress(1); t._tl?.kill();
      };
      if (!touch) tiles.forEach(t => {
        const on = () => play(t), out = () => stop(t);
        t.addEventListener('mouseenter', on); t.addEventListener('mouseleave', out); t.addEventListener('focus', on); t.addEventListener('blur', out);
        offs.push(() => { t.removeEventListener('mouseenter', on); t.removeEventListener('mouseleave', out); t.removeEventListener('focus', on); t.removeEventListener('blur', out); });
      });
      else {
        const grid = el.querySelector('#exGrid')!;
        const io = new IntersectionObserver(es => es.forEach(e => (e.intersectionRatio > .6 ? play(e.target as Tile) : stop(e.target as Tile))), { root: grid, threshold: [0, .6, 1] });
        ScrollTrigger.create({ trigger: grid, start: 'top 80%', end: 'bottom 10%', onToggle: st => { if (st.isActive) tiles.forEach(t => io.observe(t)); else { io.disconnect(); tiles.forEach(stop); } } });
        offs.push(() => io.disconnect());
      }
      }); });
      return () => { dead = true; off(); offs.forEach(f => f()); tiles.forEach(t => { t._tl?.kill(); t._lp?.kill(); }); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="expertise">{children}</main>;
}
