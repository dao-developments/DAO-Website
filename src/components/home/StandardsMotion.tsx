'use client';
/* Standards motion, the prototype's timing (app.js V.home "7. ISO certificates" and the passages) in one motion scope:
   - the title, line and words rise in as the section comes up (1.3 s, from 65% of the screen)
   - a short rest: the section holds for 0.6 screens
   - the photo settles from 1.15 to 1 while the section passes
   - the photo, the text and the credit rise out of the warm ground as the section arrives; it sinks into the
     ground as the Offices map arrives
   The badge row is sized to start and end exactly with the title (at least 56% of the screen) on desktop (the prototype's fitIso), also
   under reduced motion, where nothing moves and nothing is pinned. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { FULL, PHONE } from '@/components/motion/media';

export default function StandardsMotion({ className, id, label, children }: { className: string; id: string; label: string; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const wrap = q('[data-wrap]')[0] as HTMLElement, h2 = q('[data-h] h2')[0] as HTMLElement, para = q('[data-h] p:last-child')[0] as HTMLElement | undefined, ims = q('[data-badge]') as HTMLImageElement[];

    /* the badges share one height; the row runs from the start of the title to the end of the paragraph, which ends with the
       last badge (client, 16 Dec: paragraph ends with the last logo, logos smaller: 0.72 of the height that would fill the
       row with the minimum gap; the gaps take up the rest). The row is as wide as the title, or 56% of the screen when
       the title is shorter (client, 15 Dec). */
    const fit = () => {
      if (innerWidth <= 900 || matchMedia(PHONE).matches) { wrap.style.width = ''; if (para) para.style.minWidth = ''; ims.forEach(m => { m.style.height = ''; }); return; }
      const r = document.createRange(); r.selectNodeContents(h2); const tw = Math.max(Math.ceil(r.getBoundingClientRect().width), Math.round(innerWidth * .56));
      const gap = Math.max(18, Math.min(40, innerWidth * .024)), ar = ims.reduce((s, m) => s + (+m.getAttribute('width')! / +m.getAttribute('height')!), 0);
      const bh = Math.max(44, Math.min(100, .72 * (tw - gap * (ims.length - 1)) / ar));
      ims.forEach(m => { m.style.height = bh.toFixed(1) + 'px'; });
      wrap.style.width = tw + 'px';
      if (para) {
        para.style.minWidth = '100%';
        /* the paragraph's lines are ragged, so its box ends past its text: the row is narrowed to the paragraph's longest
           line (never below the title), so the last logo ends where the text ends (client, 16 Dec). The longest line still
           fits, so nothing reflows. */
        const pr = document.createRange(); pr.selectNodeContents(para);
        const lines = new Map<number, [number, number]>();
        for (const x of pr.getClientRects()) { const k = Math.round(x.top), v = lines.get(k); lines.set(k, v ? [Math.min(v[0], x.left), Math.max(v[1], x.right)] : [x.left, x.right]); }
        const pw = Math.max(0, ...[...lines.values()].map(v => v[1] - v[0]));
        if (pw > 0) wrap.style.width = Math.ceil(Math.max(pw, r.getBoundingClientRect().width)) + 'px';
      }
    };
    fit();
    let alive = true;
    document.fonts?.ready.then(() => { if (alive) fit(); }); /* SmoothScroll's one font refresh runs a task after this */
    addEventListener('resize', fit);

    const mm = gsap.matchMedia();
    mm.add(FULL, () => { /* phones: no pin, nothing moves (client, 17 Dec) */
      gsap.fromTo(q('[data-h] > *'), { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1.3, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 65%' } });
      const pin = ScrollTrigger.create({ trigger: el, start: 'top top', end: '+=60%', pin: true });
      /* created after the pin with the section as trigger, as the prototype: it runs from the section's arrival
         to one screen after the pin starts */
      gsap.fromTo(q('[data-bgi]'), { scale: 1.15 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true } });
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      gsap.fromTo([q('[data-bg]')[0], wrap, q('[data-cr]')[0]], { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: sp, start: 'top 50%', end: 'top 2%', scrub: true } });
      /* out: sinks into the ground as the Offices map arrives (its top from the bottom of the screen to 30%) */
      gsap.fromTo(q('[data-dk]'), { opacity: 0 }, { opacity: 1, ease: 'power1.in', immediateRender: false,
        scrollTrigger: { start: () => pin.end, end: () => pin.end + innerHeight * .7, scrub: true } });
    });

    return () => { alive = false; removeEventListener('resize', fit); };
  }, { scope: root });

  return <section ref={root} className={className} id={id} aria-label={label} data-navw>{children}</section>;
}
