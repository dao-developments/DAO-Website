'use client';
/* World map (content/map.json). MOTION: MOTION-SPEC §9 (draws while rising into view; city focus on click;
   then a short pin dives into Riyadh). Port the interaction from reference/app.js buildMap(). */
/* The map paths (about 120 KB) are not sent inside the page: they load as their own cached file when the
   section comes within a screen and a half of view. Sent with the page, they were in the HTML and again in the React data. */
import { useEffect, useRef, useState } from 'react';
import s from './Offices.module.css';

type Pt = [number, number];
type MapData = { W: number; H: number; c: { n: string; d: string; h?: number }[]; s: Record<string, Pt>; p: Record<string, Pt> };
const W = 1000, H = 760; // content/map.json W and H, so the box has its size before the paths arrive
const arc = (a: Pt, b: Pt) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = .22; return `M${a[0]} ${a[1]} Q${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`; };
const OFFICES = ['Riyadh', 'Amman', 'Baghdad'];

export default function OfficesMap({ names }: { names: Record<string, string> }) {
  const ref = useRef<SVGSVGElement>(null);
  const [M, setM] = useState<MapData | null>(null);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    let live = true;
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      import('../../../content/map.json').then(m => { if (live) setM(m.default as unknown as MapData); });
    }, { rootMargin: '150% 0px' });
    io.observe(el);
    return () => { live = false; io.disconnect(); };
  }, []);
  const label = OFFICES.map(n => names[n] || n).join(', ');
  if (!M) return <svg ref={ref} className={s.svg} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label} />;
  const R = M.s.Riyadh, A = M.s.Amman;
  return (
    <svg ref={ref} className={s.svg} viewBox={`0 0 ${M.W} ${M.H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={label}>
      <g>{M.c.map(c => <path key={c.n} d={c.d} className={c.h ? s.ctH : s.ct} />)}</g>
      <g>{Object.entries(M.p).map(([n, q]) => <path key={n} d={arc(['Petra', 'Aqaba'].includes(n) ? A : R, q)} className={s.arc} />)}</g>
      <g>{['Amman', 'Baghdad'].map(n => <path key={n} d={arc(R, M.s[n])} className={s.arcO} />)}</g>
      <g>{Object.entries(M.p).map(([n, q]) => <circle key={n} cx={q[0]} cy={q[1]} r={3.2} className={s.pd} />)}</g>
      <g>{OFFICES.map(n => { const q = M.s[n]; return (
        <g key={n}><circle cx={q[0]} cy={q[1]} r={6} className={s.st} /><text x={q[0] + 12} y={q[1] + 4} className={s.stT}>{names[n] || n}</text></g>); })}</g>
    </svg>
  );
}
