'use client';
/* One page change for the whole site, as the prototype's (reference/app.js "ROUTER + TRANSITIONS"): two panels close
   over the page, the new page is built and its first pictures decoded out of sight, then the panels lift away and the
   new page's entrance plays (dao:reveal). A link to the page already open does nothing here. Reduced motion: plain navigation. */
import { useEffect, useRef } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useLenis } from '@/components/motion/SmoothScroll';
import s from './Curtain.module.css';

/* the new page starts at y: moved there before its triggers are measured (so nothing below plays early), measured,
   then moved again in case its pins made it taller */
const toY = (y: number, l: { scrollTo: (y: number, o: { immediate: boolean; force: boolean }) => void } | null) => {
  l?.scrollTo(y, { immediate: true, force: true }); window.scrollTo(0, y);
  ScrollTrigger.refresh();
  if (y) { l?.scrollTo(y, { immediate: true, force: true }); window.scrollTo(0, y); }
};

export default function Curtain() {
  const router = useRouter();
  const path = usePathname();
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  const root = useRef<HTMLDivElement>(null);
  const opening = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.('a');
      if (!a || !a.href || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || !/^\/(en|ar)(\/|$)/.test(url.pathname) || url.pathname === location.pathname) return;
      if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      e.preventDefault();
      if (busy.current) return;
      busy.current = true;
      const el = root.current!, pn = el.querySelectorAll('[data-pn]');
      document.documentElement.dataset.curtain = 'closed';
      lenisRef.current?.stop();
      gsap.timeline({ onComplete: () => {
        /* a change of language loads the page afresh, as the prototype did (the whole page, html lang and dir
           included, belongs to one language, and its preloader plays again) */
        if (url.pathname.slice(0, 3) !== location.pathname.slice(0, 3)) { location.assign(url.href); return; }
        opening.current = () => open(el, pn);
        router.push(url.pathname + url.search + url.hash, { scroll: false });
        /* never left closed: if the new page has not arrived in a few seconds, lift the panels anyway */
        setTimeout(() => { const f = opening.current; opening.current = null; f?.(); }, 6000);
      } }).set(el, { visibility: 'visible' })
        .fromTo(pn, { y: 0, yPercent: 100 }, { y: 0, yPercent: 0, duration: .75, ease: 'expo.inOut', stagger: .07 });
    };
    const open = async (el: HTMLElement, pn: NodeListOf<Element>) => {
      const l = lenisRef.current;
      /* a page may ask to open where the visitor left it (the projects explorer, back from a project) */
      const y = +(document.documentElement.dataset.restoreY || 0); delete document.documentElement.dataset.restoreY;
      toY(y, l);
      const imgs = [...document.querySelectorAll<HTMLImageElement>('main img')].filter(i => i.getBoundingClientRect().top < innerHeight && i.offsetWidth).slice(0, 4);
      await Promise.race([Promise.all(imgs.map(i => { i.loading = 'eager'; return i.decode().catch(() => {}); })), new Promise(r => setTimeout(r, 900))]);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      ScrollTrigger.refresh();
      gsap.timeline({ onComplete: () => { gsap.set(el, { visibility: 'hidden' }); l?.start(); busy.current = false; } })
        .to([...pn].reverse(), { yPercent: -100, duration: .85, ease: 'expo.inOut', stagger: .07 })
        .add(() => { delete document.documentElement.dataset.curtain; document.dispatchEvent(new Event('dao:reveal')); }, .3);
    };
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [router]);

  /* the new page is in: lift the panels. A page reached with the browser's back or forward buttons has no curtain
     and starts at its top, as in the prototype. */
  const last = useRef(path);
  useEffect(() => {
    if (last.current === path) return;
    last.current = path;
    const f = opening.current; opening.current = null;
    if (f) { f(); return; }
    const y = +(document.documentElement.dataset.restoreY || 0); delete document.documentElement.dataset.restoreY;
    toY(y, lenisRef.current);
    requestAnimationFrame(() => ScrollTrigger.refresh());
  }, [path]);

  return <div ref={root} className={s.c} aria-hidden><div className={`${s.pn} ${s.b}`} data-pn /><div className={s.pn} data-pn /></div>;
}
