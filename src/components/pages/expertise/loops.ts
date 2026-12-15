/* The moving part of each service scene on the Our Services page: the prototype's loops (reference/app.js,
   SCN[...].loop), played on the pen-sketch scenes (public/img/sk/sc, made by scripts/make-service-scenes.mjs).
   Where the prototype moved a dot by its cx/cy, the sketch moves its group by translate (only transform and opacity
   move); the laser points and beam keep the prototype's attributes.
   Each takes the scene's <svg> and returns the running tween or timeline, so it can be stopped. */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { gsap } from '@/components/motion/gsap';

const $ = (s: string, r: Element): any => r.querySelector(s);
const $$ = (s: string, r: Element): any[] => Array.from(r.querySelectorAll(s));
const OR = '#E98700', INK = '#c48a3c';
const qb = (t: number, a: number, b: number, c: number) => (1 - t) * (1 - t) * a + 2 * (1 - t) * t * b + t * t * c;

export const LOOPS: Record<string, (s: SVGSVGElement) => any> = {
  architecture: s => { const o = { p: 0 }, sun = $('[data-k=sun]', s);
      return gsap.to(o, { p: 1, duration: 4, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: () => { sun.setAttribute('transform', `translate(${200 * o.p} ${-22 * Math.sin(Math.PI * o.p)})`); } }); },
  planning: s => (gsap.set($('[data-k=car]', s), { x: 0, y: 0 }), gsap.to($('[data-k=car]', s), { keyframes: [{ x: 120, y: 0 }, { x: 120, y: 44 }, { x: 0, y: 44 }, { x: 0, y: 0 }], duration: 6, ease: 'none', repeat: -1 })),
  landscape: s => { const tl = gsap.timeline();
      tl.to($$('[data-k=cn]', s), { x: 2.5, duration: 1.8, ease: 'sine.inOut', yoyo: true, repeat: -1, stagger: .3 }, 0)
        .to($('[data-k=wv]', s), { x: 4, duration: 1.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }, 0); return tl; },
  interior: s => gsap.to($('[data-k=gl]', s), { scale: 1.3, opacity: .45, transformOrigin: '50% 50%', duration: 1.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
  engineering: s => gsap.fromTo($('[data-k=ar]', s), { y: -6, opacity: 0 }, { y: 2, opacity: 1, duration: 1, ease: 'bounce.out', repeat: -1, repeatDelay: .7 }),
  pm: s => gsap.fromTo($('[data-k=td]', s), { x: 0 }, { x: 190, duration: 5, ease: 'none', repeat: -1 }),
  construction: s => gsap.fromTo($('[data-k=hk]', s), { x: -36 }, { x: 40, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
  bim: s => { const [a, b, c] = ['l0', 'l1', 'l2'].map(k => $(`[data-k=${k}]`, s)), lb = $$('.ly text', s); gsap.set(lb, { opacity: 0 }); const tl = gsap.timeline({ repeat: -1, repeatDelay: .4 });
      gsap.set([a, b, c], { opacity: 0 }); gsap.set(a, { y: 0 }); gsap.set(b, { y: 22 }); gsap.set(c, { y: 44 });
      tl.fromTo([a, b, c], { opacity: 0, y: (i) => [0, 22, 44][i] - 26 }, { opacity: 1, y: i => [0, 22, 44][i], duration: .5, stagger: .18, ease: 'back.out(1.6)' })
        .to(b, { y: 0, duration: .9, ease: 'expo.inOut' }, '+=.5').to(c, { y: 0, duration: .9, ease: 'expo.inOut' }, '<').to(lb, { opacity: 1, duration: .4, stagger: .1 }, '-=.3')
        .to(lb, { opacity: 0, duration: .3 }, '+=1.4').to([b, c], { y: i => [22, 44][i], duration: .9, ease: 'expo.inOut' }, '<').to([a, b, c], { opacity: 0, duration: .3 }, '+=.6');
      return tl; },
  qs: s => { const ct = $('[data-k=ct]', s), o = { v: 0 }, tl = gsap.timeline();
      tl.to(o, { v: 12480, duration: 1.6, ease: 'power2.out', onUpdate: () => ct.textContent = Math.round(o.v).toLocaleString('en') + ' m²' }, 0)
        .fromTo($('[data-k=hl]', s), { y: 0 }, { y: 60, duration: 2.4, ease: 'steps(3)', repeat: -1, yoyo: true }, 0); return tl; },
  technical: s => { const tk = $$('.tk', s), q = $('[data-k=q]', s), a = $('[data-k=a]', s), tl = gsap.timeline({ repeat: -1, repeatDelay: .8 });
      tl.set(tk, { strokeDasharray: 1, strokeDashoffset: 1 }).set(q, { opacity: 1 }).set(a, { opacity: 0 })
        .to(tk, { strokeDashoffset: 0, duration: .35, stagger: .45, ease: 'power2.out' }, .3).to(q, { opacity: 0, duration: .2 }, '-=.1').to(a, { opacity: 1, duration: .2 }, '<').to({}, { duration: 1.2 }); return tl; },
  review: s => gsap.fromTo($('[data-k=st]', s), { scale: 1.8, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.4)', repeat: -1, repeatDelay: 2.4, delay: .2 }),
  value: s => { gsap.set($('[data-k=aw]', s), { y: 0 }); const tl = gsap.timeline({ repeat: -1, yoyo: true, repeatDelay: 1 });
      tl.to($('[data-k=bb]', s), { scaleY: .64, transformOrigin: '50% 100%', duration: 1.4, ease: 'expo.inOut' }, .4).to($('[data-k=aw]', s), { y: 31, duration: 1.4, ease: 'expo.inOut' }, .4); return tl; },
  sustainability: s => { const sun = $('[data-k=sun]', s), o = { t: 0 }, tl = gsap.timeline();
      tl.to(o, { t: 1, duration: 5, ease: 'sine.inOut', repeat: -1, yoyo: true, onUpdate: () => { sun.setAttribute('transform', `translate(${qb(o.t, 20, 120, 220) - 20} ${qb(o.t, 110, -40, 110) - 110})`); } }, 0)
        .fromTo($('[data-k=wd]', s), { x: -10, opacity: 0 }, { x: 14, opacity: 1, duration: 1.6, ease: 'sine.out', repeat: -1 }, 0); return tl; },
  laser: s => { const dp = $$('.dp', s), bm = $('[data-k=bm]', s), o = { p: 0 }, tl = gsap.timeline({ repeat: -1, repeatDelay: .5 });
      tl.set(dp, { opacity: 0, attr: { fill: INK } }).to(o, { p: 1, duration: 2.6, ease: 'none', onStart: () => o.p = 0, onUpdate: () => { const k = Math.floor(o.p * (dp.length - 1)); const d = dp[k];
        bm.setAttribute('x2', d.getAttribute('cx')); bm.setAttribute('y2', d.getAttribute('cy')); for (let i = 0; i <= k; i++) { dp[i].style.opacity = 1; dp[i].setAttribute('fill', i > k - 4 ? OR : INK); } } })
        .to(bm, { attr: { x2: 56, y2: 84 }, duration: .25 }).to(dp, { opacity: .25, duration: .8 }, '+=1'); return tl; },
  drone: s => { const dt = $$('.dt', s), dr = $('[data-k=dr]', s), tl = gsap.timeline({ repeat: -1 }), order = [];
      for (let c = 0; c < 8; c++) order.push(c); for (let c = 7; c >= 0; c--) order.push(8 + c);
      gsap.to($$('.rt', s), { scaleX: .3, transformOrigin: '50% 50%', duration: .08, yoyo: true, repeat: -1 });
      tl.set(dt, { opacity: 0 }).set(dr, { x: 12, y: 28 });
      order.forEach(i => { const c = i % 8, r = i > 7 ? 1 : 0; tl.to(dr, { x: 32 + c * 25, y: 34 + r * 26, duration: .22, ease: 'sine.inOut' }).to(dt[i], { opacity: 1, duration: .15 }); });
      tl.to(dr, { x: 228, y: 26, duration: .5, ease: 'sine.in' }).to(dt, { opacity: 0, duration: .5, stagger: .02 }, '+=.6'); return tl; },
  infrastructure: s => { const tl = gsap.timeline(); tl.fromTo($('[data-k=car]', s), { x: -20, y: 48 }, { x: 262, y: 48, duration: 3.4, ease: 'none', repeat: -1 }, 0)
      .to($('[data-k=fl]', s), { scale: 2.2, opacity: 0, transformOrigin: '50% 50%', duration: 1.4, repeat: -1, ease: 'power1.out' }, 0); return tl; },
};
