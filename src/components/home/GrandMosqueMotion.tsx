'use client';
/* The Grand Mosque section, in one motion scope:
   - as it arrives, the photo comes up out of the ground and settles from a slight zoom; the words rise in once
   - one pin of .8 screens: the page rests, so there is time to read and to press the walkthrough button
   - it dims into the ground as Honours arrives
   "Skip to our honours" dissolves the page into the ground and back up on Honours (as the prototype's skip did). */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { openWalkthrough } from '@/components/walkthrough/open';
import { FULL, PHONE_MOTION } from '@/components/motion/media';

export default function GrandMosqueMotion({ className, id, label, children }: { className: string; id: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const photo = q('[data-gimg]')[0]?.closest('figure') as HTMLElement | null;

    /* a button press is the only thing that moves the page */
    const skip = contextSafe!(() => {
      const target = (el.closest('.pin-spacer') ?? el).nextElementSibling as HTMLElement | null;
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
    const skipBtn = q('[data-skip]')[0], goBtn = q('[data-go]')[0];
    skipBtn.addEventListener('click', skip);
    goBtn.addEventListener('click', openWalkthrough);

    const mm = gsap.matchMedia();
    /* phones: no pin; a plain block that fades up once as it arrives */
    mm.add(PHONE_MOTION, () => {
      [q('[data-gt]')[0], photo].forEach(t => t && gsap.fromTo(t, { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 88%', once: true } }));
    });
    mm.add(FULL, () => {
      const pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=80%', pin: true });
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      gsap.timeline({ scrollTrigger: { trigger: sp, start: 'top 75%', end: 'top top', scrub: true } })
        .fromTo(photo, { opacity: 0 }, { opacity: 1, ease: 'power1.inOut', duration: 1 }, 0)
        .fromTo(q('[data-gimg]'), { scale: 1.1 }, { scale: 1, ease: 'power1.out', duration: 1 }, 0);
      gsap.timeline({ scrollTrigger: { trigger: sp, start: 'top 45%' } })
        .fromTo(q('[data-gt] > *'), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, stagger: .08, ease: 'expo.out' }, 0)
        .fromTo(q('[data-gf] > div'), { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .07, ease: 'expo.out' }, .35);
      gsap.fromTo(q('[data-gmi-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false,
        scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight * .55, scrub: true } });
    });

    return () => { skipBtn.removeEventListener('click', skip); goBtn.removeEventListener('click', openWalkthrough); };
  }, { scope: root });

  return <section ref={root} id={id} className={className} aria-label={label} data-navw>{children}</section>;
}
