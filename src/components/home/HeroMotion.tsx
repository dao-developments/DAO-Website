'use client';
/* Hero motion, the prototype's timing (app.js V.home "1. hero") rebuilt as one scrubbed timeline:
   - intro once the photo is in: photo settles 1.25 -> 1, headline lines rise, credit fades up (CSS, see Hero.tsx)
   - one pin of 210%. Timeline units are the prototype's progress "p" (0 to 2.1/1.7):
     0-.46   building pushes in and fades, the interior appears (and settles 1.1 -> 1)
     .36-.5  the veil darkens the left side; .44-.52 the statement card comes in
     .48-.8  the words light up one by one
     .98-end the card lifts away, the interior softens and dims into the brown of the next section
   What changed from the prototype is only the plumbing: no snapping "holds", no per-frame style
   writes, no live CSS blur (pre-blurred copies are faded in instead). */
import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '@/components/motion/gsap';
import { FULL } from '@/components/motion/media';

const HK = 2.1 / 1.7;   // the prototype maps the pin onto p = 0 ... 1.235
const IO = 'power2.inOut'; // = the prototype's cubic ease-in-out

export default function HeroMotion({ className, label, children }: { className: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = root.current!;
    const mm = gsap.matchMedia();
    mm.add(FULL, () => { /* phones: no pin; the statement is a plain block under the photo (Hero.module.css) */
      const q = gsap.utils.selector(el);

      /* ---- intro ----
         It plays from CSS as soon as the photo is in, started by a few lines of script in the page itself
         (Hero.tsx), so the headline no longer waits for this bundle. Nothing here writes to the photo,
         the headline lines or the credit. */

      /* ---- pin ---- */
      const words = q('[data-w]');
      const step = .32 / words.length;
      let calm = false;
      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          trigger: el, start: 'top top', end: '+=210%', pin: true, scrub: true,
          /* the living photo (HeroMosque.tsx) rests once the photo has faded out (p .46 of 1.235); written only on change */
          onUpdate: self => { const c = self.progress > .4; if (c !== calm) { calm = c; el.toggleAttribute('data-calm', c); } },
        },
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
      /* narrowed to a phone: the timeline leaves its first frame's "hidden" on the statement, which there is a plain block */
      return () => { q('[data-in]').forEach(e => { (e as HTMLElement).style.visibility = ''; }); };
    });
  }, { scope: root });

  return <section ref={root} className={className} aria-label={label} data-navw>{children}</section>;
}
