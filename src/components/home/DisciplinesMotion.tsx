'use client';
/* Disciplines motion, the prototype's timing (app.js V.home "4. seven disciplines") in one motion scope:
   - one pin of 0.75 screens per discipline; the page shows the discipline nearest to the scroll position
     (photo, title and credit crossfade by CSS transitions, the tab fills in)
   - a tab press glides to that discipline (1.2 s); nothing else moves the page
   - as the section arrives, the top of the first photo comes out of the brown and the title and tabs rise in
   - as the next section arrives, the photos dim into the brown and the content drifts up a tenth of a screen
   Reduced motion: no pin; the tabs switch the discipline in place. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { FULL, SIMPLE, onSwipe } from '@/components/motion/media';

export default function DisciplinesMotion({ className, id, label, children }: { className: string; id: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const groups = [q('[data-img]'), q('[data-tx]'), q('[data-cap]')] as HTMLElement[][];
    const tabs = q('[data-nav]') as HTMLButtonElement[];
    const N = tabs.length;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let k0 = -1;
    const show = (k: number) => {
      if (k === k0) return;
      k0 = k;
      groups.forEach(g => g.forEach((e, i) => e.toggleAttribute('data-on', i === k)));
      tabs.forEach((b, i) => { b.toggleAttribute('data-on', i === k); b.toggleAttribute('data-past', i < k); });
      /* phones: the tab row is wider than the screen, so slide the row (not the page) to keep the current tab in view.
         The prototype left it off-screen. */
      const bar = tabs[k].parentElement!;
      if (bar.scrollWidth > bar.clientWidth + 1) {
        const a = tabs[k].getBoundingClientRect(), r = bar.getBoundingClientRect();
        bar.scrollBy({ left: a.left + a.width / 2 - (r.left + r.width / 2), behavior: reduce ? 'auto' : 'smooth' });
      }
    };
    show(0);

    let go = (i: number) => show(i);
    const click = contextSafe!((e: Event) => go(tabs.indexOf(e.currentTarget as HTMLButtonElement)));
    tabs.forEach(b => b.addEventListener('click', click));

    const mm = gsap.matchMedia();
    mm.add(FULL, () => {
      const pin = ScrollTrigger.create({
        trigger: el, start: 'top top', end: () => '+=' + innerHeight * .75 * (N - 1), pin: true, anticipatePin: 1,
        onUpdate: s => show(Math.round(s.progress * (N - 1))),
      });
      go = i => {
        const y = pin.start + (pin.end - pin.start) * i / (N - 1);
        const l = lenisRef.current;
        if (l) l.scrollTo(y, { duration: 1.2 }); else window.scrollTo({ top: y, behavior: 'smooth' });
      };
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      gsap.fromTo(q('[data-tp]'), { opacity: 1 }, { opacity: 0, ease: 'none', scrollTrigger: { trigger: sp, start: 'top 35%', end: 'top top', scrub: true } });
      gsap.fromTo([...q('[data-top] > *'), ...q('[data-navbar]')], { y: 40, opacity: 0 },
        { y: 0, opacity: 1, stagger: .1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 70%' } });
      /* out: measured from the end of the pin, which is where the next section's top meets the bottom of the screen */
      gsap.fromTo(q('[data-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power2.out', scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight * .5, scrub: true } });
      gsap.fromTo(q('[data-mv]'), { y: 0 }, { y: () => -innerHeight * .1, ease: 'none', immediateRender: false,
        scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight, scrub: true, invalidateOnRefresh: true } });
      return () => { go = i => show(i); };
    });
    /* phones and reduced motion: no pin; a swipe or a tab changes the discipline in place (client, 17 Dec) */
    mm.add(SIMPLE, () => { gsap.set(q('[data-tp]'), { opacity: 0 }); return onSwipe(el, d => show(Math.min(N - 1, Math.max(0, k0 + d)))); });

    return () => tabs.forEach(b => b.removeEventListener('click', click));
  }, { scope: root });

  return <section ref={root} className={className} id={id} aria-label={label} data-navw>{children}</section>;
}
