'use client';
/* Rasem -> Grand Mosque motion, the prototype's timing (app.js V.home "2. Rasem Badran") in one motion scope:
   - as the section comes in (top at 85%): portrait opens from the bottom, the name lines slide up, the rest fades up (played once)
   - the sketch of the Grand Mosque behind him draws itself with the scroll (top 20% to top -55%), ground first
   - one pin of 245%: from .55 to 1.65 screens his page dims and lifts 40 px while the Grand Mosque fades up in its
     place; the page then rests on the Grand Mosque until the pin ends
   - the Grand Mosque dims into the ground as the next section arrives
   "Skip to our disciplines" dissolves the page into the ground and back up on Disciplines, as in the prototype.
   Changed from the prototype only where it glitched: no snapping, nothing scrolls on its own. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { openWalkthrough } from '@/components/walkthrough/open';
import { FULL, PHONE, PHONE_MOTION } from '@/components/motion/media';

export default function RasemMotion({ className, id, label, children }: { className: string; id: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* the sketch (the whole mosque in the Contact page's pen, scripts/make-gm-sketch.mjs) is a 108 KB drawing: fetch it once the section is within two screens */
    const sk = q('[data-sk]')[0] as HTMLElement;
    let drawn: (() => void) | null = null;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting) || matchMedia(PHONE).matches) return; /* phones do not show the sketch */
      io.disconnect();
      fetch('/img/sk/gm-rasem.svg').then(r => r.text()).then(svg => { if (!el.isConnected) return; sk.innerHTML = svg; drawn?.(); }).catch(() => {});
    }, { rootMargin: '200% 0px' });
    io.observe(el);

    /* skip: dissolve into the ground, land on Disciplines, come back up (a button press is the only thing that moves the page) */
    const skip = contextSafe!(() => {
      const target = el.closest('.pin-spacer')?.nextElementSibling as HTMLElement | null ?? el.nextElementSibling as HTMLElement | null;
      if (!target) return;
      const l = lenisRef.current;
      const y = target.getBoundingClientRect().top + (l ? l.scroll : window.scrollY);
      if (reduce || !l) { window.scrollTo({ top: y }); return; }
      const veil = document.createElement('div');
      veil.style.cssText = 'position:fixed;inset:0;z-index:250;background:#231d14;opacity:0;pointer-events:none';
      document.body.appendChild(veil);
      l.stop();
      gsap.to(veil, { opacity: 1, duration: .6, ease: 'power2.in', onComplete: () => {
        l.start(); l.scrollTo(y, { immediate: true, force: true }); ScrollTrigger.update();
        gsap.to(veil, { opacity: 0, duration: .9, delay: .1, ease: 'power2.out', onComplete: () => veil.remove() });
      } });
    });
    const skipBtn = q('[data-skip]')[0];
    skipBtn.addEventListener('click', skip);
    const goBtn = q('[data-go]')[0];
    goBtn.addEventListener('click', openWalkthrough);

    const mm = gsap.matchMedia();
    /* phones (client, 17 Dec): no pin; his page and the Grand Mosque are two plain blocks that fade up once as they arrive */
    mm.add(PHONE_MOTION, () => {
      [q('[data-ph]')[0], q('[data-in]')[0], q('[data-gt]')[0], q('[data-gimg]')[0]?.closest('figure')].forEach(t => t && gsap.fromTo(t, { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 88%', once: true } }));
    });
    mm.add(FULL, () => {
      /* ---- arrival, played once ---- */
      gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 85%' } })
        /* the portrait arrives as on his own page (app.js V['rasem-badran']): it opens from the bottom and settles from a
           zoom; the circle behind him fades up with it. The open clip reaches past the box so the slow drift never cuts his hair. */
        .fromTo(q('[data-ph]'), { opacity: 0 }, { opacity: 1, duration: .8, ease: 'power1.out' }, 0)
        .fromTo(q('[data-ph-clip]'), { clipPath: 'inset(100% -20% 0% -20%)' }, { clipPath: 'inset(-20% -20% 0% -20%)', duration: 1.6, ease: 'expo.inOut' }, 0)
        .fromTo(q('[data-ph-img]'), { scale: 1.3 }, { scale: 1.04, duration: 2.4, ease: 'expo.out' }, 0)
        .fromTo(q('[data-ln]'), { yPercent: 110 }, { yPercent: 0, stagger: .1, duration: 1.2, ease: 'expo.out' }, .1)
        .fromTo(q('[data-up]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: .06, duration: 1, ease: 'expo.out' }, .3);

      /* ---- the sketch draws with the scroll, ground first, then up the building ---- */
      let drawTl: gsap.core.Timeline | null = null;
      let pin: ScrollTrigger | null = null;
      const pinStart = () => pin ? pin.start : 0;
      drawn = () => {
        const ps = Array.from(sk.querySelectorAll('path'));
        ps.forEach(p => { p.setAttribute('pathLength', '1'); p.style.strokeDasharray = '1'; p.style.strokeDashoffset = '1'; });
        const order = ps.map(p => { let b: DOMRect | { x: number; y: number; height: number }; try { b = p.getBBox(); } catch { b = { x: 0, y: 0, height: 0 }; } return [p, b.y + b.height + b.x * .35] as const; })
          .sort((a, b) => b[1] - a[1]).map(x => x[0]);
        drawTl = gsap.timeline({ scrollTrigger: { start: () => pinStart() - window.innerHeight * .2, end: () => pinStart() + window.innerHeight * .55, scrub: .8 } })
          .fromTo(order, { strokeDashoffset: 1 }, { strokeDashoffset: 0, ease: 'none', stagger: { amount: .85 }, duration: .15 }, 0);
      };
      /* ---- one pin; his page hands over to the Grand Mosque ---- */
      /* positions on the pinned section itself would shift by the pin's own length, so the hand-over is measured from the pin's start (as the prototype does) */
      pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=245%', pin: true });
      if (sk.firstElementChild) drawn();
      gsap.timeline({ scrollTrigger: { start: () => pinStart() + window.innerHeight * .55, end: () => pinStart() + window.innerHeight * 1.65, scrub: .6 } })
        .fromTo(q('[data-rb-dk]'), { opacity: 0 }, { opacity: 1, duration: .6, ease: 'power1.in' }, 0)
        .fromTo(q('[data-in],[data-ph]'), { y: 0 }, { y: -40, duration: .6, ease: 'power1.in', immediateRender: false }, 0)
        /* autoAlpha: hidden while it is clear, so the unseen Grand Mosque panel does not catch clicks meant for Rasem's School of Thought link */
        .fromTo(q('[data-gmi]'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .55, ease: 'power1.out' }, .4)
        .fromTo(q('[data-gimg]'), { scale: 1.1 }, { scale: 1, duration: .6, ease: 'power2.out' }, .4)
        .fromTo(q('[data-gt] > *'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .04, ease: 'power2.out' }, .52)
        .fromTo(q('[data-gf] > div'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: .3, stagger: .03, ease: 'power2.out' }, .66)
        .fromTo(q('[data-gcap]'), { opacity: 0 }, { opacity: 1, duration: .3 }, .7);

      /* the portrait drifts slowly while the section passes */
      gsap.fromTo(q('[data-ph-img]'), { yPercent: 4 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });

      /* the Grand Mosque dims into the ground as the next section comes up */
      const next = el.closest('.pin-spacer')?.nextElementSibling ?? el.nextElementSibling;
      if (next) gsap.fromTo(q('[data-gmi-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false, scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 45%', scrub: true } });

      return () => { drawn = null; drawTl?.scrollTrigger?.kill(); drawTl?.kill(); };
    });

    return () => { io.disconnect(); skipBtn.removeEventListener('click', skip); goBtn.removeEventListener('click', openWalkthrough); };
  }, { scope: root });

  return <section ref={root} id={id} className={className} aria-label={label} data-navw>{children}</section>;
}
