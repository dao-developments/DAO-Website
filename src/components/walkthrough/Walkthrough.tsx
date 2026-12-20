'use client';
/**
 * The Grand Mosque walkthrough, as a full-screen layer over the page (loaded only when asked for).
 * Since 20 Dec it is the client's film (Grand_Mosque_V07_Scroll, 21 s, 24 fps, a keyframe every 6 frames, so it can be
 * wound back and forth), copied unchanged to /video. Five steps follow the film: the line drawing (massing), the built
 * mosque from the air, the prayer hall, the riwaq and sahn, the minarets.
 *   - it plays by itself, slower than the film on the drawing and the aerial (about 24 s in all)
 *   - scrolling down speeds it up (up to about 5x); scrolling up slows it, holds it and winds it back; letting go
 *     brings it back to its own pace after a moment. Pause / Play and Skip stay.
 *   - opening, Skip, the ending that settles into the brown ground and the hand-off to Disciplines are as before
 *   - scrolling back up from the very start returns to the Grand Mosque
 * Reduced motion: one still per step (the stage bar becomes five buttons), no auto-play.
 */
import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { gsap, ScrollTrigger } from '@/components/motion/gsap';
import { useLenis } from '@/components/motion/SmoothScroll';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import s from './Walkthrough.module.css';

/* the film, in its own seconds (read frame by frame from the file) */
const CUT = [0, 4.75, 8.85, 13.75, 16.6, 20.7];   /* step edges: drawing turns to stone at 4.75, into the hall at 8.85, out at 13.75, the minaret climb from 16.6 */
const END = 20.7;                                  /* the film fades to white after this; the walkthrough settles into the ground instead */
const RATE = [.7, .85, .9, .9, 1];                 /* each step's own pace, as a share of the film's speed */
/* subtitles over the walk: [from, to] */
const SUBS: [number, number][] = [[9.1, 13.4], [14.05, 16.4], [16.9, 18.7], [18.8, 20.6]];
const STILLS = [3.7, 6.6, 11.2, 15.2, 18.3];       /* reduced motion: one frame per step */
const SCREEN_SECS = 1.5;                           /* a screen of scrolling winds this many seconds of film */

const c01 = (v: number) => Math.min(1, Math.max(0, v));
const seg = (x: number, a: number, b: number) => c01((x - a) / (b - a));
const p1o = (e: number) => 1 - (1 - e) * (1 - e);
const p1io = (e: number) => (e < .5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2);
const stepAt = (v: number) => { let k = 0; while (k < 4 && v >= CUT[k + 1]) k++; return k; };

type Props = { w: Home['walkthrough']; l: Locale; onClosed: () => void };

export default function Walkthrough({ w, l, onClosed }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef(lenis);
  lenisRef.current = lenis;
  const onClosedRef = useRef(onClosed);
  onClosedRef.current = onClosed;
  const [fail, setFail] = useState(false);
  const [playing, setPlaying] = useState(true);
  const [reduce] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /* the 1440p film for screens wider than 1920 device pixels, the 1080p one for the rest (both the client's own files) */
  const [src] = useState(() => (window.innerWidth * Math.min(2, window.devicePixelRatio || 1) > 1920 ? '/video/grand-mosque-1440.mp4' : '/video/grand-mosque-1080.mp4'));
  const api = useRef<{ toggle: () => void; skip: () => void; still: (i: number) => void } | null>(null);

  useEffect(() => {
    const el = root.current!, v = vid.current!;
    v.src = src;   /* set here (not as a prop), so the cleanup below can let go of the file and a remount picks it up again */
    const q = <T extends Element = HTMLElement>(sel: string) => el.querySelector(sel) as unknown as T;
    const qa = (sel: string) => Array.from(el.querySelectorAll<HTMLElement>(sel));
    const caps = qa('[data-cap]'), stg = qa('[data-stg]'), bars = qa('[data-stg] i'), subs = qa('[data-sub]');
    const L = q('[data-l]'), stage = q('[data-stage]'), coord = q('.' + s.coord);
    const lscrim = q('[data-lscrim]'), scrim = q('[data-scrim]'), dk = q('[data-dk]'), ctl = q('[data-ctl]');
    const L0 = lenisRef.current;
    const page = document.getElementById('rasem');
    const spacer = page?.closest('.pin-spacer') as HTMLElement | null;
    const next = (spacer ?? page)?.nextElementSibling as HTMLElement | null;   /* Disciplines */
    const scrollNow = () => (L0 ? L0.scroll : window.scrollY);
    const topOf = (e: HTMLElement | null) => (e ? e.getBoundingClientRect().top + scrollNow() : 0);
    L0?.stop();

    /* ---- state ----
       'play': the film runs by itself (the browser plays it, at its step's pace plus any push from scrolling down)
       'scrub': after scrolling up (or while paused) the film is held and wound to `tgt`, shown smoothly as `sv` */
    let mode: 'play' | 'scrub' = reduce ? 'scrub' : 'play';
    let play = !reduce, tgt = 0, sv = 0, boostT = 0, boost = 0, holdUntil = 0, cur = -1, sc = -1, lastSeek = -1;
    let phase: 'in' | 'on' | 'out' = 'in';
    const setPlay = (p: boolean) => { play = p; setPlaying(p); };
    const wide = () => window.innerWidth / window.innerHeight > 1.95;

    const hud = (x: number) => {
      const k = stepAt(x);
      if (k !== cur) { cur = k; caps.forEach((c, i) => c.classList.toggle(s.on, i === Math.min(k, caps.length - 1))); stg.forEach((c, i) => c.classList.toggle(s.on, i === k)); }
      bars.forEach((b, i) => { b.style.transform = `scaleX(${seg(x, CUT[i], CUT[i + 1])})`; });
      coord.style.opacity = String(1 - seg(x, 4.2, 4.75));
      let j = -1; SUBS.forEach(([a, b], i) => { if (x >= a && x < b) j = i; });
      if (j !== sc) { sc = j; subs.forEach((d, i) => d.classList.toggle(s.on, i === j)); }
      scrim.style.opacity = String((.6 + .4 * seg(x, 8.9, 9.3)) * (1 - seg(x, 19.9, 20.3)));   /* always a little shade under the stage bar, deeper under the subtitles */
      /* the left column (and the shade behind it) lifts away as the camera goes into the hall */
      const eL = p1o(seg(x, CUT[2] - .45, CUT[2] - .05));
      L.style.opacity = String(1 - eL); L.style.transform = `translateY(${-20 * eL}px)`;
      lscrim.style.opacity = String(1 - eL);
      stage.style.opacity = String(x < 19.6 ? 1 - .65 * eL : .35 * (1 - p1o(seg(x, 19.6, 20.1))));
      dk.style.opacity = String(p1io(seg(x, 19.8, END)));
      /* very wide screens: hold the frame high while the camera climbs, so the minaret's top is not cut */
      if (wide()) v.style.objectPosition = `50% ${50 - 40 * p1io(seg(x, 16.6, 17.3))}%`;
    };

    /* ---- the page under it: the Grand Mosque panel moves up with the walkthrough, as the two sections did ---- */
    const setPage = (y: number) => { if (page) page.style.translate = y ? `0 ${-y}px` : ''; };
    const setLayer = (y: number) => { el.style.transform = `translate3d(0, ${y}px, 0)`; };

    const finish = () => {
      if (phase === 'out') return; phase = 'out'; ctl.classList.remove(s.on); v.pause();
      /* it has settled into the ground: under it, put the page one screen above Disciplines, then both move up together */
      const vh = window.innerHeight, y0 = topOf(next) - vh;
      setPage(0);
      if (!L0) { window.scrollTo({ top: y0 + vh }); close(); return; }
      L0.start(); L0.scrollTo(y0, { immediate: true, force: true }); ScrollTrigger.update();
      const off = L0.on('scroll', () => setLayer(-(L0.scroll - y0)));
      L0.scrollTo(y0 + vh, { duration: 2.2, easing: (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), lock: true, force: true, onComplete: () => { off(); close(); } });
    };
    const skip = () => {
      if (phase === 'out') return; phase = 'out'; setPlay(false); v.pause();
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
      if (phase !== 'on') return; phase = 'out'; ctl.classList.remove(s.on); v.pause();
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
        onComplete: () => { setLayer(0); phase = 'on'; ctl.classList.add(s.on); } });
    }

    /* ---- one frame ---- */
    const tick = (_t: number, dtMs: number) => {
      const now = performance.now(), dt = Math.min(.1, dtMs / 1000);
      boostT *= Math.exp(-dt / .7);
      boost += (boostT - boost) * (1 - Math.exp(-dt / .12));
      if (mode === 'play') {
        if (phase === 'on' && play) {
          v.playbackRate = Math.min(6, RATE[stepAt(v.currentTime)] * (1 + boost));
          if (v.paused && v.readyState >= 3) v.play().catch(() => {});
        } else if (!v.paused) v.pause();
        sv = tgt = v.currentTime;
      } else {
        /* held: wind smoothly to the target, one seek at a time */
        sv += (tgt - sv) * (1 - Math.exp(-dt / .1)); if (Math.abs(tgt - sv) < .004) sv = tgt;
        if (!v.seeking && Math.abs(v.currentTime - sv) > 1 / 48 && sv !== lastSeek) { lastSeek = sv; v.currentTime = sv; }
        /* let go: after a moment it plays on by itself */
        if (phase === 'on' && play && !reduce && now > holdUntil && sv === tgt) { mode = 'play'; boostT = boost = 0; }
      }
      hud(sv);
      if (phase === 'on' && !reduce && sv >= END - .02) finish();
    };
    gsap.ticker.add(tick);

    /* ---- input: down pushes it on, up holds it and winds it back ---- */
    const nudge = (dy: number) => {
      if (phase !== 'on') return;
      const vh = window.innerHeight;
      if (reduce) return;
      if (dy > 0 && mode === 'play') { boostT = Math.min(4, boostT + dy / vh * 2.5); return; }
      if (mode === 'play') { v.pause(); mode = 'scrub'; tgt = sv = v.currentTime; boostT = boost = 0; }
      if (dy < 0) { holdUntil = performance.now() + 1600; if (tgt <= 0 && sv < .03) { back(); return; } }
      else holdUntil = Math.max(holdUntil, performance.now() + 600);
      tgt = Math.min(END, Math.max(0, tgt + dy / vh * SCREEN_SECS));
    };
    const onWheel = (e: WheelEvent) => { e.preventDefault(); nudge(e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1)); };
    let ty = 0;
    const onTs = (e: TouchEvent) => { ty = e.touches[0].clientY; };
    const onTm = (e: TouchEvent) => { e.preventDefault(); const y = e.touches[0].clientY; nudge(ty - y); ty = y; };
    const onKey = (e: KeyboardEvent) => {
      const vh = window.innerHeight;
      const d = ({ ArrowDown: 80, ArrowUp: -80, PageDown: vh * .9, PageUp: -vh * .9 } as Record<string, number>)[e.key];
      if (d) { e.preventDefault(); nudge(d); }
      else if (e.key === 'Escape') skip();
      else if (e.key === ' ' && !reduce) { e.preventDefault(); toggle(); }
    };
    const toggle = () => {
      if (play) { setPlay(false); v.pause(); mode = 'scrub'; tgt = sv = v.currentTime; }
      else { setPlay(true); holdUntil = 0; }
    };
    const onErr = () => setFail(true);
    v.addEventListener('error', onErr);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('touchstart', onTs, { passive: true });
    el.addEventListener('touchmove', onTm, { passive: false });
    window.addEventListener('keydown', onKey);

    api.current = {
      toggle, skip,
      still: (i: number) => { tgt = sv = STILLS[i]; lastSeek = -1; v.currentTime = sv; },
    };
    if (reduce) { tgt = sv = STILLS[0]; v.currentTime = sv; }
    /* development only: jump to a second of the film, to check labels against frames */
    if (process.env.NODE_ENV !== 'production') (window as unknown as { __walk: unknown }).__walk = { set: (x: number) => { setPlay(false); v.pause(); mode = 'scrub'; tgt = sv = x; v.currentTime = x; }, get: () => sv, mode: () => mode, rate: () => v.playbackRate };

    return () => {
      gsap.ticker.remove(tick);
      v.removeEventListener('error', onErr);
      el.removeEventListener('wheel', onWheel); el.removeEventListener('touchstart', onTs); el.removeEventListener('touchmove', onTm);
      window.removeEventListener('keydown', onKey);
      gsap.killTweensOf(el); gsap.killTweensOf(dk);
      setPage(0); L0?.start();
      v.pause(); v.removeAttribute('src'); v.load();
      api.current = null;
    };
  }, [l, reduce, src]);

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
      <video ref={vid} className={s.film} muted playsInline preload="auto" disablePictureInPicture aria-hidden tabIndex={-1} />
      {fail && <div className={s.fallback}><Image src="/img/gm-hq.webp" alt="" fill sizes="100vw" /></div>}
      <div className={s.scrim} data-scrim />
      <div className={s.lscrim} data-lscrim />
      <div className={s.sub} aria-hidden>
        {w.subs.map((x, i) => <div key={i} data-sub><small>{t(x.small, l)}</small>{t(x.text, l)}</div>)}
      </div>
      <Html as="div" className={s.coord} html={t(w.place, l)} />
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
