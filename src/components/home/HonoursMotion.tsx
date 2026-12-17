'use client';
/* Honours motion, the prototype's timing (app.js V.home "6. five decades") in one motion scope:
   - one pin of 0.3 screens per honour, driven by the scroll only (no auto-play)
   - in each step the year counts from the last honour's year to this one in whole digits (each digit rolls),
     then the photo crossfades, the old words drop away and the new ones rise in line by line
   - a year on the timeline glides to that honour (1.6 s); nothing else moves the page
   - the photo and the panel rise out of the warm ground as the section arrives; it sinks into the ground as
     Standards arrives
   Reduced motion: no pin; the timeline switches the honour in place, without movement. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { FULL, SIMPLE, PHONE, onSwipe } from '@/components/motion/media';

const clamp01 = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v;
const eio = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const pad = (n: number) => String(n).padStart(2, '0');

export default function HonoursMotion({ className, id, label, years, children }: { className: string; id: string; label: string; years: number[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    /* durations x0 under reduced motion: every change is instant; phones get shorter changes (client, 17 Dec: fewer animations) */
    const m = reduce ? 0 : matchMedia(PHONE).matches ? .55 : 1;
    const N = years.length;
    const bgs = q('[data-bg]') as HTMLElement[], aws = q('[data-aw]') as HTMLElement[], crs = q('[data-cr]') as HTMLElement[];
    const tks = q('[data-tk]') as HTMLButtonElement[], dg = q('[data-dg]') as HTMLElement[];
    const crw = q('[data-crw]')[0] as HTMLElement, ix = q('[data-ix]')[0] as HTMLElement, pr = q('[data-pr]')[0] as HTMLElement;
    const lns = (w: HTMLElement) => w.querySelectorAll('[data-ln]');
    let ci = -1;

    const lastD = [-1, -1, -1, -1];
    const setV = (v: number) => {
      const n = Math.round(v);
      for (let k = 0; k < 4; k++) {
        const d = Math.floor(n / 10 ** (3 - k)) % 10;
        if (d === lastD[k]) continue;
        const wrap = lastD[k] === 9 && d === 0; lastD[k] = d;
        gsap.to(dg[k], { yPercent: -(wrap ? 10 : d) * (100 / 11), duration: .45 * m, ease: 'power3.out', overwrite: true, onComplete: wrap ? () => { gsap.set(dg[k], { yPercent: 0 }); } : undefined });
      }
    };
    const show = (i: number) => {
      if (i === ci) return;
      const prev = ci; ci = i; const dir = i > prev ? 1 : -1;
      bgs.forEach((b, k) => gsap.to(b, { opacity: k === i ? 1 : 0, scale: k === i ? 1 : 1.08, duration: 1.4 * m, ease: 'power2.out', overwrite: true }));
      if (prev >= 0) {
        gsap.to(lns(aws[prev]), { yPercent: -110 * dir, duration: .45 * m, ease: 'power3.in', stagger: .03 * m, overwrite: true });
        gsap.to(aws[prev].querySelector('p'), { opacity: 0, duration: .3 * m, overwrite: true });
        gsap.to(aws[prev], { autoAlpha: 0, duration: .22 * m, ease: 'power1.in', overwrite: true });
      }
      gsap.set(aws[i], { autoAlpha: 1, overwrite: true });
      gsap.fromTo(lns(aws[i]), { yPercent: 110 * dir }, { yPercent: 0, duration: 1.1 * m, ease: 'expo.out', stagger: .05 * m, delay: (prev >= 0 ? .28 : .15) * m, overwrite: true });
      gsap.fromTo(aws[i].querySelector('p'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1 * m, delay: .35 * m, overwrite: true });
      crs.forEach((c, k) => c.toggleAttribute('data-on', k === i));
      gsap.fromTo(crw, { opacity: 0 }, { opacity: 1, duration: .8 * m, delay: .3 * m, overwrite: true });
      tks.forEach((t, k) => t.toggleAttribute('data-on', k === i));
      ix.textContent = `${pad(i + 1)} / ${pad(N)}`;
    };
    aws.forEach(w => gsap.set(lns(w), { yPercent: 110 }));
    gsap.set(aws.map(w => w.querySelector('p')), { opacity: 0 });
    gsap.set(aws, { autoAlpha: 0 });

    const upd = (p: number) => {
      const t = p * N, i = Math.min(N - 1, Math.floor(t)), f = eio(clamp01((t - i) / .4)), from = i ? years[i - 1] : 1979;
      setV(from + (years[i] - from) * f);
      pr.style.transform = `scaleX(${p})`;
      show(f > .7 || i === 0 ? i : Math.max(0, i - 1));
    };

    let go = (k: number) => { setV(years[k]); pr.style.transform = `scaleX(${(k + 1) / N})`; show(k); };
    const click = contextSafe!((e: Event) => go(tks.indexOf(e.currentTarget as HTMLButtonElement)));
    tks.forEach(t => t.addEventListener('click', click));

    const mm = gsap.matchMedia();
    mm.add(FULL, () => {
      const pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=' + N * 30 + '%', pin: true, onUpdate: s => upd(s.progress) });
      upd(0);
      go = k => {
        const y = pin.start + (k + .6) / N * (pin.end - pin.start);
        const l = lenisRef.current;
        if (l) l.scrollTo(y, { duration: 1.6 }); else window.scrollTo({ top: y, behavior: 'smooth' });
      };
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      gsap.fromTo(q('[data-top] > *'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, stagger: .1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 60%' } });
      /* in: the photo and the panel rise out of the warm ground */
      gsap.fromTo([q('[data-ph]')[0], q('[data-pn]')[0]], { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: sp, start: 'top 50%', end: 'top 2%', scrub: true } });
      /* out: sinks into the ground as Standards arrives (its top from the bottom of the screen to 45%) */
      gsap.fromTo(q('[data-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false,
        scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight * .55, scrub: true } });
      return () => { go = k => { setV(years[k]); show(k); }; };
    });
    /* phones and reduced motion: no pin; a swipe or a year on the timeline changes the honour in place (client, 17 Dec) */
    mm.add(SIMPLE, () => {
      setV(years[0]); pr.style.transform = `scaleX(${1 / N})`; show(0);
      return onSwipe(el, d => { const k = Math.min(N - 1, Math.max(0, ci + d)); if (k !== ci) go(k); });
    });

    return () => tks.forEach(t => t.removeEventListener('click', click));
  }, { scope: root });

  return <section ref={root} className={className} id={id} aria-label={label} data-navw>{children}</section>;
}
