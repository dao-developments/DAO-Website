'use client';
/* Motion for a section below the first screen. Works like useGSAP(fn, { scope }), with one difference:
   the sections set themselves up one after another, each in its own short task, in page order, instead of
   all inside the page's first render. The visitor is still on the first screen while this happens, so
   nothing looks different; the phone just never freezes for the whole set-up at once.
   Everything created inside fn belongs to one gsap.context and is reverted on unmount, as with useGSAP. */
import { useEffect, type RefObject } from 'react';
import { gsap } from './gsap';

type Safe = <F extends (...a: never[]) => unknown>(f: F) => F;
type Fn = (ctx: gsap.Context, contextSafe: Safe) => void | (() => void);

const queue: (() => void)[] = [];
let waiting = false;
const pump = () => {
  if (waiting || !queue.length) return;
  waiting = true;
  setTimeout(() => { waiting = false; queue.shift()?.(); pump(); }, 0);
};

export function useSectionMotion(fn: Fn, { scope }: { scope: RefObject<Element | null> }) {
  useEffect(() => {
    let ctx: gsap.Context | null = null;
    const job = () => {
      if (!scope.current) return;
      ctx = gsap.context(self => fn(self, (f => self.add(null as unknown as string, f)) as Safe), scope.current);
    };
    queue.push(job); pump();
    return () => { const i = queue.indexOf(job); if (i >= 0) queue.splice(i, 1); ctx?.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
}
