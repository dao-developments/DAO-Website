'use client';
/* Birds over the hero photo, the prototype's heroBirds(): now and then one to four birds drift across the sky
   with real wingbeats and long glides. A small canvas; it starts after the hero intro, draws only while
   on screen and the tab is visible, and stays off under reduced motion. */
import { useEffect, useRef } from 'react';

type Bird = { dx: number; dy: number; s: number; ph: number; f: number; glide: number; drift: number };
type Flock = { x: number; y: number; dir: number; v: number; b: Bird[]; t: number; rise: number };

export default function Birds({ className, often = false }: { className?: string; often?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current; if (!cv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cx = cv.getContext('2d'); if (!cx) return;
    let W = 0, H = 0, R = 1, flocks: Flock[] = [], next = 3, last = 0, vis = true, raf = 0, on = false, oft = often;
    const size = () => { R = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * R; cv.height = H * R; };
    const rnd = (a: number, b: number) => a + Math.random() * (b - a);
    const spawn = () => {
      const dir = Math.random() < .5 ? 1 : -1, n = Math.round(rnd(1, oft ? 3.4 : 4.4)), y0 = rnd(.08, oft ? .4 : .3) * H, sc = Math.max(.7, Math.min(1.3, W / 1440)), v = rnd(26, 42) * sc;
      const b: Bird[] = [];
      for (let i = 0; i < n; i++) b.push({ dx: -dir * i * rnd(30, 70) * sc, dy: rnd(-26, 26) * sc, s: rnd(7, 11) * sc * (1 - i * .06), ph: rnd(0, 6.3), f: rnd(4.2, 5.6), glide: rnd(0, 1.5), drift: rnd(0, 6.3) });
      flocks.push({ x: dir > 0 ? -80 : W + 80, y: y0, dir, v, b, t: 0, rise: rnd(-4, 4) });
    };
    /* side view of a bird: small body and head, two tapered wings that bend at the wrist */
    const bird = (x: number, y: number, s: number, a: number, dir: number) => {
      const up = Math.sin(a), wr = -up * s * .38 - s * .06, tip = -up * s * .95 + s * .1, back = s * .16;
      cx.save(); cx.translate(x, y); cx.scale(dir, 1); cx.beginPath();
      cx.moveTo(-s * .1, 0);
      cx.quadraticCurveTo(-s * .32, wr - s * .04, -s * .52, wr);
      cx.quadraticCurveTo(-s * .8, wr + (tip - wr) * .55 - s * .05, -s * 1.02, tip);
      cx.quadraticCurveTo(-s * .72, wr + (tip - wr) * .35 + back, -s * .48, wr + back * .9);
      cx.quadraticCurveTo(-s * .28, back * .8, -s * .02, back * .55);
      cx.lineTo(s * .02, back * .55);
      cx.quadraticCurveTo(s * .28, back * .8, s * .48, wr + back * .9);
      cx.quadraticCurveTo(s * .72, wr + (tip - wr) * .35 + back, s * 1.02, tip);
      cx.quadraticCurveTo(s * .8, wr + (tip - wr) * .55 - s * .05, s * .52, wr);
      cx.quadraticCurveTo(s * .32, wr - s * .04, s * .1, 0);
      cx.closePath(); cx.fill();
      cx.beginPath(); cx.ellipse(s * .05, s * .07, s * .3, s * .075, 0, 0, Math.PI * 2); cx.fill();
      cx.beginPath(); cx.arc(s * .33, s * .03, s * .065, 0, Math.PI * 2); cx.fill();
      cx.beginPath(); cx.moveTo(-s * .22, s * .06); cx.lineTo(-s * .42, s * .02); cx.lineTo(-s * .42, s * .13); cx.closePath(); cx.fill();
      cx.restore();
    };
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      if (!vis || document.hidden) return;
      if (!W) size();
      next -= dt; if (next <= 0) { spawn(); next = oft ? rnd(15, 28) : rnd(14, 26); }
      cx.setTransform(R, 0, 0, R, 0, 0); cx.clearRect(0, 0, W, H); cx.fillStyle = 'rgba(34,29,25,.72)';
      flocks = flocks.filter(F => {
        F.t += dt; F.x += F.dir * F.v * dt;
        F.b.forEach(B => {
          B.drift += dt * .5;
          if (B.glide > 0) B.glide -= dt;
          else { B.ph += B.f * dt; if (Math.random() < .006) B.glide = rnd(1.2, 3.2); }
          const a = B.glide > 0 ? .28 + Math.sin(F.t * .8 + B.drift) * .05 : B.ph, bob = B.glide > 0 ? 0 : -Math.cos(B.ph) * B.s * .06;
          bird(F.x + B.dx, F.y + B.dy + F.rise * F.t + Math.sin(F.t * .35 + B.drift) * 6 + bob, B.s, a, F.dir);
        });
        return F.dir > 0 ? F.x - 400 < W : F.x + 400 > 0;
      });
    };
    const io = new IntersectionObserver(e => { vis = e[0].isIntersecting; });
    const start = () => { if (on) return; on = true; size(); io.observe(cv); raf = requestAnimationFrame(loop); };
    /* begin with the hero intro (or after a few seconds), so the canvas never competes with the first paint */
    const hero = cv.closest('section');
    oft = often && !hero?.dataset.still; /* ?live=0 shows the photo as it was, birds included */
    if (hero?.dataset.intro) start(); else hero?.addEventListener('hero:intro', start, { once: true });
    const late = window.setTimeout(start, 4000);
    /* size changes come from a ResizeObserver, so the frame loop never reads layout */
    const ro = new ResizeObserver(() => { W = 0; }); ro.observe(cv);
    return () => { ro.disconnect(); hero?.removeEventListener('hero:intro', start); window.clearTimeout(late); cancelAnimationFrame(raf); io.disconnect(); };
  }, [often]);

  return <canvas ref={ref} className={className} aria-hidden />;
}
