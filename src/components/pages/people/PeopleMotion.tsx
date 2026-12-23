'use client';
/* People: the prototype's motion (reference/app.js V.people) in one scope.
   - header: the title rises, a small wall of twelve team faces fills in, then one face changes now and then
   - the wall: each portrait opens from the bottom as it arrives
   - a portrait opens the viewer: full-screen, with previous and next (arrow keys), closed with Escape */
import { useRef, type ReactNode } from 'react';
import { gsap } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { useLenis } from '@/components/motion/SmoothScroll';
import { whenShown } from '@/components/motion/pageShown';
import { abs } from '@/lib/cms/photo';
import type { Person } from './PeopleMarkup';

export default function PeopleMotion({ className, people, children }: { className: string; people: Person[]; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis); lenisRef.current = lenis;
  useSectionMotion(() => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    const one = <T extends Element = HTMLElement>(s: string) => el.querySelector<T>(s)!;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pad = (n: number) => String(n).padStart(2, '0');
    const offs: (() => void)[] = [];

    /* the header wall: twelve faces, shuffled, one changing every few seconds */
    const pool = people.filter(p => p.g !== 'F' && !p.ph).sort(() => Math.random() - .5), N = 12, M = one('#peMos');
    M.innerHTML = pool.slice(0, N).map(p => `<span class="t"><img src="${abs(p.img)}" alt=""></span>`).join('');
    const ts = Array.from(M.querySelectorAll<HTMLElement>('.t'));
    let nx = N;
    const swap = () => { if (pool.length <= N) return; const t = ts[Math.floor(Math.random() * N)], old = t.querySelector('img')!, p = pool[nx++ % pool.length];
      const im = new Image(); im.src = abs(p.img); im.alt = ''; im.style.clipPath = 'inset(0 0 100% 0)'; t.appendChild(im);
      gsap.to(im, { clipPath: 'inset(0 0 0% 0)', duration: 1.1, ease: 'expo.inOut', onComplete: () => old.remove() }); };

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ paused: true, delay: .25 })
        .from(q('.pe-h1 .ch'), { yPercent: 60, opacity: 0, duration: 1.3, stagger: .035, ease: 'expo.out' })
        .from(q('.pe-hero .wb-lbl, .pe-hero .ex-k'), { opacity: 0, y: 14, duration: 1, ease: 'expo.out' }, .1)
        .from(q('.pe-hero .so-intro, .pe-join'), { opacity: 0, y: 24, duration: 1.2, stagger: .1, ease: 'expo.out' }, .5)
        .from(ts, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.2, ease: 'expo.out', stagger: { each: .06, from: 'random' } }, .35)
        .from(q('.pe-mos figcaption'), { opacity: 0, y: 10, duration: 1, ease: 'expo.out' }, 1.35);
      const off = whenShown(() => { intro.play(); gsap.delayedCall(3.25, function loop() { swap(); gsap.delayedCall(2.6, loop); }); });
      q('#ppWall .pk .im').forEach((c, k) => gsap.from(c, { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, delay: (k % 5) * .07, ease: 'expo.out', scrollTrigger: { trigger: c, start: 'top 95%' } }));
      return off;
    });

    /* the viewer */
    const OV = one('#pvOv'), img = one<HTMLImageElement>('#pvImg'), GRP = JSON.parse(one('#pvGrp').dataset.grp!);
    const vis = q('#ppWall .pk').map(b => +(b as HTMLElement).dataset.i!);
    let at = 0, on = false;
    const fill = (i: number) => { const p = people[i]; at = vis.indexOf(i); img.src = abs(p.img); img.alt = p.n; one('#pvNm').textContent = p.n; one('#pvTt').textContent = p.t;
      one('#pvSt').textContent = p.sl; one('#pvGrp').textContent = GRP[p.g]; one('#pvIdx').textContent = `${pad(at + 1)} / ${pad(vis.length)}`; };
    const open = (i: number) => { fill(i); lenisRef.current?.stop(); on = true; OV.setAttribute('aria-hidden', 'false');
      if (reduce) { gsap.set(OV, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' }); return; }
      gsap.timeline().set(OV, { visibility: 'visible' }).fromTo(OV, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' })
        .fromTo(img, { scale: 1.25 }, { scale: 1, duration: 1.6, ease: 'expo.out' }, .3).fromTo(q('.pv-tx>*'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, stagger: .06, ease: 'expo.out' }, .45); };
    const close = () => { if (!on) return; on = false; OV.setAttribute('aria-hidden', 'true');
      if (reduce) gsap.set(OV, { visibility: 'hidden' });
      else gsap.timeline().to(OV, { clipPath: 'inset(0% 0% 100% 0%)', duration: .9, ease: 'expo.inOut' }).set(OV, { visibility: 'hidden' });
      lenisRef.current?.start(); };
    const step = (d: number) => { if (!vis.length) return; const i = vis[(at + d + vis.length) % vis.length]; const ts2 = [img, ...q('.pv-tx>*')];
      if (reduce) { fill(i); return; }
      gsap.timeline().to(ts2, { opacity: 0, x: -d * 30, duration: .3, ease: 'power2.in' }).add(() => fill(i)).fromTo(ts2, { opacity: 0, x: d * 30 }, { opacity: 1, x: 0, duration: .7, stagger: .04, ease: 'expo.out' }); };
    const onClick = (e: MouseEvent) => { const t = e.target as Element;
      const pk = t.closest<HTMLElement>('#ppWall .pk'); if (pk) return open(+pk.dataset.i!);
      if (t.closest('#pvX')) close(); else if (t.closest('#pvPrev')) step(-1); else if (t.closest('#pvNext')) step(1); };
    const key = (e: KeyboardEvent) => { if (!on) return; if (e.key === 'Escape') close(); if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
    el.addEventListener('click', onClick); addEventListener('keydown', key);
    offs.push(() => { el.removeEventListener('click', onClick); removeEventListener('keydown', key); if (on) lenisRef.current?.start(); });
    return () => offs.forEach(f => f());
  }, { scope: root });
  return <main ref={root} className={className} data-v="people">{children}</main>;
}
