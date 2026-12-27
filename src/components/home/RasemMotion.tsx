'use client';
/* Rasem motion, the prototype's timing (app.js V.home "2. Rasem Badran") in one motion scope:
   - as the section comes in (top at 85%): portrait opens from the bottom, the name lines slide up, the rest fades up (played once)
   - the sketch of the Grand Mosque behind him draws itself with the scroll (top 20% to .55 screens into the pin), ground first
   - one pin of .9 screens: the drawing finishes, then the page rests
   - his page dims into the ground and lifts 40 px as Our Expertise arrives
   Until 20 Dec the Grand Mosque rose in his place inside this pin; it is now its own section (GrandMosqueMotion). */
import { now } from '@/lib/cms/client';
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { FULL, PHONE, PHONE_MOTION } from '@/components/motion/media';

export default function RasemMotion({ className, id, label, children }: { className: string; id: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);

    /* the sketch is a 46 KB drawing: fetch it once the section is within two screens */
    const sk = q('[data-sk]')[0] as HTMLElement;
    let drawn: (() => void) | null = null;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting) || matchMedia(PHONE).matches) return; /* phones do not show the sketch */
      io.disconnect();
      /* a picture put in its place from the editor is shown whole, not drawn */
      const own = now().pics['/img/gm-hq.svg'];
      if (own) { const im = new Image(); im.src = own; im.alt = ''; im.style.cssText = 'width:100%;height:100%;object-fit:contain'; sk.replaceChildren(im); return; }
      fetch('/img/gm-hq.svg').then(r => r.text()).then(svg => { if (!el.isConnected) return; sk.innerHTML = svg; drawn?.(); }).catch(() => {});
    }, { rootMargin: '200% 0px' });
    io.observe(el);

    const mm = gsap.matchMedia();
    /* phones (client, 17 Dec): no pin; he and his words rise a little as they arrive; never faded out, so a fast scroll does not meet an empty screen (24 Dec) */
    mm.add(PHONE_MOTION, () => {
      [q('[data-ph]')[0], q('[data-in]')[0]].forEach(t => t && gsap.fromTo(t, { y: 24 },
        { y: 0, duration: .8, ease: 'power2.out', scrollTrigger: { trigger: t, start: 'top 88%', once: true } }));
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
      pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=90%', pin: true });
      if (sk.firstElementChild) drawn();
      /* out: measured from the end of the pin, where the next section's top meets the bottom of the screen */
      const end = () => pin ? pin.end : 0;
      gsap.fromTo(q('[data-rb-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', scrollTrigger: { start: end, end: () => end() + innerHeight * .6, scrub: true } });
      gsap.fromTo(q('[data-in],[data-ph]'), { y: 0 }, { y: -40, ease: 'none', immediateRender: false, scrollTrigger: { start: end, end: () => end() + innerHeight * .6, scrub: true } });

      /* the portrait drifts slowly while the section passes */
      gsap.fromTo(q('[data-ph-img]'), { yPercent: 4 }, { yPercent: -3, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });

      return () => { drawn = null; drawTl?.scrollTrigger?.kill(); drawTl?.kill(); };
    });

    return () => io.disconnect();
  }, { scope: root });

  return <section ref={root} id={id} className={className} aria-label={label} data-navw>{children}</section>;
}
