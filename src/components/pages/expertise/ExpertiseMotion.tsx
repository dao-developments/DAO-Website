'use client';
/* Expertise: the prototype's motion (reference/app.js V.expertise) in one scope.
   - the title's letters rise, the intro follows, the sixteen icons pop up in a row
   - "16" counts up; each service tile rises and its icon wipes in
   - pointer over a tile (or, on touch screens, the tile most in view): the icon tucks into the corner and a small
     drawing of the service grows out of the spot where it sat, builds itself, then keeps moving */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { LOOPS } from './loops';

type Tile = HTMLElement & { _on?: boolean; _tl?: gsap.core.Timeline; _lp?: { kill: () => void } | null };

export default function ExpertiseMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    el.querySelectorAll('.exsc .ln').forEach(p => p.setAttribute('pathLength', '1'));
    const mm = gsap.matchMedia();
    /* reduced motion: pointer or focus on a tile shows its description and finished drawing, without movement */
    mm.add('(prefers-reduced-motion: reduce)', () => {
      const offs = (q('.ex-t') as HTMLElement[]).map(t => {
        const w = t.querySelector<HTMLElement>('.exsc-w')!, ic = t.querySelector<HTMLElement>('.exic img')!;
        const on = () => { t.classList.add('act'); w.style.opacity = '1'; w.style.clipPath = 'none'; ic.style.opacity = '0'; };
        const out = () => { t.classList.remove('act'); w.style.opacity = ''; w.style.clipPath = ''; ic.style.opacity = ''; };
        const evs: [string, () => void][] = [['mouseenter', on], ['mouseleave', out], ['focus', on], ['blur', out]];
        evs.forEach(([e, f]) => t.addEventListener(e, f));
        return () => { out(); evs.forEach(([e, f]) => t.removeEventListener(e, f)); };
      });
      return () => offs.forEach(f => f());
    });
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(q('.ex-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .04, ease: 'expo.out' })
        .from(q('.ex-hero .wb-lbl, .ex-k'), { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
        .from(q('.ex-intro'), { opacity: 0, y: 30, duration: 1.3, ease: 'expo.out' }, .45)
        .from(q('#exBand img'), { opacity: 0, y: 40, scale: .6, duration: 1, stagger: .05, ease: 'back.out(1.8)' }, .6);
      const off = whenShown(() => intro.play());

      const touch = matchMedia('(hover: none), (max-width: 900px)').matches;
      const hint = el.querySelector<HTMLElement>('.ex-hint')!;
      if (touch) hint.textContent = hint.dataset.touch!;
      const list = el.querySelector('.ex-list')!, n = el.querySelector<HTMLElement>('.ex-n')!, o = { v: 0 };
      n.textContent = '0';
      gsap.to(o, { v: 16, duration: 1.6, ease: 'power3.out', scrollTrigger: { trigger: list, start: 'top 70%' }, onUpdate: () => { n.textContent = String(Math.round(o.v)); } });
      gsap.from(q('.ex-nl, .ex-hint'), { opacity: 0, y: 20, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: list, start: 'top 70%' } });
      const tiles = q('.ex-t') as Tile[];
      tiles.forEach((t, i) => {
        gsap.from(t, { opacity: 0, y: 40, duration: 1, ease: 'expo.out', delay: (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } });
        gsap.fromTo(t.querySelector('.exic img'), { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power2.inOut', delay: .2 + (i % 4) * .08, scrollTrigger: { trigger: t, start: 'top 92%' } });
      });
      const play = (t: Tile) => {
        if (t._on) return; t._on = true; t.classList.add('act');
        const s = t.querySelector('svg')!, w = t.querySelector<HTMLElement>('.exsc-w')!, ic = t.querySelector<HTMLElement>('.exic img')!, loop = LOOPS[t.dataset.k!];
        const ir = ic.getBoundingClientRect(), tr = t.getBoundingClientRect(), wr = w.getBoundingClientRect();
        const dh = (t.querySelector('.exd')!.scrollHeight + 7) / 2;
        gsap.to(ic, { x: tr.right - 22 - ir.width * .36 - ir.left, y: tr.top + 16 - ir.top + dh, scale: .36, transformOrigin: '0 0', duration: .7, ease: 'expo.out', overwrite: 'auto' });
        const cx = ir.left + ir.width / 2 - wr.left, cy = ir.top + ir.height / 2 - wr.top;
        gsap.fromTo(w, { opacity: 1, clipPath: `circle(0px at ${cx}px ${cy}px)` }, { clipPath: `circle(${Math.hypot(wr.width, wr.height)}px at ${cx}px ${cy}px)`, duration: .9, ease: 'expo.inOut', overwrite: true });
        const f = (k: string) => Array.from(s.querySelectorAll(k)), ln = f('.ln'), fl = f('.f'), fx = f('.fx'), pp = f('.pop'), tx = f('.tx:not(.big)');
        gsap.killTweensOf(Array.from(s.querySelectorAll('*')));
        gsap.set(ln, { strokeDasharray: 1, strokeDashoffset: 1 }); gsap.set(fl, { opacity: 0, scaleY: 0, transformOrigin: '50% 100%' }); gsap.set(fx, { scaleX: 0, transformOrigin: '0% 50%' });
        gsap.set(pp, { scale: 0, opacity: 0, transformOrigin: '50% 50%' }); gsap.set(tx, { opacity: 0 });
        t._tl = gsap.timeline({ delay: .15 })
          .to(ln, { strokeDashoffset: 0, duration: .5, ease: 'power1.out', stagger: { amount: .7 } }, 0)
          .to(fl, { opacity: 1, scaleY: 1, duration: .6, ease: 'expo.out', stagger: .09 }, .35)
          .to(fx, { scaleX: 1, duration: .6, ease: 'expo.out', stagger: .1 }, .4)
          .to(pp, { scale: 1, opacity: 1, duration: .5, ease: 'back.out(2)', stagger: .04 }, .45)
          .to(tx, { opacity: 1, duration: .4, stagger: .06 }, .7)
          .add(() => { if (t._on && loop) t._lp = loop(s); });
      };
      const stop = (t: Tile) => {
        if (!t._on) return; t._on = false; t.classList.remove('act');
        t._tl?.kill(); t._lp?.kill(); t._lp = null; gsap.killTweensOf(Array.from(t.querySelector('svg')!.querySelectorAll('*')));
        gsap.to(t.querySelector('.exic img'), { x: 0, y: 0, scale: 1, duration: .7, ease: 'expo.out', overwrite: 'auto' });
        gsap.to(t.querySelector('.exsc-w'), { opacity: 0, duration: .3, overwrite: true });
      };
      const offs: (() => void)[] = [];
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
      return () => { off(); offs.forEach(f => f()); tiles.forEach(t => { t._tl?.kill(); t._lp?.kill(); }); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="expertise">{children}</main>;
}
