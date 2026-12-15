/* The moving part of each service sketch on the Our Services page, played while a tile is hovered (or, on touch
   screens, while it is the tile most in view). Each sketch (content/service-sketches.json) marks the part that moves
   with <g data-k="...">; points such as svgOrigin are in the drawing's own 120 x 100 units.
   Each takes the tile's <svg> and returns the running timeline, so it can be stopped; rest() puts the parts back.
   Only transform and opacity move. */
import { gsap } from '@/components/motion/gsap';

const $ = (s: SVGSVGElement, k: string) => s.querySelector(`[data-k="${k}"]`);
const $$ = (s: SVGSVGElement, ...k: string[]) => k.map(x => $(s, x)).filter(Boolean) as Element[];
const loop = () => gsap.timeline({ repeat: -1 });
const sway = (t: gsap.TweenTarget, v: gsap.TweenVars, d = 1.6) => gsap.to(t, { ...v, duration: d, ease: 'sine.inOut', yoyo: true, repeat: -1 });

export const LOOPS: Record<string, (s: SVGSVGElement) => gsap.core.Animation> = {
  /* the set square slides along the top of the drawing */
  architecture: s => sway($(s, 'sq'), { x: -14, y: 5.5 }, 1.8),
  /* a car drives round the block */
  planning: s => gsap.to($(s, 'car'), { keyframes: [{ x: 30, y: 0 }, { x: 30, y: 30 }, { x: 0, y: 30 }, { x: 0, y: 0 }], duration: 6, ease: 'none', repeat: -1 }),
  /* the compass swings on its hinge, the tree sways */
  landscape: s => gsap.timeline()
    .add(sway($(s, 'cp'), { rotation: -7, svgOrigin: '82 12' }, 1.4), 0)
    .add(sway($(s, 'tr'), { rotation: 2.5, svgOrigin: '44 54' }, 2.2), 0),
  /* the lamp glows */
  interior: s => gsap.fromTo($(s, 'gl'), { opacity: .15 }, { opacity: 1, duration: 1.1, ease: 'sine.inOut', yoyo: true, repeat: -1 }),
  /* the engineer tips the hard hat */
  engineering: s => loop().to($(s, 'hat'), { rotation: -8, svgOrigin: '36 38', duration: .5, ease: 'power2.out' }).to($(s, 'hat'), { rotation: 0, duration: .6, ease: 'power2.inOut' }, '+=.5').to({}, { duration: 1.2 }),
  /* the team: each node answers the centre in turn */
  pm: s => loop()
    .to($(s, 'n'), { scale: 1.25, transformOrigin: '50% 50%', duration: .3, ease: 'power2.out', yoyo: true, repeat: 1 })
    .to($$(s, 'n0', 'n1', 'n2', 'n3', 'n4'), { scale: 1.15, transformOrigin: '50% 50%', duration: .3, ease: 'power2.out', yoyo: true, repeat: 1, stagger: .18 }, .2)
    .to({}, { duration: .8 }),
  /* the crane's hook and load run along the jib */
  construction: s => sway($(s, 'hk'), { x: -20 }, 2.4),
  /* the model opens into its layers, then closes */
  bim: s => loop()
    .to($(s, 'l0'), { y: -10, duration: 1, ease: 'expo.inOut' }, .3).to($(s, 'l1'), { y: -6, duration: 1, ease: 'expo.inOut' }, .3).to($(s, 'l2'), { y: -2.5, duration: 1, ease: 'expo.inOut' }, .3)
    .to($(s, 'cl'), { opacity: .15, duration: .6 }, .3)
    .to($$(s, 'l0', 'l1', 'l2'), { y: 0, duration: 1, ease: 'expo.inOut' }, 2.4).to($(s, 'cl'), { opacity: 1, duration: .6 }, 2.8).to({}, { duration: .6 }),
  /* the pen writes a line, the keys are pressed */
  qs: s => {
    const keys = Array.from($(s, 'ky')?.children ?? []);
    return gsap.timeline()
      .add(gsap.to($(s, 'pen'), { keyframes: [{ x: 4, y: -1.2 }, { x: 8, y: .6 }, { x: 12, y: -.8 }, { x: 0, y: 0 }], duration: 2.4, ease: 'sine.inOut', repeat: -1, repeatDelay: .3 }), 0)
      .add(gsap.to(keys, { opacity: .2, duration: .15, yoyo: true, repeat: 1, stagger: { each: .3, from: 'random', repeat: -1, repeatDelay: 2 } }), 0);
  },
  /* the arrows turn round the part */
  technical: s => gsap.timeline()
    .add(gsap.to($(s, 'ar'), { rotation: 360, svgOrigin: '60 50', duration: 6, ease: 'none', repeat: -1 }), 0)
    .add(gsap.to($(s, 'gr'), { rotation: -360, svgOrigin: '60 50', duration: 16, ease: 'none', repeat: -1 }), 0),
  /* the approval mark is stamped */
  review: s => gsap.fromTo($(s, 'ck'), { scale: 1.8, opacity: 0, transformOrigin: '50% 50%' }, { scale: 1, opacity: 1, duration: .45, ease: 'back.out(2.4)', repeat: -1, repeatDelay: 2.2 }),
  /* the stone sparkles */
  value: s => gsap.fromTo($(s, 'sp'), { scale: .3, rotation: 0, opacity: .3, transformOrigin: '50% 50%' }, { scale: 1.15, rotation: 45, opacity: 1, duration: .9, ease: 'sine.inOut', yoyo: true, repeat: -1, repeatDelay: .3 }),
  /* the leaves move in the air */
  sustainability: s => gsap.timeline()
    .add(sway($(s, 'lf0'), { rotation: -5, svgOrigin: '58 84' }, 1.8), 0)
    .add(sway($(s, 'lf1'), { rotation: 4, svgOrigin: '62 84' }, 2.1), .4),
  /* the scan goes out in waves */
  laser: s => loop().fromTo($$(s, 'w0', 'w1', 'w2'), { opacity: .12 }, { opacity: 1, duration: .45, ease: 'power1.out', stagger: .3 }).to($$(s, 'w0', 'w1', 'w2'), { opacity: .12, duration: .5, stagger: .3 }, '+=.2'),
  /* the rotors spin */
  drone: s => gsap.to($$(s, 'r0', 'r1', 'r2', 'r3'), { scaleX: .25, transformOrigin: '50% 50%', duration: .09, ease: 'none', yoyo: true, repeat: -1, stagger: .03 }),
  /* the gear under the city turns */
  infrastructure: s => sway($(s, 'gr'), { rotation: 14, svgOrigin: '60 61' }, 1.6),
};

/* puts every moving part back where it is drawn */
export const rest = (s: SVGSVGElement) => {
  const parts = Array.from(s.querySelectorAll('[data-k], [data-k="ky"] > *'));
  gsap.killTweensOf(parts);
  gsap.to(parts, { x: 0, y: 0, rotation: 0, scale: 1, scaleX: 1, opacity: 1, duration: .5, ease: 'power2.out' });
};
