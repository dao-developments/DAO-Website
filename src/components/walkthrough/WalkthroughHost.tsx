'use client';
/* Waits for a request to open the walkthrough. Its code and three.js load only then (next/dynamic), the 2.8 MB model once it is open. */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import type { Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import { WALK_EVENT } from './open';

const Walkthrough = dynamic(() => import('./Walkthrough'), { ssr: false });

export default function WalkthroughHost({ w, l }: { w: Home['walkthrough']; l: Locale }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const on = () => setOpen(true);
    window.addEventListener(WALK_EVENT, on);
    return () => window.removeEventListener(WALK_EVENT, on);
  }, []);
  return open ? <Walkthrough w={w} l={l} onClosed={() => setOpen(false)} /> : null;
}
