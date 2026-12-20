'use client';
/* The second hero option, the Grand Mosque at sunset (client, 17 Dec: a "living" photo): the camera drifts left and right by
   under 1%, a faint glow breathes on the sun, the palms on the left sway a little. Loaded by HeroSwitch only when chosen.
   Served as the full 3840 px file on every screen (client, 16 Dec: the screen-sized copies looked soft). */
import type { CSSProperties } from 'react';
import type { Locale } from '@/lib/i18n';
import PalmSway from './PalmSway';
import s from './Hero.module.css';

/* soft warm streaks through the sun: each one slowly turns, shows and fades on its own
   15 s cycle, starting at a different moment, so only two or three are ever visible (client, 17 Dec). [angle, length, start] */
const RAYS: [number, number, number][] = [[14, .2, 0], [52, .15, -2.1], [97, .19, -4.3], [128, .14, -6.4], [163, .21, -8.6], [211, .16, -10.7], [246, .18, -12.9], [301, .15, -3.2], [337, .2, -9.6]];

export default function HeroMosque({ l, onReady }: { l: Locale; onReady: () => void }) {
  return (
    <div className={s.live}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/img/hon/great-mosque-riyadh.webp" alt={l === 'ar' ? 'الجامع الكبير' : 'The Grand Mosque'} onLoad={onReady} decoding="async" className={`${s.img} ${s.imgGm}`} />
      {/* the palm group on the left sways (PalmSway: a small WebGL canvas over the palms; phones never load it) */}
      <PalmSway className={`${s.palms} ${s.palmL}`} src="/img/hero/palms-left.webp" />
      <div className={s.sun} aria-hidden><i className={s.glow} />{RAYS.map(([a, len, d], i) => <i key={i} className={s.ray} style={{ '--a': `${a}deg`, '--l': len, '--d': `${d}s` } as CSSProperties} />)}</div>
    </div>
  );
}
