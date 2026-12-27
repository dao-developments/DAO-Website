'use client';
/* Text alignment chosen in the editor for the fixed texts of a page: { text: 'center' | 'end' | 'start' }. The layout renders
   this only when at least one was chosen. */
import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';
import { bare, elementsFor } from '@/lib/cms/find';

export default function AlignText({ value }: { value: Record<string, string> }) {
  const path = usePathname();
  useLayoutEffect(() => {
    const want = new Map(Object.entries(value).map(([t, a]) => [bare(t), a]));
    const found = elementsFor(document.body, t => want.has(t));
    found.forEach(([el, t]) => { el.style.textAlign = want.get(t)!; });
    return () => found.forEach(([el]) => { el.style.textAlign = ''; });
  }, [path, value]);
  return null;
}
