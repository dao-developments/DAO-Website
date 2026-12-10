/* Static, server-rendered map (content/map.json). MOTION: MOTION-SPEC §9 (draws while rising into view; city focus on click;
   then a short pin dives into Riyadh). Port the interaction from reference/app.js buildMap(). */
import map from '../../../content/map.json';
import s from './Offices.module.css';

type Pt = [number, number];
const M = map as unknown as { W: number; H: number; c: { n: string; d: string; h?: number }[]; s: Record<string, Pt>; p: Record<string, Pt> };
const arc = (a: Pt, b: Pt) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = .22; return `M${a[0]} ${a[1]} Q${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`; };
const OFFICES = ['Riyadh', 'Amman', 'Baghdad'];

export default function OfficesMap({ names }: { names: Record<string, string> }) {
  const R = M.s.Riyadh, A = M.s.Amman;
  return (
    <svg className={s.svg} viewBox={`0 0 ${M.W} ${M.H}`} preserveAspectRatio="xMidYMid meet" role="img" aria-label={OFFICES.map(n => names[n] || n).join(', ')}>
      <g>{M.c.map(c => <path key={c.n} d={c.d} className={c.h ? s.ctH : s.ct} />)}</g>
      <g>{Object.entries(M.p).map(([n, q]) => <path key={n} d={arc(['Petra', 'Aqaba'].includes(n) ? A : R, q)} className={s.arc} />)}</g>
      <g>{['Amman', 'Baghdad'].map(n => <path key={n} d={arc(R, M.s[n])} className={s.arcO} />)}</g>
      <g>{Object.entries(M.p).map(([n, q]) => <circle key={n} cx={q[0]} cy={q[1]} r={3.2} className={s.pd} />)}</g>
      <g>{OFFICES.map(n => { const q = M.s[n]; return (
        <g key={n}><circle cx={q[0]} cy={q[1]} r={6} className={s.st} /><text x={q[0] + 12} y={q[1] + 4} className={s.stT}>{names[n] || n}</text></g>); })}</g>
    </svg>
  );
}
