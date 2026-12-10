# How a section adds motion

Every section follows this shape: client component, one scope, triggers only on its own elements, cleaned up automatically.

```tsx
'use client';
import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '@/components/motion/gsap';

export default function DisciplinesMotion({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const items = gsap.utils.toArray<HTMLElement>('[data-item]');
      const tl = gsap.timeline({
        scrollTrigger: { trigger: root.current, start: 'top top', end: `+=${items.length * 100}%`, pin: true, scrub: true },
      });
      items.slice(1).forEach((el, i) => tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 1 }, i));
      tl.to({}, { duration: .4 }); // the "hold": empty time at the end of the pin, never a snap
    });
  }, { scope: root });
  return <section ref={root}>{children}</section>;
}
```

Rules:
- Keep the server component for markup and content; wrap it with a small client component for motion.
- Selector strings inside `useGSAP` are scoped to `root`, so class names can never reach another section.
- Animate `transform`, `opacity`/`autoAlpha` and (rarely) `clip-path` only.
- No `ScrollTrigger.sort()`, no `onLeave` that scrolls the page, no timers that move the page.
