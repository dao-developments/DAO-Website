'use client';
/**
 * The site's ONE scroll engine: Lenis drives ScrollTrigger from GSAP's ticker.
 * Nothing else may move the page except explicit button presses, through useScrollTo().
 */
import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from './gsap';

const Ctx = createContext<Lenis | null>(null);
export const useLenis = () => useContext(Ctx);

/** glide to an element or y position (used by buttons such as "Skip to our disciplines") */
export function useScrollTo() {
  const lenis = useLenis();
  return (target: string | number | HTMLElement, duration = 2.2) => {
    if (lenis) lenis.scrollTo(target, { duration, easing: (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2) });
    else if (typeof target === 'number') window.scrollTo({ top: target });
    else (typeof target === 'string' ? document.querySelector(target) : target)?.scrollIntoView();
  };
}

export default function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const raf = useRef<((t: number) => void) | null>(null);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { setLenis(null); return; }
    const l = new Lenis({ lerp: 0.1, wheelMultiplier: 1 });
    l.on('scroll', ScrollTrigger.update);
    raf.current = (t: number) => l.raf(t * 1000);
    gsap.ticker.add(raf.current);
    gsap.ticker.lagSmoothing(0);
    setLenis(l);
    /* the preloader holds the page still, as the prototype does, until it lets go */
    const pre = document.getElementById('pre');
    const go = () => l.start();
    if (pre && !pre.hasAttribute('data-done')) { l.stop(); document.addEventListener('dao:pre', go, { once: true }); }
    /* positions depend on the fonts: measure again once they are in, unless they already were when the pins were made.
       This is the page's only manual refresh (each one re-measures every pin). */
    if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(() => setTimeout(() => ScrollTrigger.refresh(), 0)); /* a task later, so sections that resize themselves for the fonts (Standards) have done so */
    return () => { document.removeEventListener('dao:pre', go); if (raf.current) gsap.ticker.remove(raf.current); l.destroy(); };
  }, []);

  return <Ctx.Provider value={lenis}>{children}</Ctx.Provider>;
}
