'use client';
/* Who we are: the prototype's motion (reference/app.js V.studio) in one scope.
   - entrance: title letters rise, the label slides in, the orange rule draws, the belief follows; the picture opens
   - 1979 counts up from 1900 as the founding paragraph arrives
   - manifesto (client, 21 Dec): no pin; the paragraphs rise in reading order and the one drawing is drawn line by line
   - the closing line rises; the achievements paragraph lights up word by word; the logos rise in a wave */
import { useRef, type ReactNode } from 'react';
import { gsap } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { whenShown } from '@/components/motion/pageShown';
import { loadSketch } from '@/components/motion/sketch';

export default function StudioMotion({ className, ar, children }: { className: string; ar: boolean; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const one = (s: string) => el.querySelector<HTMLElement>(s)!;
    const ad = (t: number | string) => (ar ? String(t).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[+d]) : String(t));
    /* the manifesto drawing: put in the page whole (as it stays with reduced motion) */
    const mgd = el.querySelector<HTMLElement>('.wb-mgd .d');
    const sketch = mgd ? loadSketch(mgd) : Promise.resolve([] as SVGPathElement[]);
    const mm = gsap.matchMedia();
    /* the manifesto's first paragraph grows until it ends on the line where the third (beside it) ends; the line
       height then closes the last few pixels. Wide screens only: on phones the paragraphs simply follow each other */
    mm.add('(min-width: 901px)', () => {
      const ps = q('.wb-mgl p'), a = ps[0] as HTMLElement | undefined, b = ps[2] as HTMLElement | undefined;
      if (!a || !b) return;
      const fit = () => {
        a.style.fontSize = ''; a.style.lineHeight = '';
        let lo = 12, hi = 64;
        for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; a.style.fontSize = m + 'px'; if (a.offsetHeight > b.offsetHeight) hi = m; else lo = m; }
        a.style.fontSize = lo + 'px';
        const lh = parseFloat(getComputedStyle(a).lineHeight), n = Math.max(1, Math.round(a.offsetHeight / lh));
        a.style.lineHeight = b.offsetHeight / n + 'px';
      };
      fit(); document.fonts?.ready.then(fit); addEventListener('resize', fit);
      return () => { removeEventListener('resize', fit); a.style.fontSize = ''; a.style.lineHeight = ''; };
    });
    /* the header photo starts level with the top of the letters of "Who we are" (client, 20 Dec). The cap top is
       found from the font itself (canvas metrics), so it holds in English (Montserrat) and Arabic (FF Shamel) */
    mm.add('(min-width: 901px)', () => {
      const h1 = one('.wb-h1'), pic = el.querySelector<HTMLElement>('.wb-hpic'), hero = one('.wb-hero');
      if (!pic) return;
      const cx = document.createElement('canvas').getContext('2d')!;
      const place = () => {
        const cs = getComputedStyle(h1);
        cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const raw = (h1.textContent || '').trim().split(/\s+/)[0] || 'W', first = cs.textTransform === 'uppercase' ? raw.toUpperCase() : raw; /* measured as shown (the title is set in capitals) */
        const m = cx.measureText(first);
        const fs = parseFloat(cs.fontSize), lh = parseFloat(cs.lineHeight) || fs * 1.2;
        const asc = m.fontBoundingBoxAscent ?? fs * .968, desc = m.fontBoundingBoxDescent ?? fs * .251;
        const capTop = (lh - asc - desc) / 2 + asc - m.actualBoundingBoxAscent;
        /* offsetTop ignores the title's entrance transform, so the photo is placed where the title rests */
        let top = capTop;
        for (let n: HTMLElement | null = h1; n && n !== hero; n = n.offsetParent as HTMLElement | null) top += n.offsetTop;
        pic.style.top = `${Math.round(top)}px`;
      };
      place();
      document.fonts?.ready.then(place);
      addEventListener('resize', place);
      return () => { removeEventListener('resize', place); pic.style.top = ''; };
    });
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      /* entrance, held until the page is on screen */
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(ar ? one('.wb-h1') : q('.wb-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
        .from(q('.wb-lbl'), { opacity: 0, x: -20, duration: 1, ease: 'expo.out' }, 0)
        .from(q('.wb-rule'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut' }, .35)
        .from(q('.wb-tag span'), { opacity: 0, y: 26, duration: 1.2, stagger: .14, ease: 'expo.out' }, .6)
        .fromTo(q('.wb-hpic .im'), { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.8, ease: 'expo.inOut' }, .4)
        .fromTo(q('.wb-hpic img'), { scale: 1.25 }, { scale: 1, duration: 2.6, ease: 'expo.out' }, .4);
      const off = whenShown(() => intro.play());

      /* 1979 */
      const yb = one('.wb-yr b'), y0 = { v: 1900 }; yb.textContent = ad(1900);
      gsap.to(y0, { v: 1979, duration: 2, ease: 'power3.out', scrollTrigger: { trigger: one('.wb-found'), start: 'top 72%' }, onUpdate: () => { yb.textContent = ad(Math.round(y0.v)); } });
      gsap.from(q('.wb-ft p'), { opacity: 0, y: 34, duration: 1.3, stagger: .15, ease: 'expo.out', scrollTrigger: { trigger: one('.wb-found'), start: 'top 70%' } });

      /* manifesto: the paragraphs rise in reading order and the drawing is drawn line by line as the section arrives */
      const mg = one('.wb-mg');
      gsap.from(q('.wb-mgl li'), { opacity: 0, y: 26, duration: 1.1, stagger: .12, ease: 'expo.out', scrollTrigger: { trigger: mg, start: 'top 70%' } });
      let alive = true;
      sketch.then(ps => {
        if (!alive || !ps.length) return;
        gsap.set(ps, { strokeDasharray: 1, strokeDashoffset: 1 });
        gsap.to(ps, { strokeDashoffset: 0, duration: .9, ease: 'power1.out', stagger: { amount: 1.6 }, scrollTrigger: { trigger: mg, start: 'top 65%' } });
      });

      /* closing line */
      const leg = el.querySelector('.wb-leg');
      if (leg) {
        gsap.from(q('.wb-we'), { opacity: 0, y: 16, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: leg, start: 'top 70%' } });
        gsap.from(q('.wb-big .ln>span'), { yPercent: 110, duration: 1.4, stagger: .14, ease: 'expo.out', scrollTrigger: { trigger: leg, start: 'top 65%' } });
      }
      /* achievements: the paragraph lights up word by word (English, with the certifications in bold) */
      const p = el.querySelector<HTMLElement>('[data-ach]');
      if (p && !ar) {
        p.innerHTML = p.textContent!.replace(/(ISO 9001(?::2015)?|ISO 14001|ISO 45001|1998)/g, '<b>$1</b>').split(/(\s+)/).map(w => (/^\s+$/.test(w) ? w : `<span class="wd">${w}</span>`)).join('')
          .replace(/<span class="wd">([^<]*)<b>/g, '<b><span class="wd">$1').replace(/<\/b>([^<]*)<\/span>/g, '$1</span></b>');
        const ws = Array.from(p.querySelectorAll<HTMLElement>('.wd'));
        gsap.timeline({ scrollTrigger: { trigger: p, start: 'top 80%', end: 'bottom 50%', scrub: true,
          onUpdate: s => { const k = Math.round(s.progress * ws.length); ws.forEach((w, i) => { w.style.opacity = i < k ? '1' : '.18'; }); } } });
      }
      gsap.from(q('.wb-ab>p'), { opacity: 0, y: 28, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: one('.wb-ach'), start: 'top 70%' } });
      // the whole group arrives within about a second, however many logos it holds (41 clients)
      q('.wb-logos').forEach(g => gsap.from(g.querySelectorAll('a'), { opacity: 0, y: 30, duration: 1.1, stagger: { amount: Math.min(.06 * (g.children.length - 1), .9) }, ease: 'expo.out', scrollTrigger: { trigger: g, start: 'top 85%' } }));
      return () => { alive = false; off(); };
    });
  }, { scope: root });
  return <main ref={root} className={className} data-v="studio">{children}</main>;
}
