'use client';
/* Compares the two opening photos (client, 20 Dec: "a small switch to see both, something hidden").
   Only with ?compare in the address: two small dots at the side of the hero, or the keys 1 and 2, crossfade between the
   Royal Art Museum (1, the site's photo) and the Grand Mosque (2). Without it nothing is drawn or downloaded. */
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import dynamic from 'next/dynamic';
import type { Locale } from '@/lib/i18n';
import s from './Hero.module.css';

const HeroMosque = dynamic(() => import('./HeroMosque'), { ssr: false });
const NAMES = { en: ['Royal Art Museum', 'The Grand Mosque'], ar: ['متحف الفنون الملكي', 'الجامع الكبير'] };

export default function HeroSwitch({ l }: { l: Locale }) {
  const ref = useRef<HTMLDivElement>(null);
  const [hero, setHero] = useState<HTMLElement | null>(null); /* set only when comparing */
  const [pick, setPick] = useState(0);
  const [asked, setAsked] = useState(false); /* the second photo stays in place once it has been opened */
  const [ready, setReady] = useState(false);
  const on = pick === 1 && ready;

  useEffect(() => {
    if (new URLSearchParams(location.search).has('compare')) setHero(ref.current!.closest('section'));
  }, []);
  useEffect(() => {
    if (!hero) return;
    const key = (e: KeyboardEvent) => { if (e.key === '1') setPick(0); else if (e.key === '2') setPick(1); };
    addEventListener('keydown', key);
    return () => removeEventListener('keydown', key);
  }, [hero]);
  useEffect(() => { if (pick === 1) setAsked(true); }, [pick]);
  useEffect(() => { hero?.toggleAttribute('data-second', on); }, [hero, on]);

  return (
    <>
      <div ref={ref} className={s.second} data-on={on ? '' : undefined} aria-hidden={!on}>
        {asked && <HeroMosque l={l} onReady={() => setReady(true)} />}
      </div>
      {hero && createPortal(
        <div className={s.switch} role="group" aria-label={l === 'ar' ? 'مقارنة الصورتين' : 'Compare the two photos'}>
          {NAMES[l].map((n, i) => <button key={n} type="button" aria-pressed={pick === i} aria-label={n} title={n} onClick={() => setPick(i)} />)}
        </div>, hero)}
    </>
  );
}
