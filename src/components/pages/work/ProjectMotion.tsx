'use client';
/* A project page: the prototype's motion (reference/app.js V.project and the lightbox) in one scope.
   - the name rises word by word, the photo drifts as the page scrolls
   - key figures count up; chapters' rules draw; photos open from the bottom and drift
   - long chapters open as an excerpt with Read more; the gallery strip scrolls with its arrows
   - the chapter bar follows the reading; photos open full-screen (arrow keys, Escape)
   - at the end the next project holds the screen while a bar fills, then opens it */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { whenShown } from '@/components/motion/pageShown';

export default function ProjectMotion({ className, imgs, isCase, ar, children }: { className: string; imgs: string[]; isCase: boolean; ar: boolean; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const one = <E extends Element = HTMLElement>(s: string) => el.querySelector<E>(s);
    const T = (en: string, a: string) => (ar ? a : en);
    const pad = (n: number) => String(n).padStart(2, '0');
    const offs: (() => void)[] = [];

    /* lightbox */
    const LB = one('#lb')!, LI = one<HTMLImageElement>('#lbI')!, LC = one('#lbC')!;
    let LBI: string[] = [], LBK = 0, lbOn = false;
    const lbShow = () => { LI.src = LBI[LBK]; LC.textContent = `${pad(LBK + 1)} / ${pad(LBI.length)}`; gsap.fromTo(LI, { opacity: 0, scale: .97 }, { opacity: 1, scale: 1, duration: .6, ease: 'expo.out' }); };
    const lbOpen = (list: string[], k: number) => { LBI = list; LBK = k; lbOn = true; lenisRef.current?.stop(); gsap.to(LB, { autoAlpha: 1, duration: .5 }); lbShow(); };
    const lbClose = () => { lbOn = false; gsap.to(LB, { autoAlpha: 0, duration: .4 }); lenisRef.current?.start(); };
    const lbStep = (d: number) => { LBK = (LBK + d + LBI.length) % LBI.length; lbShow(); };
    const key = (e: KeyboardEvent) => { if (!lbOn) return; if (e.key === 'Escape') lbClose(); if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); };
    addEventListener('keydown', key); offs.push(() => { removeEventListener('keydown', key); if (lbOn) lenisRef.current?.start(); });

    const caseList = q('.cs [data-lb] img').map(i => (i as HTMLImageElement).src);
    const onClick = (e: MouseEvent) => {
      const t = e.target as Element;
      if (t.closest('#lbX')) return lbClose();
      if (t.closest('#lbP')) return lbStep(-1);
      if (t.closest('#lbN')) return lbStep(1);
      const cb = t.closest('.cs [data-lb]'); if (cb) return lbOpen(caseList, q('.cs [data-lb]').indexOf(cb as HTMLElement));
      const pb = t.closest<HTMLElement>('.pj-st .pj-im'); if (pb) return lbOpen(imgs, +pb.dataset.k!);
      const more = t.closest<HTMLElement>('.pj-ab .bd.fold .more'); if (more) return toggleFold(more.closest('.bd') as HTMLElement);
      const ch = t.closest<HTMLElement>('.pj-cn a:not(.bk)'); if (ch) { e.preventDefault(); const s = one('#pa' + ch.dataset.a); if (s) lenisRef.current ? lenisRef.current.scrollTo(s, { offset: -120, duration: 1.2 }) : s.scrollIntoView({ behavior: 'smooth' }); return; }
      const sv = t.closest('.pj-strip .pv, .pj-strip .nx'); if (sv) { const tr = one('.pj-strip .tr')!; tr.scrollBy({ left: (sv.classList.contains('nx') ? 1 : -1) * tr.clientWidth * .8, behavior: 'smooth' }); }
    };
    el.addEventListener('click', onClick); offs.push(() => el.removeEventListener('click', onClick));

    /* long chapters open as an excerpt; Read more unfolds the rest */
    const shut = (bi: HTMLElement) => Math.round(parseFloat(getComputedStyle(bi).lineHeight) * 4.2);
    q('.pj-ab .bd.fold').forEach(bd => { const bi = bd.querySelector<HTMLElement>('.bi')!; gsap.set(bi, { height: shut(bi) }); });
    const toggleFold = (bd: HTMLElement) => {
      const bi = bd.querySelector<HTMLElement>('.bi')!, lab = bd.querySelector('.more span')!, open = !bd.classList.contains('open');
      bd.classList.toggle('open', open); lab.textContent = open ? T('Show less', 'عرض أقل') : T('Read more', 'اقرأ المزيد');
      gsap.to(bi, { height: open ? bi.scrollHeight : shut(bi), duration: .8, ease: 'expo.inOut', onComplete: () => { if (open) bi.style.height = 'auto'; ScrollTrigger.refresh(); } });
    };

    /* chapter bar */
    const cn = one('.pj-cn');
    if (cn) {
      const ls = Array.from(cn.querySelectorAll('a:not(.bk)')), pg = cn.querySelector<HTMLElement>('.pg')!, back = one('.pj-back');
      ScrollTrigger.create({ trigger: one('.pj-st'), start: 'top 70%', end: 'bottom 40%', onToggle: st => back?.classList.toggle('away', st.isActive) });
      q('.pj-a').forEach((sc, k) => ScrollTrigger.create({ trigger: sc, start: 'top 55%', end: 'bottom 55%', onToggle: st => { if (st.isActive) ls.forEach((l, j) => l.classList.toggle('on', j === k)); } }));
      ScrollTrigger.create({ trigger: one('.pj-st'), start: 'top 60%', end: 'bottom 60%', onUpdate: st => { pg.style.transform = `scaleX(${st.progress})`; } });
    }
    q('img').forEach(i => { const im = i as HTMLImageElement; if (!im.complete) im.addEventListener('load', () => ScrollTrigger.refresh(), { once: true }); });

    /* next project: hold to arrive */
    const nxA = one<HTMLAnchorElement>('#pjN');
    if (nxA) {
      const bar = nxA.querySelector<HTMLElement>('.bar i')!, nim = nxA.querySelector('img');
      let gone = false;
      const reduceNow = matchMedia('(prefers-reduced-motion: reduce)').matches;  /* the bar still fills; the picture holds still */
      ScrollTrigger.create({ trigger: nxA, start: 'top top', end: '+=70%', pin: true, scrub: true,
        onUpdate: s => { bar.style.transform = `scaleX(${s.progress})`; if (!reduceNow) gsap.set(nim, { scale: 1.15 - .15 * s.progress }); },
        onLeave: () => { if (!gone) { gone = true; nxA.click(); } } });
    }

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      let intro: gsap.core.Timeline;
      if (isCase) {
        intro = gsap.timeline({ paused: true })
          .from(q('.cs-hero h1 .ln>span'), { yPercent: 110, duration: 1.4, stagger: .06, ease: 'expo.out' }, .25)
          .from(q('.cs-hero .tg, .cs-hero .ar, .cs-hero .sb, .cs-hero .aw'), { opacity: 0, y: 24, duration: 1.2, stagger: .08, ease: 'expo.out' }, .5);
        gsap.to(q('.cs-hero img'), { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: one('.cs-hero'), start: 'top top', end: 'bottom top', scrub: true } });
        q('.cs [data-cs]').forEach(e => gsap.fromTo(e, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 88%' } }));
        q('.cs .cs-end i, .cs .cs-q i').forEach(e => gsap.fromTo(e, { scaleX: 0 }, { scaleX: 1, duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: e, start: 'top 90%' } }));
      } else {
        intro = gsap.timeline({ paused: true })
          .from(q('.pj-h h1 .ln>span'), { yPercent: 110, duration: 1.4, stagger: .06, ease: 'expo.out' }, .25)
          .from(q('.pj-back'), { opacity: 0, x: -20, duration: 1, ease: 'expo.out' }, .6);
        if (imgs[0]) gsap.to(q('.pj-h img'), { yPercent: 14, scale: 1.08, ease: 'none', scrollTrigger: { trigger: one('.pj-h'), start: 'top top', end: 'bottom top', scrub: true } });
        const fb = one('.pj-fb');
        gsap.from(q('.pj-bd'), { y: 40, opacity: 0, duration: 1.3, ease: 'expo.out', scrollTrigger: { trigger: fb, start: 'top 92%' } });
        gsap.from(q('.pj-meta>div'), { y: 20, opacity: 0, duration: 1.1, stagger: .05, ease: 'expo.out', scrollTrigger: { trigger: fb, start: 'top 88%' } });
        q('.pj-kf .kf').forEach((c, k) => { const st = { trigger: fb, start: 'top 85%' };
          gsap.from(c.querySelector('.kfs'), { scaleX: 0, duration: 1.6, delay: .3 + k * .12, ease: 'expo.inOut', scrollTrigger: st });
          gsap.from(c.querySelectorAll('.v, .l'), { y: 26, opacity: 0, duration: 1.1, delay: .15 + k * .12, stagger: .08, ease: 'expo.out', scrollTrigger: st });
          const b = c.querySelector<HTMLElement>('b[data-n]');
          if (b) { const n = +b.dataset.n!, dp = +b.dataset.d!, o = { v: 0 };
            gsap.to(o, { v: n, duration: 1.8, delay: .2 + k * .12, ease: 'power3.out', scrollTrigger: st, onUpdate: () => { b.textContent = o.v.toLocaleString('en', { minimumFractionDigits: dp, maximumFractionDigits: dp }); } }); } });
        q('.pj-a').forEach(a => {
          gsap.from(a.querySelector('.pj-ah i'), { scaleX: 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: a, start: 'top 80%' } });
          gsap.from(a.querySelectorAll('.pj-ah .no, .pj-ah h2'), { yPercent: 60, opacity: 0, duration: 1.2, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: a, start: 'top 80%' } });
        });
        q('.pj-full, .pj-pair .pj-im').forEach(b => gsap.fromTo(b, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.4, ease: 'expo.out', scrollTrigger: { trigger: b, start: 'top 90%' } }));
        q('.pj-full img').forEach(im => gsap.fromTo(im, { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im.closest('.pj-full'), start: 'top bottom', end: 'bottom top', scrub: true } }));
      }
      return whenShown(() => intro.play());
    });
    /* the explorer, opened next, may return to where the visitor left it */
    offs.push(() => { try { sessionStorage.setItem('dao:left', String(Date.now())); } catch { /* storage off */ } });
    return () => offs.forEach(f => f());
  }, { scope: root });
  return <main ref={root} className={className} data-v="project">{children}</main>;
}
