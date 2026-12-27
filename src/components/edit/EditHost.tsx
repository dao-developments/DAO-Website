'use client';
/* Small door to EditMode: its code (and Sanity's) is fetched only here, never by a visitor. */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import PreviewBar from '@/components/site/PreviewBar';

const EditMode = dynamic(() => import('./EditMode'), { ssr: false });
export default function EditHost(p: { projectId: string; dataset: string }) {
  const [inside, setInside] = useState<boolean | null>(null);
  useEffect(() => setInside(window.self !== window.top), []);
  return inside === null ? null : inside ? <EditMode {...p} /> : <PreviewBar />;
}
