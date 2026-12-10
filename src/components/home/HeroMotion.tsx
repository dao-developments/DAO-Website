'use client';
/* Hero motion, the prototype's timing (app.js V.home "1. hero") rebuilt as one scrubbed timeline:
   - intro once the photo is in: photo settles 1.25 -> 1, headline lines rise, credit fades up
   - one pin of 210%. Timeline units are the prototype's progress "p" (0 to 2.1/1.7):
     0-.46   building pushes in and fades, the interior appears (and settles 1.1 -> 1)
     .36-.5  the veil darkens the left side; .44-.52 the statement card comes in
     .48-.8  the words light up one by one
     .98-end the card lifts away, the interior softens and dims into the brown of the next section
   What changed from the prototype is only the plumbing: no snapping "holds", no per-frame style
   writes, no live CSS blur (pre-blurred copies are faded in instead). */
import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/components/motion/gsap';

const HK = 2.1 / 1.7;   // the prototype maps the pin onto p = 0 ... 1.235
const IO = 'power2.inOut'; // = the prototype's cubic ease-in-out

export default function HeroMotion({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const q = gsap.utils.selector(el);
      const img = q('[data-img]')[0] as HTMLImageElement;

      /* ---- intro ---- */
      const intro = gsap.timeline({ paused: true })
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, 0)
        .fromTo(q('[data-ln]'), { y: 0, yPercent: 110 }, /* y: 0 clears the CSS pre-intro offset, which GSAP reads as px */ { yPercent: 0, duration: 1.5, stagger: .12, ease: 'expo.out' }, .7)
        .fromTo(q('[data-credit]'), { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, 1);
      el.dataset.ready = '1'; // the CSS no-JS fallback stands down: GSAP owns these styles now
      let played = false;
      const play = () => { if (!played) { played = true; intro.play(0); el.dataset.intro = '1'; el.dispatchEvent(new Event('hero:intro')); } };
      if (img.complete && img.naturalWidth) play();
      else { img.addEventListener('load', play, { once: true }); img.addEventListener('error', play, { once: true }); }
      const late = window.setTimeout(play, 3000); // never leave the headline hidden on a slow photo

      /* ---- pin ---- */
      const words = q('[data-w]');
      const step = .32 / words.length;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: el, start: 'top top', end: '+=210%', pin: true, scrub: true },
      });
      tl.to({}, { duration: HK }, 0) // full length, so every position below is a prototype "p"
        .fromTo(q('[data-media]'), { scale: 1 }, { scale: 1.1, duration: .46, ease: IO }, 0)
        .fromTo(q('[data-media]'), { opacity: 1 }, { opacity: 0, duration: .32, ease: IO }, .14)
        .fromTo(q('[data-next]'), { opacity: 0 }, { opacity: 1, duration: .32, ease: IO }, .14)
        .fromTo(q('[data-next-in]'), { scale: 1.1 }, { scale: 1, duration: .32, ease: IO }, .14)
        .fromTo(q('[data-txt]'), { opacity: 1, y: 0 }, { opacity: 0, y: -40, duration: .08 }, 0)
        .fromTo(q('[data-veil],[data-veil-blur]'), { opacity: 0 }, { opacity: 1, duration: .14 }, .36)
        .set(q('[data-in]'), { visibility: 'visible' }, .43)
        .fromTo(q('[data-card]'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: .08 }, .44);
      words.forEach((w, k) => tl.fromTo(w, { opacity: .18 }, { opacity: 1, duration: step }, .48 + k * step));
      tl.to(q('[data-card]'), { opacity: 0, duration: .12 }, .98)
        .to(q('[data-card]'), { y: -50, duration: HK - .98, ease: IO }, .98)
        .to(q('[data-next-in]'), { scale: 1.06, duration: HK - .98, ease: IO }, .98)
        .fromTo(q('[data-out-blur]'), { opacity: 0 }, { opacity: 1, duration: HK - .98, ease: IO }, .98)
        .fromTo(q('[data-out]'), { opacity: 0 }, { opacity: 1, duration: HK - .98, ease: IO }, .98);

      return () => { window.clearTimeout(late); img.removeEventListener('load', play); img.removeEventListener('error', play); };
    });
  }, { scope: root });

  return <section ref={root} className={className} aria-label={label} data-navw>{children}</section>;
}
