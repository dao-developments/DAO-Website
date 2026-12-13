'use client';
/* School of Thought: the prototype's motion (reference/app.js V['school-of-thought']) in one scope. Quiet: the title
   rises once and a loose sketch of the Grand Mosque courtyard draws itself; each divider draws and its photo opens
   as the principle arrives. */
import { useRef, type ReactNode } from 'react';
import { gsap } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';

export default function SotMotion({ className, children }: { className: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(q('.so-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
        .from(q('.so-hero .wb-lbl, .so-hero .ex-k'), { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
        .from(q('.so-intro'), { opacity: 0, y: 24, duration: 1.2, ease: 'expo.out' }, .5);
      let alive = true, ps: SVGPathElement[] = [];
      const sk = el.querySelector<HTMLElement>('.so-hp .sk')!;
      const sketch = fetch('/' + sk.dataset.src).then(r => r.text()).then(t => { if (!alive) return; sk.innerHTML = t;
        ps = Array.from(sk.querySelectorAll('path')); ps.forEach(p => p.setAttribute('pathLength', '1')); gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 }); }).catch(() => {});
      const off = whenShown(() => { intro.play(); sketch.then(() => { if (alive) gsap.to(ps, { strokeDashoffset: 0, duration: .55, ease: 'power1.out', stagger: { amount: 3.4 }, delay: .5 }); }); });
      q('.so-l li').forEach(li => {
        const st = { trigger: li, start: 'top 80%' };
        gsap.from(li.querySelector('i'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: st });
        gsap.fromTo(li.querySelector('.so-im .im'), { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: st });
        gsap.fromTo(li.querySelector('.so-im img'), { scale: 1.2 }, { scale: 1, duration: 2.2, ease: 'expo.out', scrollTrigger: st });
      });
      return () => { alive = false; off(); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="school-of-thought">{children}</main>;
}
