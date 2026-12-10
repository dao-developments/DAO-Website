'use client';
/**
 * The Grand Mosque walkthrough, as a full-screen layer over the page (loaded only when asked for).
 * Inside, it is the prototype's walkthrough unchanged (app.js "3. Qasr Al Hokm" + aga.js): the same five steps,
 * captions, stage bar, legend, subtitles, pacing (agMap), auto-play of 39 s, and scrolling scrubs it, where
 * 14 screens of scrolling cover the whole tour as the prototype's 1400% pin did.
 * What changed: it is no longer in the page's scroll path, so the page can never drift into it unasked.
 *   - opening: the page glides on from the Grand Mosque and the walkthrough rises in, as the prototype's 2.4 s glide
 *   - at the end: it has settled into the brown ground; it scrolls away and Disciplines rises (2.2 s)
 *   - "Skip": dissolve into the ground and come back up on Disciplines (as the prototype)
 *   - scrolling back up from the very start returns to the Grand Mosque
 * Reduced motion: a gallery of the five steps (the stage bar becomes five buttons), no auto-play.
 */
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useLenis } from '@/components/motion/SmoothScroll';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import { createWalk } from './engine';
import s from './Walkthrough.module.css';

const SECS = 39;      /* the prototype's auto-play: the whole tour in 39 s */
const SCREENS = 14;   /* the prototype's pin: 1400% of the screen height */

/* pacing (prototype PH): each phase gets its own share of the scroll. agMap: scroll progress -> story progress; agInv back. */
const PH: [number, number][] = [[0, 0], [.07, 1.1], [.17, 1.1], [.3, 1.3], [.37, 1.3], [.4, 1.7], [.416, .35], [.55, 1.6], [.642, 1.9], [.685, 1.0], [.78, 1.9], [.86, .9], [1, .5]];
const KN = (() => { const tot = PH.reduce((a, p) => a + p[1], 0); let acc = 0; const k = PH.map(([p, w]) => (acc += w, [acc / tot, p])); k[0] = [0, 0]; return k; })();
const c01 = (v: number) => Math.min(1, Math.max(0, v));
const pw = (x: number, i: number, o: number) => {
  for (let k = 1; k < KN.length; k++) if (x <= KN[k][i] || k === KN.length - 1) { const a = KN[k - 1], b = KN[k]; return a[o] + (b[o] - a[o]) * c01((x - a[i]) / (b[i] - a[i] || 1)); }
  return x;
};
const agMap = (x: number) => pw(x, 0, 1), TA = (p: number) => pw(p, 1, 0);
const EDGES = [0, .07, .17, .3, .41, .78];
/* reduced motion: one still per step */
const STILLS = [.069, .165, .26, .39, .6];
const p1o = (e: number) => 1 - (1 - e) * (1 - e);
const p1io = (e: number) => (e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2);
const seg = (x: number, a: number, b: number) => c01((x - a) / (b - a));

type Props = { w: Home['walkthrough']; l: Locale; onClosed: () => void };

export default function Walkthrough({ w, l, onClosed }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const [fail, setFail] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const api = useRef<{ toggle: () => void; skip: () => void; still: (i: number) => void } | null>(null);

  useEffect(() => {
    const el = root.current!;
    const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector(sel) as unknown as T;
    const qa = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    const caps = qa('[data-cap]'), stg = qa('[data-stg]'), bars = qa('[data-stg] i'), subs = qa('[data-sub]');
    const L = q('[data-l]'), stage = q('[data-stage]'), legend = q('[data-legend]'), coord = q('.' + s.coord);
    const lscrim = q('[data-lscrim]'), scrim = q('[data-scrim]'), dk = q('[data-dk]'), black = q('[data-black]'), ctl = q('[data-ctl]');
    const L0 = lenisRef.current;
    const page = document.getElementById('rasem');
    const spacer = page?.closest('.pin-spacer') as HTMLElement | null;
    const next = (spacer ?? page)?.nextElementSibling as HTMLElement | null;   /* Disciplines */
    const scrollNow = () => (L0 ? L0.scroll : window.scrollY);
    const topOf = (e: HTMLElement | null) => (e ? e.getBoundingClientRect().top + scrollNow() : 0);
    L0?.stop();

    const eng = createWalk(q('[data-sk]'), { model: '/model/mosque.json', rtl: l === 'ar', onBlack: o => { black.style.opacity = String(o); }, onFail: () => setFail(true), onReady: () => {} });

    /* ---- state: sT is where the input wants to be, sv the shown (smoothed) progress, as Lenis smoothed the prototype's scroll ---- */
    let sT = 0, sv = 0, play = !reduce, lastIn = 0, backAt = 0, cur = -1, sc = -1, jump = false;
    let phase: 'in' | 'on' | 'out' = 'in';
    const setPlay = (v: boolean) => { play = v; setPlaying(v); };

    const hud = (x: number) => {
      const p = agMap(x), k = p < .07 ? 0 : p < .17 ? 1 : p < .3 ? 2 : p < .41 ? 3 : 4;
      if (k !== cur) { cur = k; caps.forEach((c, i) => c.classList.toggle(s.on, i === k)); stg.forEach((c, i) => c.classList.toggle(s.on, i === k)); }
      bars.forEach((b, i) => { b.style.transform = `scaleX(${c01((p - EDGES[i]) / (EDGES[i + 1] - EDGES[i]))})`; });
      legend.style.opacity = String(c01((p - .2) / .03) * (1 - c01((p - .32) / .04)));
      coord.style.opacity = String(1 - c01((p - .18) / .04));
      const u = (p - .416) / .364, j = p < .425 || p > .775 ? -1 : u < .37 ? 0 : u < .63 ? 1 : u < .75 ? 2 : 3;
      if (j !== sc) { sc = j; subs.forEach((d, i) => d.classList.toggle(s.on, i === j)); }
      lscrim.style.opacity = String(c01((p - .335) / .03) * (1 - c01((p - .396) / .006)));
      scrim.style.opacity = String(c01((p - .42) / .01) * (1 - c01((p - .77) / .01)));
      /* the prototype's agTl: the left column lifts away at the cut into the hall, the stage bar dims then goes, the end settles into the ground */
      const eL = p1o(seg(x, TA(.398), TA(.403)));
      L.style.opacity = String(1 - eL); L.style.transform = `translateY(${-20 * eL}px)`;
      stage.style.opacity = String(x < TA(.77) ? 1 - .65 * eL : .35 * (1 - p1o(seg(x, TA(.77), TA(.79)))));
      dk.style.opacity = String(p1io(seg(x, TA(.9), 1)));
    };

    /* ---- the page under it: the Grand Mosque panel moves up with the walkthrough, as the two sections did ---- */
    const setPage = (y: number) => { if (page) page.style.translate = y ? `0 ${-y}px` : ''; };
    const setLayer = (y: number) => { el.style.transform = `translate3d(0, ${y}px, 0)`; };

    const finish = () => {
      if (phase === 'out') return; phase = 'out'; ctl.classList.remove(s.on);
      /* it has settled into the ground: under it, put the page one screen above Disciplines, then both move up together */
      const vh = window.innerHeight, y0 = topOf(next) - vh;
      setPage(0);
      if (!L0) { window.scrollTo({ top: y0 + vh }); close(); return; }
      L0.start(); L0.scrollTo(y0, { immediate: true, force: true }); ScrollTrigger.update();
      const off = L0.on('scroll', () => setLayer(-(L0.scroll - y0)));
      L0.scrollTo(y0 + vh, { duration: 2.2, easing: (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), lock: true, force: true, onComplete: () => { off(); close(); } });
    };
    const skip = () => {
      if (phase === 'out') return; phase = 'out'; setPlay(false);
      gsap.to(dk, { opacity: 1, duration: reduce ? 0 : .6, ease: 'power2.in', onComplete: () => {
        setPage(0);
        const y = topOf(next);
        if (L0) { L0.start(); L0.scrollTo(y, { immediate: true, force: true }); } else window.scrollTo({ top: y });
        ScrollTrigger.update();
        gsap.to(el, { opacity: 0, duration: reduce ? 0 : .9, delay: reduce ? 0 : .1, ease: 'power2.out', onComplete: close });
      } });
    };
    /* scrolling up past the start: back to the Grand Mosque */
    const back = () => {
      if (phase !== 'on') return; phase = 'out'; ctl.classList.remove(s.on);
      const vh = window.innerHeight, o = { y: 0 };
      gsap.to(o, { y: vh, duration: 1.2, ease: 'power2.inOut', onUpdate: () => { setLayer(o.y); setPage(vh - o.y); }, onComplete: () => { setPage(0); L0?.start(); close(); } });
    };
    let closed = false;
    const close = () => { if (closed) return; closed = true; onClosedRef.current(); };

    /* ---- opening: the page glides on through the rest of the Grand Mosque's pin, then both move up a screen (2.4 s, as the prototype) ---- */
    hud(0);
    if (reduce) { phase = 'on'; ctl.classList.add(s.on); setPage(0); }
    else {
      const vh = window.innerHeight;
      const st = ScrollTrigger.getAll().find(x => x.pin === page);
      const y0 = scrollNow(), rest = st ? Math.max(0, st.end - y0) : 0, o = { d: 0 };
      setLayer(vh);
      gsap.to(o, { d: rest + vh, duration: 2.4, ease: 'power2.inOut',
        onUpdate: () => {
          if (o.d < rest) { L0?.scrollTo(y0 + o.d, { immediate: true, force: true }); setLayer(vh); setPage(0); }
          else { if (rest) L0?.scrollTo(y0 + rest, { immediate: true, force: true }); const m = o.d - rest; setLayer(vh - m); setPage(m); }
        },
        onComplete: () => { setLayer(0); phase = 'on'; ctl.classList.add(s.on); lastIn = 0; } });
    }

    /* ---- one frame ---- */
    const tick = (_t: number, dtMs: number) => {
      const now = performance.now(), dt = Math.min(.1, dtMs / 1000);
      if (phase === 'on' && play && now - lastIn > 1500 && now - backAt > 4000) { sT = Math.min(1, sT + dt / SECS); sv = Math.min(1, sv + dt / SECS); }
      sv += (sT - sv) * (1 - Math.pow(.9, dt * 60)); if (Math.abs(sT - sv) < 1e-5) sv = sT;
      hud(sv);
      eng?.frame(agMap(sv), now, jump); jump = false;
      if (phase === 'on' && !reduce && sT >= 1 && sv > .9995) finish();
    };
    gsap.ticker.add(tick);

    /* ---- input: scrolling scrubs the tour; auto-play waits 1.5 s after the last input (4 s after scrolling back) ---- */
    const nudge = (dy: number) => {
      if (phase !== 'on' || reduce) return;
      const now = performance.now(); lastIn = now; if (dy < 0) backAt = now;
      if (dy < 0 && sT <= 0 && sv < .002) { back(); return; }
      sT = c01(sT + dy / (SCREENS * window.innerHeight));
    };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); nudge(e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)); };
    let ty = 0;
    const onTs = (e: TouchEvent) => { ty = e.touches[0].clientY; };
    const onTm = (e: TouchEvent) => { e.preventDefault(); const y = e.touches[0].clientY; nudge(ty - y); ty = y; };
    const onKey = (e: KeyboardEvent) => {
      const vh = window.innerHeight;
      const d = ({ ArrowDown: 40, ArrowUp: -40, PageDown: vh * .9, PageUp: -vh * .9 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); nudge(d); }
      else if (e.key === 'Escape') skip();
      else if (e.key === ' ' && !reduce) { e.preventDefault(); toggle(); }
    };
    const toggle = () => { if (play) setPlay(false); else { lastIn = 0; backAt = 0; setPlay(true); } };
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTs, { passive: true });
    el.addEventListener('touchmove', onTm, { passive: false });
    window.addEventListener('keydown', onKey);
    const onResize = () => eng?.size();
    window.addEventListener('resize', onResize);

    api.current = {
      toggle, skip,
      still: (i: number) => { sT = sv = TA(STILLS[i]); jump = true; },
    };
    if (reduce) { sT = sv = TA(STILLS[0]); jump = true; }
    /* development only: jump to a point of the tour, to compare frames with the prototype */
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __walk: unknown }).__walk = { set: (x: number) => { setPlay(false); sT = sv = x; jump = true; }, get: () => sv };

    return () => {
      gsap.ticker.remove(tick);
      el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', onTs); el.removeEventListener('touchmove', onTm);
      window.removeEventListener('keydown', onKey); window.removeEventListener('resize', onResize);
      gsap.killTweensOf(el); gsap.killTweensOf(dk);
      setPage(0); L0?.start();
      eng?.dispose();
      api.current = null;
    };
  }, [l, reduce]);

  return (
    <div ref={root} className={s.ag} role="dialog" aria-modal="true" aria-label={t(w.title, l).replace(/<[^>]+>/g, '')}>
      <div className={s.dk} data-dk aria-hidden />
      <div className={`${s.ctl}`} data-ctl>
        {!reduce && (
          <button type="button" className={`${s.pp} ${playing ? '' : s.off}`} onClick={() => api.current?.toggle()} aria-label={t(playing ? w.pauseLabel : w.playLabel, l)}>
            <i aria-hidden /><span>{t(playing ? w.pause : w.play, l)}</span>
          </button>
        )}
        <button type="button" className={s.skip} onClick={() => api.current?.skip()}><span>{t(w.skip, l)}</span><i aria-hidden /></button>
      </div>
      {fail && <div className={s.fallback}><Image src="/img/gm-hq.webp" alt="" fill sizes="100vw" /></div>}
      <div className={s.sk} data-sk />
      <div className={s.black} data-black />
      <div className={s.scrim} data-scrim />
      <div className={s.lscrim} data-lscrim />
      <div className={s.sub} aria-hidden>
        {w.subs.map((x, i) => <div key={i} data-sub><small>{t(x.small, l)}</small>{t(x.text, l)}</div>)}
      </div>
      <Html as="div" className={s.coord} html={t(w.place, l)} />
      <div className={s.legend} data-legend aria-hidden>
        {w.legend.map(x => <span key={x.c} style={{ '--c': x.c } as React.CSSProperties}>{t(x, l)}</span>)}
      </div>
      <div className={s.l} data-l>
        <div className={s.lbl}>{t(w.label, l)}</div>
        <Html as="h2" className={s.h} html={t(w.title, l)} />
        <div className={s.cap} aria-live="polite">
          {w.steps.map((x, i) => (
            <div key={i} data-cap className={i === 0 ? s.on : undefined}>
              <Html as="b" html={t(x.title, l)} />
              <p>{t(x.body, l)}</p>
            </div>
          ))}
        </div>
      </div>
      <div className={s.stage} data-stage>
        {w.stages.map((x, i) => {
          const inner = <><i aria-hidden /><b>{String(i + 1).padStart(2, '0')}</b>{t(x, l)}</>;
          return reduce
            ? <button type="button" key={i} data-stg className={i === 0 ? s.on : undefined} onClick={() => api.current?.still(i)}>{inner}</button>
            : <div key={i} data-stg className={i === 0 ? s.on : undefined}>{inner}</div>;
        })}
      </div>
    </div>
  );
}
