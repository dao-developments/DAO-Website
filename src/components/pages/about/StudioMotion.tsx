'use client';
/* Who we are: the prototype's motion (reference/app.js V.studio) in one scope.
   - entrance: title letters rise, the label slides in, the orange rule draws, the belief follows; the picture opens
   - 1979 counts up from 1900 as the founding paragraph arrives
   - manifesto: the section holds while one statement drifts away and the next rises word by word, the sketch beside
     it changing with it (no settling: scrolling alone moves it, as the audit requires)
   - the closing line rises; the achievements paragraph lights up word by word; the logos rise in a wave */
import { useRef, type ReactNode } from 'react';
import { gsap } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';

export default function StudioMotion({ className, ar, children }: { className: string; ar: boolean; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const one = (s: string) => el.querySelector<HTMLElement>(s)!;
    const ad = (t: number | string) => (ar ? String(t).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]) : String(t));
    const pad = (n: number) => String(n).padStart(2, '0'); /* the counter keeps Latin digits in Arabic, as the prototype */
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      /* entrance, held until the page is on screen */
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(ar ? one('.wb-h1') : q('.wb-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
        .from(q('.wb-lbl'), { opacity: 0, x: -20, duration: 1, ease: 'expo.out' }, 0)
        .from(q('.wb-rule'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, .35)
        .from(q('.wb-tag span'), { opacity: 0, y: 26, duration: 1.2, stagger: .14, ease: 'expo.out' }, .6)
        .fromTo(q('.wb-hpic .im'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' }, .4)
        .fromTo(q('.wb-hpic img'), { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, .4);
      const off = whenShown(() => intro.play());

      /* 1979 */
      const yb = one('.wb-yr b'), y0 = { v: 1900 }; yb.textContent = ad(1900);
      gsap.to(y0, { v: 1979, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: one('.wb-found'), start: 'top 72%' }, onUpdate: () => { yb.textContent = ad(Math.round(y0.v)); } });
      gsap.from(q('.wb-ft p'), { opacity: 0, y: 34, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: one('.wb-found'), start: 'top 70%' } });

      /* manifesto */
      const man = one('.wb-man'), lis = q('.wb-ml li'), N = lis.length;
      man.classList.add('mf');
      const WS = lis.map(li => Array.from(li.querySelectorAll('.wd')));
      const nEl = one('[data-mf-n]'), bar = one('[data-mf-bar]');
      let cur = 0, pick: ((i: number) => void) | null = null;
      gsap.set(WS.flat(), { opacity: 0, y: 28 });
      gsap.to(WS[0], { opacity: 1, y: 0, ease: 'power2.out', stagger: { amount: .6 }, scrollTrigger: { trigger: man, start: 'top 70%', end: 'top 5%', scrub: true } });
      const tl = gsap.timeline({ scrollTrigger: { trigger: man, start: 'top top', end: () => '+=' + innerHeight * .9 * (N - 1), pin: true, scrub: true,
        onUpdate: s => { const i = Math.min(N - 1, Math.round(s.progress * (N - 1))); if (i !== cur) { cur = i; nEl.textContent = pad(i + 1); pick?.(i); }
          bar.style.transform = `scaleX(${(1 + s.progress * (N - 1)) / N})`; } } });
      for (let i = 1; i < N; i++) {
        tl.to(WS[i - 1], { opacity: 0, y: -24, ease: 'power2.in', duration: .32, stagger: { amount: .12 } }, i - 1 + .08)
          .fromTo(WS[i], { opacity: 0, y: 28 }, { opacity: 1, y: 0, ease: 'power2.out', duration: .3, stagger: { amount: .3 } }, i - 1 + .42);
      }
      tl.to({}, { duration: .001 }, N - 1);

      /* the sketches beside the statements: one drawing at a time, each finishes before the next begins */
      const ds = q('.wb-md .d'), cs = q('.wb-md figcaption span');
      let alive = true;
      Promise.all(ds.map(d => fetch('/' + d.dataset.src).then(r => r.text()).then(t => { if (!alive) return; d.innerHTML = t;
        d.querySelectorAll('path').forEach(p => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; }); }).catch(() => {})))
        .then(() => {
          if (!alive) return;
          let want = 0, on = -1, busy = false;
          const run = () => { if (busy || want === on || !ds[want]) return; busy = true; const i = want, prev = ds[on];
            const draw = () => { on = i; ds.forEach((d, k) => d.classList.toggle('on', k === i)); cs.forEach((c, k) => c.classList.toggle('on', k === i));
              const ps = ds[i].querySelectorAll('path'); gsap.killTweensOf(ps); gsap.set(ps, { strokeDashoffset: 1 });
              gsap.to(ps, { strokeDashoffset: 0, duration: .45, ease: 'power1.out', stagger: { amount: .65 }, onComplete: () => { busy = false; run(); } }); };
            if (prev) { prev.classList.remove('on'); cs.forEach(c => c.classList.remove('on')); setTimeout(() => alive && draw(), 380); } else draw(); };
          pick = i => { want = i; run(); };
          pick(cur);
        });

      /* closing line */
      const leg = el.querySelector('.wb-leg');
      if (leg) {
        gsap.from(q('.wb-we'), { opacity: 0, y: 16, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: leg, start: 'top 70%' } });
        gsap.from(q('.wb-big .ln>span'), { yPercent: 110, duration: 1.4, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: leg, start: 'top 65%' } });
      }
      /* achievements: the paragraph lights up word by word (English, with the certifications in bold) */
      const p = el.querySelector<HTMLElement>('[data-ach]');
      if (p && !ar) {
        p.innerHTML = p.textContent!.replace(/(ISO 9001(?::2015)?|ISO 14001|ISO 45001|1998)/g, '<b>$1</b>').split(/(\s+)/).map(w => (/^\s+$/.test(w) ? w : `<span class="wd">${w}</span>`)).join('')
          .replace(/<span class="wd">([^<]*)<b>/g, '<b><span class="wd">$1').replace(/<\/b>([^<]*)<\/span>/g, '$1</span></b>');
        const ws = Array.from(p.querySelectorAll<HTMLElement>('.wd'));
        gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: true,
          onUpdate: s => { const k = Math.round(s.progress * ws.length); ws.forEach((w, i) => { w.style.opacity = i < k ? '1' : '.18'; }); } } });
      }
      gsap.from(q('.wb-ab>p'), { opacity: 0, y: 28, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: one('.wb-ach'), start: 'top 70%' } });
      q('.wb-logos').forEach(g => gsap.from(g.querySelectorAll('a'), { opacity: 0, y: 30, duration: 1.1, stagger: .06, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 85%' } }));
      return () => { alive = false; off(); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="studio">{children}</main>;
}
