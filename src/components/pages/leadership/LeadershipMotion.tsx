'use client';
/* Leadership: the prototype's motion (reference/app.js V['rasem-badran']) in one scope.
   - the title's letters rise; a loose sketch of the Justice Palace draws itself beside it
   - each leader: the portrait opens from the bottom while orange crop marks draw around it, then holds still while
     the text scrolls past it (client, 15 Dec: no drift); the name rises word by word; the key dates count up */
import { useRef, type ReactNode } from 'react';
import { gsap } from '@/components/motion/gsap';
import { PHONE } from '@/components/motion/media';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';

export default function LeadershipMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const sketch = loadSketch(el.querySelector<HTMLElement>('.lp-sk .sk')!);
    // a phone's side margin is 20 px: a longer slide went past the edge in Arabic and let the page slip sideways
    const shift = window.matchMedia(PHONE).matches ? -14 : -24;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(q('.lp-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .04, ease: 'expo.out' })
        .from(q('.lp-hero .wb-lbl, .lp-hero .ex-k'), { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
        .from(q('.lp-sk figcaption'), { opacity: 0, duration: 1 }, 2.75);
      let alive = true;
      const lines = sketch.then(ps => { if (alive) gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 }); return ps; });
      const off = whenShown(() => { intro.play(); lines.then(ps => { if (alive) gsap.to(ps, { strokeDashoffset: 0, duration: .55, ease: 'power1.out', stagger: { amount: 3.2 }, delay: .5 }); }); });

      q('.lp').forEach(sec => {
        const s = gsap.utils.selector(sec);
        const img = sec.querySelector('.lp-fr img'), cm = sec.querySelector('.lp-cm path')!;
        const st = { trigger: sec, start: 'top 72%' };
        gsap.fromTo(s('.lp-fr .im'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: st });
        gsap.fromTo(img, { scale: 1.3 }, { scale: 1.04, duration: 2.4, ease: 'expo.out', scrollTrigger: st });
        cm.setAttribute('pathLength', '1');
        gsap.fromTo(cm, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.4, delay: .7, ease: 'power2.inOut', scrollTrigger: st });
        gsap.from(s('.lp-cap'), { opacity: 0, y: 16, duration: 1, delay: 1, ease: 'expo.out', scrollTrigger: st });
        gsap.from(s('.lp-role'), { opacity: 0, x: shift, duration: 1.1, ease: 'expo.out', scrollTrigger: st });
        gsap.from(s('.lp-nm small, .lp-nm .w'), { yPercent: 70, opacity: 0, duration: 1.4, stagger: .12, ease: 'expo.out', scrollTrigger: st });
        const f = sec.querySelector('.lp-f')!, fst = { trigger: f, start: 'top 88%' };
        gsap.from(f.querySelectorAll('div'), { opacity: 0, y: 26, duration: 1.1, stagger: .1, ease: 'expo.out', scrollTrigger: fst });
        f.querySelectorAll<HTMLElement>('dd[data-yr]').forEach(d => { const y = +(d.textContent || ''); if (!y) return; const o = { v: y - 40 }; d.textContent = String(o.v);
          gsap.to(o, { v: y, duration: 1.8, ease: 'power3.out', scrollTrigger: fst, onUpdate: () => { d.textContent = String(Math.round(o.v)); } }); });
      });
      return () => { alive = false; off(); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="rasem-badran">{children}</main>;
}
