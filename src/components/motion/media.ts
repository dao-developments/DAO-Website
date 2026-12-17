/* The home page has two kinds of motion (client, 17 Dec):
   - FULL: screens wider than a phone with motion allowed: pins, scrubbed scenes, everything in docs/MOTION-SPEC.md
   - SIMPLE: phones, or reduced motion: no pins and nothing tied to the scroll; each section is a plain block and
     the ones with several items (Expertise, Selected Work, Honours) change item with a swipe or a tap
   The CSS uses the same breakpoint: @media (max-width: 760px). */
export const PHONE = '(max-width: 760px)';
export const FULL = '(prefers-reduced-motion: no-preference) and (min-width: 761px)';
export const SIMPLE = '(prefers-reduced-motion: reduce), (max-width: 760px)';
/* phones with motion allowed: small arrival fades only */
export const PHONE_MOTION = '(prefers-reduced-motion: no-preference) and (max-width: 760px)';

/* a horizontal swipe on el calls step(+1) for the next item and step(-1) for the one before (mirrored in Arabic).
   Vertical swipes are left to the page. Returns the clean-up. */
export function onSwipe(el: HTMLElement, step: (d: 1 | -1) => void) {
  let x0 = 0, y0 = 0, on = false;
  const start = (e: TouchEvent) => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; on = e.touches.length === 1; };
  const end = (e: TouchEvent) => {
    if (!on) return; on = false;
    const t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
    const rtl = document.documentElement.dir === 'rtl';
    step((dx < 0) !== rtl ? 1 : -1);
  };
  el.addEventListener('touchstart', start, { passive: true });
  el.addEventListener('touchend', end, { passive: true });
  return () => { el.removeEventListener('touchstart', start); el.removeEventListener('touchend', end); };
}
