'use client';
/* Offices motion and map, the prototype's buildMap() and "8. studios map" (reference/app.js) in one motion scope:
   - the map paths (content/map.json, about 120 KB) load as their own file when the section is a screen and a half away
   - the map draws itself while the section rises (from 0.9 to 0.15 screens before the pin), so it is whole when it arrives
   - a city (in the list or on the map) focuses the map on its country; again to let go
   - a short pin (0.55 screens): the words fade, the camera dives into Riyadh, an orange ring spreads, and a circle opens
     from Riyadh onto the footer, which is a layer of this section; once it is fully open its words rise in with the scroll
   Fixes against the prototype: the camera has one writer at a time (a city focus is dropped at once when the dive starts);
   on a phone, where the section is taller than the screen, the pin holds its bottom edge so nothing is cut off; the ring
   animation of a focused city is stopped when the focus changes; the footer cannot be reached while it is shut.
   Reduced motion: no pin and no dive; the map is drawn at once and the footer follows the section. */
import { useRef, type ReactNode } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useSectionMotion } from '@/components/motion/useSectionMotion';
import { FULL, SIMPLE } from '@/components/motion/media';
import s from './Offices.module.css';

type Pt = [number, number];
type MapData = { W: number; H: number; c: { n: string; d: string; h?: number; c: Pt }[]; s: Record<string, Pt>; p: Record<string, Pt> };
type Words = { countries: Record<string, string>; countryOf: Record<string, string>; places: Record<string, string>; stations: Record<string, string> };

const clamp01 = (v: number) => v < 0 ? 0 : v > 1 ? 1 : v;
const seg = (p: number, a: number, b: number) => clamp01((p - a) / (b - a));
const eio = (t: number) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const arc = (a: Pt, b: Pt) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = .22; return `M${a[0]} ${a[1]} Q${mx - dy * k} ${my + dx * k} ${b[0]} ${b[1]}`; };
const OCN: Record<string, string> = { Riyadh: 'Saudi Arabia', Amman: 'Jordan', Baghdad: 'Iraq', Beirut: 'Lebanon' };
const NS = 'http://www.w3.org/2000/svg';

export default function OfficesMotion({ className, id, label, words, footer, children }: { className: string; id: string; label: string; words: Words; footer: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLElement>(null);

  useSectionMotion((_, contextSafe) => {
    const el = root.current!;
    const q = gsap.utils.selector(el);
    /* phones and reduced motion: no dive; the map is drawn, the footer simply follows (client, 17 Dec) */
    const reduce = window.matchMedia(SIMPLE).matches;
    const stage = q('[data-stage]')[0] as HTMLElement, svg = el.querySelector('[data-svg]') as SVGSVGElement, mapEl = q('[data-map]')[0] as HTMLElement;
    const gate = q('[data-gate]')[0] as HTMLElement, ring = q('[data-ring]')[0] as HTMLElement;
    const lis = q('[data-cities] li') as HTMLLIElement[], ul = q('[data-cities]')[0] as HTMLElement;
    let dead = false, D: MapData | null = null, tl: gsap.core.Timeline | null = null, drawP = 0, pinP = 0;

    /* ---- the map, built once its data has arrived (as the prototype's buildMap) ---- */
    const mk = <K extends keyof SVGElementTagNameMap>(tag: K, at: Record<string, string | number>, p: Element = svg) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, String(at[k])); p.append(e); return e; };
    let WG: SVGGElement, CITY: SVGGElement, fk = '';
    const cam = { x: 0, y: 0, s: 1 };
    let CP: (() => void)[] = [], foc: string | null = null, camTw: gsap.core.Tween | null = null, cityTl: gsap.core.Timeline | null = null;
    const apply = () => { WG.setAttribute('transform', `translate(${cam.x.toFixed(2)} ${cam.y.toFixed(2)}) scale(${cam.s.toFixed(4)})`); CP.forEach(f => f()); };
    const drawCity = (n: string | null) => {
      CP = []; cityTl?.kill(); cityTl = null; CITY.innerHTML = '';
      if (!n || !D) { gsap.set(CITY, { opacity: 0 }); return; }
      const qn = D.s[n], sc = () => [cam.x + qn[0] * cam.s, cam.y + qn[1] * cam.s], cn = OCN[n];
      const rg = mk('circle', { r: 16, class: s.cr }, CITY), dot = mk('circle', { r: 6, class: s.cd }, CITY);
      const word = mk('text', { class: s.cw, 'text-anchor': 'middle' }, CITY); word.textContent = words.stations[n] || n;
      const sub = mk('text', { class: s.cs, 'text-anchor': 'middle' }, CITY); sub.textContent = words.countryOf[cn] || cn;
      CP.push(() => { const p = sc(); [rg, dot].forEach(k => { k.setAttribute('cx', String(p[0])); k.setAttribute('cy', String(p[1])); }); word.setAttribute('x', String(p[0])); word.setAttribute('y', String(p[1] - 30)); sub.setAttribute('x', String(p[0])); sub.setAttribute('y', String(p[1] + 40)); });
      CP.forEach(f => f());
      cityTl = gsap.timeline({ delay: .9 }).fromTo(CITY, { opacity: 0 }, { opacity: 1, duration: .7 }).fromTo([word, sub], { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8, stagger: .1, ease: 'expo.out' }, 0)
        .fromTo(rg, { attr: { r: 6 }, opacity: 1 }, { attr: { r: 30 }, opacity: 0, duration: 1.8, repeat: -1, ease: 'power2.out' }, 0);
    };
    /* instant: the dive takes the camera over at once, so nothing else is still moving it */
    const focus = (n: string | null, instant = false) => {
      if (!D) return;
      foc = n;
      svg.classList.toggle(s.foc, !!n); ul.classList.toggle(s.hasOn, !!n);
      svg.querySelectorAll<SVGGElement>('[data-st]').forEach(g => g.classList.toggle(s.on, g.dataset.c === n));
      lis.forEach(li => li.classList.toggle(s.on, li.dataset.c === n));
      const cp = n ? svg.querySelector(`[data-cn="${OCN[n]}"]`) as SVGPathElement | null : null;
      svg.querySelectorAll('[data-cn]').forEach(p => { p.classList.toggle(s.lit, p === cp); if (n) p.setAttribute('filter', `url(#${fk}${p === cp ? 'g' : 'b'})`); else p.removeAttribute('filter'); });
      let to = { s: 1, x: 0, y: 0 };
      const bb = cp && cp.getBBox();
      if (bb && bb.width) { const sc = Math.min(2.6, 520 / bb.width, 460 / bb.height); to = { s: sc, x: 600 - (bb.x + bb.width / 2) * sc, y: 380 - (bb.y + bb.height / 2) * sc }; }
      drawCity(n);
      camTw?.kill();
      if (instant) { Object.assign(cam, to); apply(); camTw = null; }
      else camTw = gsap.to(cam, { ...to, duration: 1.5, ease: 'expo.inOut', onUpdate: apply });
    };
    const pick = contextSafe!((n: string) => { if (!reduce && pinP > .12) return; focus(foc === n ? null : n); });
    const onLi = contextSafe!((e: Event) => {
      const li = e.currentTarget as HTMLLIElement;
      if ((e.target as Element).closest('a')) return;
      if (e instanceof KeyboardEvent) { if (e.key !== 'Enter' && e.key !== ' ') return; e.preventDefault(); }
      pick(li.dataset.c!);
    });
    lis.forEach(li => { li.addEventListener('click', onLi); li.addEventListener('keydown', onLi); });

    const build = (M: MapData) => {
      D = M;
      svg.innerHTML = '';
      WG = mk('g', {}); const gC = mk('g', {}, WG), gL = mk('g', {}, WG), gA = mk('g', {}, WG), gP = mk('g', {}, WG), gS = mk('g', {}, WG);
      M.c.forEach(c => { mk('path', { d: c.d, class: s.ct + (c.h ? ' ' + s.ctH : ''), 'data-cn': c.n }, gC); if (words.countries[c.n]) mk('text', { x: c.c[0], y: c.c[1], class: s.cnm }, gL).textContent = words.countries[c.n]; });
      const R0 = M.s.Riyadh, A0 = M.s.Amman;
      Object.entries(M.p).forEach(([n, p]) => {
        const from = ['Petra', 'Aqaba'].includes(n) ? A0 : R0;
        mk('path', { d: arc(from, p), class: s.arc, pathLength: 1, style: 'opacity:.55' }, gA);
        mk('circle', { cx: p[0], cy: p[1], r: 9, class: s.pdr }, gP); mk('circle', { cx: p[0], cy: p[1], r: 3.2, class: s.pd }, gP);
        mk('text', { x: p[0] + 8, y: p[1] + 3, class: s.pn }, gP).textContent = words.places[n] || n;
      });
      ['Amman', 'Baghdad'].forEach(n => mk('path', { d: arc(R0, M.s[n]), class: s.arc, pathLength: 1, style: 'stroke:#e98700;stroke-width:1.6' }, gA));
      Object.keys(words.stations).forEach(n => {
        const p = M.s[n], g = mk('g', { class: s.stn, 'data-st': '', 'data-c': n }, gS);
        mk('circle', { cx: p[0], cy: p[1], r: 7, class: s.r }, g); mk('circle', { cx: p[0], cy: p[1], r: 6, class: s.c }, g);
        const left = n === 'Beirut' || n === 'Amman';
        mk('text', { x: p[0] + (left ? -14 : 14), y: p[1] - 4, 'text-anchor': left ? 'end' : 'start' }, g).textContent = words.stations[n];
        g.addEventListener('click', () => pick(n));
      });
      /* blur for the other countries, glow for the chosen one */
      fk = 'mp' + Math.random().toString(36).slice(2, 7);
      const defs = document.createElementNS(NS, 'defs');
      defs.innerHTML = `<filter id="${fk}b" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="3"/></filter><filter id="${fk}g" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="7" result="b"/><feFlood flood-color="#e98700" flood-opacity=".55"/><feComposite in2="b" operator="in" result="g"/><feMerge><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;
      svg.prepend(defs);
      CITY = mk('g', { class: s.city }); gsap.set(CITY, { opacity: 0 });
      tl = gsap.timeline({ paused: true });
      tl.fromTo(svg.querySelectorAll('[data-cn]'), { opacity: 0 }, { opacity: 1, duration: 1.4, stagger: .02, ease: 'power2.out' })
        .fromTo(svg.querySelectorAll('.' + s.cnm), { opacity: 0 }, { opacity: 1, duration: 1 }, .4)
        .fromTo(svg.querySelectorAll('[data-st]'), { opacity: 0 }, { opacity: 1, duration: .9, stagger: .12, ease: 'power2.out' }, .5)
        .to(svg.querySelectorAll('.' + s.arc), { strokeDashoffset: 0, duration: 1.6, stagger: .05, ease: 'power2.inOut' }, .8)
        .fromTo(svg.querySelectorAll(`.${s.pd},.${s.pdr},.${s.pn}`), { opacity: 0 }, { opacity: 1, duration: .6, stagger: .02 }, 1.2)
        .fromTo(lis, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: .8, stagger: .08, ease: 'expo.out' }, .3);
      tl.progress(reduce ? 1 : drawP);
      measure();
      if (!reduce) upd(pinP);
    };
    const io = new IntersectionObserver(es => {
      if (!es.some(e => e.isIntersecting)) return;
      io.disconnect();
      import('../../../content/map.json').then(m => { if (!dead) build(m.default as unknown as MapData); });
    }, { rootMargin: '150% 0px' });
    io.observe(el);

    /* ---- the dive ---- */
    /* Riyadh's point on the screen, in the stage's and the footer layer's own coordinates. During the dive the camera
       scales about Riyadh, so the point does not move: it is measured from the layout once per refresh. */
    let dot = [innerWidth / 2, innerHeight / 2], gy = 0;
    const measure = () => {
      const w = mapEl.clientWidth, h = mapEl.clientHeight, k = Math.min(w / 1000, h / 760), R = D ? D.s.Riyadh : [600, 380];
      dot = [mapEl.offsetLeft + (w - 1000 * k) / 2 + R[0] * k, mapEl.offsetTop + (h - 760 * k) / 2 + R[1] * k];
      gy = stage.offsetHeight - gate.offsetHeight;
    };
    let zoomed = false, open = false;
    /* client, 15 Dec: the circle is fully open at 70% of the pin (it was 100%), so the photo shows whole while the words come in */
    const OPEN = .7;
    const ftw = [...gate.querySelectorAll<HTMLElement>('[data-ftin] > *')];
    const setOpen = (o: boolean) => { if (o === open) return; open = o; gate.toggleAttribute('data-open', o); gate.inert = !o; };
    const upd = (p: number) => {
      pinP = p;
      if (D) {
        const z = seg(p, .12, OPEN);
        if (z > 0 && foc) focus(null, true);
        if (z > 0 || zoomed) { zoomed = z > 0; const R = D.s.Riyadh, sc = 1 + 5 * eio(z); camTw?.kill(); Object.assign(cam, { s: sc, x: R[0] * (1 - sc), y: R[1] * (1 - sc) }); apply(); }
      }
      const [x, y] = dot, Rr = Math.hypot(innerWidth, innerHeight), g = eio(seg(p, .3, OPEN));
      gate.style.clipPath = `circle(${(g * Rr).toFixed(1)}px at ${x.toFixed(1)}px ${(y - gy).toFixed(1)}px)`;
      gsap.set(ring, { left: x, top: y, opacity: seg(p, .14, .2) * (1 - seg(p, .3, .4)), scale: 1 + 40 * eio(seg(p, .18, .6)) });
      gsap.set(q('[data-fade], [data-key]'), { opacity: 1 - seg(p, .12, .3) });
      setOpen(p >= OPEN);
      /* the footer's words rise in one after another while the last part of the pin is scrolled */
      ftw.forEach((w, i) => { const e = eio(seg(p, OPEN + i * .07, OPEN + i * .07 + .16)); w.style.opacity = String(e); w.style.transform = `translateY(${((1 - e) * 40).toFixed(1)}px)`; });
    };

    const mm = gsap.matchMedia();
    mm.add(FULL, () => {
      gate.inert = true;
      /* on a phone the section is taller than the screen: the pin holds its bottom edge, so the whole of it is seen */
      const pin = ScrollTrigger.create({ trigger: el, start: () => el.offsetHeight > innerHeight + 1 ? 'bottom bottom' : 'top top', end: '+=55%', pin: true, scrub: true,
        onUpdate: st => upd(st.progress), onRefresh: st => { measure(); upd(st.progress); } });
      ScrollTrigger.create({ trigger: el, start: () => pin.start - innerHeight * .9, end: () => pin.start - innerHeight * .15, scrub: true,
        onUpdate: st => { drawP = st.progress; tl?.progress(drawP); }, onRefresh: st => { drawP = st.progress; tl?.progress(drawP); } });
      const sp = el.parentElement?.classList.contains('pin-spacer') ? el.parentElement : el;
      /* in: the map and the words rise out of the warm ground (the section's top from 98% of the screen to 40%) */
      gsap.fromTo([mapEl, q('[data-in]')[0]], { opacity: 0, y: 36 }, { opacity: 1, y: 0, ease: 'power2.out', scrollTrigger: { trigger: sp, start: 'top 98%', end: 'top 40%', scrub: true } });
      /* the counters run up once, as the prototype's [data-n] */
      q('[data-n]').forEach(n => {
        const e = n as HTMLElement, to = +e.dataset.n!, o = { v: 0 }; e.textContent = '0';
        ScrollTrigger.create({ trigger: e, start: 'top 92%', once: true, onEnter: () => { gsap.to(o, { v: to, duration: 2.2, ease: 'power3.out', onUpdate: () => { e.textContent = Math.round(o.v).toLocaleString('en'); } }); } });
      });
      return () => { gate.inert = false; gate.removeAttribute('data-open'); open = false; gate.style.clipPath = ''; ftw.forEach(w => { w.style.opacity = ''; w.style.transform = ''; }); };
    });
    mm.add(SIMPLE, () => { gate.inert = false; gate.setAttribute('data-open', ''); });

    const onResize = () => measure();
    addEventListener('resize', onResize);
    return () => {
      dead = true; io.disconnect(); camTw?.kill(); cityTl?.kill(); removeEventListener('resize', onResize);
      lis.forEach(li => { li.removeEventListener('click', onLi); li.removeEventListener('keydown', onLi); });
    };
  }, { scope: root });

  return (
    <section ref={root} className={className} id={id} aria-label={label} data-navw>
      <div className={s.stage} data-stage>{children}</div>
      <div className={s.gate} data-gate>{footer}</div>
    </section>
  );
}
