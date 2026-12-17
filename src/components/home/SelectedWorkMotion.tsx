'use client';
/* Selected work motion, the prototype's timing (app.js V.home "5. places that endure") in one motion scope:
   - one pin of 0.9 screens per project. For each: the pen sketch draws (setting-out lines first, then the building,
     then the shading), then the photograph sweeps in through it from one side and the sketch fades back
   - the first drawing starts while the section is still arriving (from top 55% to the pin), so the page never waits
     on an empty ground
   - "Drawn / Built" switches half way through each project; the bar shows how many remain
   - the title and the picture rise out of the ground as the section arrives; the section sinks into the ground as
     Honours arrives
   Writes stroke-dashoffset only when it changes, and moves only the sweep mask (the feathered edge is a still mask).
   Reduced motion: each project is shown finished, with no drawing or sweep. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { PHONE, onSwipe } from '@/components/motion/media';

type Stroke = SVGPathElement & { s0: number; v: number };
const PRE = .48;
const clamp = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v;
const sg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const ez = (t: number) => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
const pad = (n: number) => String(n).padStart(2, '0');

export default function SelectedWorkMotion({ className, id, label, sketches, children }: { className: string; id: string; label: string; sketches: string[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pj = q('[data-pj]') as HTMLElement[], N = pj.length;
    const im = pj.map(p => p.querySelector('img') as HTMLImageElement & { a?: string });
    const tx = q('[data-tx]') as HTMLElement[];
    const [drawnL, builtL, num, bar] = ['[data-drawn]', '[data-built]', '[data-n]', '[data-bar]'].map(x => q(x)[0] as HTMLElement);
    const SK: (Stroke[] | undefined)[] = [], drawn: number[] = [];
    let cur = -1, P = 0;

    const drawX = (x: number) => {
      P = (x - PRE) / (N - PRE);
      for (let i = 0; i < N; i++) {
        const u = x - i, vis = u < -.02 ? 0 : u < 1 ? 1 : (i === N - 1 ? 1 : 1 - sg(u, 1, 1.14));
        pj[i].style.opacity = vis.toFixed(3);
        pj[i].style.visibility = vis > 0 ? '' : 'hidden';
        if (vis <= 0) continue;
        const d = ez(sg(u, .02, .48)), ph = ez(sg(u, .45, .82));
        const sk = SK[i];
        if (sk && Math.abs(drawn[i] - d) > .0015) {
          drawn[i] = d;
          for (const e of sk) { const v = Math.round((1 - clamp((d - e.s0) / .22)) * 400) / 400; if (v !== e.v) { e.v = v; e.style.strokeDashoffset = String(v); } }
        }
        const av = (ph * 122 - 22).toFixed(1);
        if (im[i] && im[i].a !== av) { im[i].a = av; im[i].style.setProperty('--a', av + '%'); im[i].style.transform = `scale(${(1.06 - .06 * ph).toFixed(3)})`; }
        const sv = pj[i].querySelector('svg'); if (sv) sv.style.opacity = (1 - .65 * sg(u, .7, .95)).toFixed(3);
      }
      const c = Math.min(N - 1, Math.max(0, Math.floor(x + .02)));
      if (c !== cur) { cur = c; tx.forEach((t, k) => t.toggleAttribute('data-on', k === c)); num.textContent = pad(c + 1); }
      const u = x - c;
      drawnL.toggleAttribute('data-on', u < .5); builtL.toggleAttribute('data-on', u >= .5);
      bar.style.transform = `scaleX(${(Math.max(0, x) / N).toFixed(4)})`;
    };
    /* reduced motion: the project in view is shown finished */
    const show = (x: number) => drawX(reduce ? Math.min(N - 1, Math.max(0, Math.floor(x + .02))) + .9 : x);
    const draw = (p: number) => show(PRE + p * (N - PRE));

    /* the sketches (about 70 KB each before compression) load once the section is within two screens */
    let dead = false;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting) || matchMedia(PHONE).matches) return; /* phones show the photographs only */
      io.disconnect();
      sketches.forEach((src, i) => src && fetch(src).then(r => r.text()).then(svgText => {
        if (dead) return;
        (pj[i].querySelector('[data-sk]') as HTMLElement).innerHTML = svgText;
        const sv = pj[i].querySelector('svg')!;
        sv.setAttribute('preserveAspectRatio', 'xMidYMid slice'); sv.setAttribute('aria-hidden', 'true');
        const ps = [...sv.querySelectorAll('path')] as Stroke[], n = ps.length;
        ps.forEach((e, k) => { e.setAttribute('pathLength', '1'); e.style.strokeDasharray = '1'; e.style.strokeDashoffset = '1'; e.s0 = k / n * .78; e.v = 1; });
        SK[i] = ps; drawn[i] = -1; show(PRE + P * (N - PRE));
      }).catch(() => {}));
    }, { rootMargin: '200% 0px' });
    io.observe(el);

    const mm = gsap.matchMedia();
    /* phones (client, 17 Dec): no pin and no drawing; one finished project at a time, changed by a swipe or the
       small chevrons */
    mm.add(PHONE, () => {
      let k = 0;
      const to = (i: number) => { k = Math.min(N - 1, Math.max(0, i)); drawX(k + .9); };
      to(0);
      const prev = contextSafe!(() => to(k - 1)), next = contextSafe!(() => to(k + 1));
      const [pb, nb] = [q('[data-prev]')[0], q('[data-next]')[0]];
      pb.addEventListener('click', prev); nb.addEventListener('click', next);
      const off = onSwipe(el, d => to(k + d));
      return () => { off(); pb.removeEventListener('click', prev); nb.removeEventListener('click', next); };
    });
    /* larger screens: the pin (reduced motion too, where each project is shown finished); the arrival only with motion */
    mm.add({ desk: '(min-width: 761px)', motion: '(prefers-reduced-motion: no-preference)' }, ctx => {
      if (!ctx.conditions?.desk) return; /* this runs when either condition holds */
      const pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: () => '+=' + innerHeight * .9 * N, pin: true,
        onUpdate: s => draw(s.progress), onRefresh: s => draw(s.progress) });
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      ScrollTrigger.create({ trigger: sp, start: 'top 55%', end: 'top top', onUpdate: s => { if (pin.progress <= 0) show(s.progress * PRE); } });
      show(0);
      if (!ctx.conditions.motion) return;
      gsap.fromTo([...q('[data-hd] > *'), ...q('[data-in]')], { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } });
      /* in: the title and the picture rise out of the warm ground */
      gsap.fromTo([q('[data-hd]')[0], q('[data-g]')[0]], { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: sp, start: 'top 50%', end: 'top 2%', scrub: true } });
      /* out: sinks into the ground as Honours arrives (its top from the bottom of the screen to 45%) */
      gsap.fromTo(q('[data-pp]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false,
        scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight * .55, scrub: true } });
    });

    return () => { dead = true; io.disconnect(); };
  }, { scope: root });

  return <section ref={root} className={className} id={id} aria-label={label} data-navw>{children}</section>;
}
