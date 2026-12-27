'use client';
/* Small door to EditMode: its code is fetched only here, for someone signed in to /admin, never by a visitor. */
import dynamic from 'next/dynamic';
import { useEffect, useState } from 'react';
import PreviewBar from '@/components/site/PreviewBar';

const EditMode = dynamic(() => import('./EditMode'), { ssr: false });
export default function EditHost() {
  const [inside, setInside] = useState<boolean | null>(null);
  useEffect(() => setInside(window.self !== window.top), []);
  return inside === null ? null : inside ? <EditMode /> : <PreviewBar />;
}
