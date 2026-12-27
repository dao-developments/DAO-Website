'use client';
/* The home sections set themselves up for one of two layouts: the desktop page (pins, scenes) or the phone page (media.ts).
   A window made narrower, or a folding phone opened, crosses from one to the other, and a section that carried on from its
   old state showed gaps: no photo or words in Honours, no map in Offices (client, 24 Dec). So on a crossing the sections
   are built again from their server markup, in a clean state. The wrapper has no box of its own; React takes it out whole,
   with the pin spacers GSAP put round the sections. */
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollTrigger } from './gsap';
import { SIMPLE } from './media';

export default function LayoutSwitch({ children }: { children: ReactNode }) {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    const mq = window.matchMedia(SIMPLE);
    const on = () => setTurn(t => t + 1);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  /* the new sections make their pins one after another (useSectionMotion): measure once they are all in */
  useEffect(() => { if (!turn) return; const id = setTimeout(() => ScrollTrigger.refresh(), 400); return () => clearTimeout(id); }, [turn]);
  return <div key={turn} style={{ display: 'contents' }}>{children}</div>;
}
