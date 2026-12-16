/* The preloader: a copy of the prototype's #pre (reference/index.html, app.js preloader()).
   The logo draws itself: the white Kufic blocks are traced then filled, the orange ن follows, the dots pop in,
   then the words appear under it. It holds until the timeline, the fonts and the hero photo are all in, then
   the mark lifts away and the screen wipes up, and the hero intro starts, exactly when the prototype starts it.

   It has to paint before any bundle arrives, so it is plain markup with CSS animations (the prototype's GSAP
   timeline, computed into delays below) and a few lines of inline script for the ending. It shows once, on
   the first page load; it is skipped under reduced motion; without script it goes away by itself after 4.5 s. */
import logo from './preloader-logo.json';
import s from './Preloader.module.css';

type Path = [string, string, string];
const groups = logo.groups as [string, Path[]][];

/* GSAP eases as CSS linear() points, so the timing is the prototype's own */
const lin = (f: (t: number) => number, n = 30) =>
  'linear(' + Array.from({ length: n + 1 }, (_, i) => +f(i / n).toFixed(4) + ' ' + +(i / n * 100).toFixed(2) + '%').join(', ') + ')';
const E = {
  p2io: lin(t => (t < .5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2)),       // power2.inOut
  p1o: lin(t => 1 - (1 - t) ** 2),                                            // power1.out
  back: lin(t => { const c = 2.4; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, 40), // back.out(2.4)
  expo: lin(t => (t === 1 ? 1 : 1 - 2 ** (-10 * t)), 40),                     // expo.out
};

/* the prototype's timeline, position by position (app.js preloader) */
const nW = groups[0][1].filter(p => p[0] === 'mw').length;
const T = {
  draw: .15,                                  // white blocks traced, 1.2 s each, .09 apart
  fill: .15 + (nW - 1) * .09 + 1.2 - .45,     // then filled, .5 s each, .03 apart
};
const fillEnd = T.fill + (nW - 1) * .03 + .5;
const moDraw = fillEnd - .55, moFill = moDraw + .7 - .15, dots = moFill + .35 - .2;
const dotsEnd = dots + .08 + .5, strokeOff = dotsEnd - .3, la = strokeOff + .3 + .05;
const nA = groups[1][1].length, nE = groups[2][1].length, nR = groups[3][1].length;
const le = la + (nA - 1) * .04 + .6 - .35, lr = le + (nE - 1) * .035 + .6 - .4;
const TOTAL = lr + (nR - 1) * .035 + .6 + .45;

/* the client asked for the logo to play twice as fast (15 Dec): every time in the timeline is halved */
const K = .5;
const sec = (n: number) => (n * K).toFixed(3) + 's';
type V = Record<string, string>;
/* each path carries only its start times; the animations and eases are written once in the CSS */
function delays(cls: string, i: number, g: string, n: number): V {
  if (cls === 'mw') return { '--a': sec(T.draw + i * .09), '--b': sec(T.fill + i * .03) };
  if (cls === 'mo' || cls === 'md') return cls === 'md' ? { '--a': sec(dots + i * .08) } : {};
  /* the words: Arabic from its end, the two Latin lines from their start */
  return { '--a': sec(g === 'la' ? la + (n - 1 - i) * .04 : g === 'le' ? le + i * .035 : lr + i * .035) };
}
const ROOT: V = { '--p2io': E.p2io, '--p1o': E.p1o, '--back': E.back, '--expo': E.expo, '--mo-a': sec(moDraw), '--mo-b': sec(moFill), '--off': sec(strokeOff) };

/* the ending, run in the page: wait for the timeline, the fonts and the photos marked data-wait, then lift
   the mark (.25 s, .025 apart), wipe the screen up (.6 s from .225 s) and release the page at .375 s: the prototype at twice the speed */
const END = `(function(){var p=document.getElementById('pre'),d=document.documentElement;if(!p)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches){p.style.display='none';p.setAttribute('data-done','');return}
d.style.overflow='hidden';p.style.animation='none';var bar=p.querySelector('[data-bar]');
var tl=new Promise(function(r){setTimeout(r,${Math.round(TOTAL * K * 1000)})});
var fonts=document.fonts?document.fonts.ready:0;
var imgs=new Promise(function(r){function go(){var l=[].slice.call(document.querySelectorAll('img[data-wait]')),n=0;if(!l.length)return r();
l.forEach(function(i){function k(){n++;bar.style.transform='scaleX('+n/l.length+')';if(n===l.length)r()}if(i.complete&&i.naturalWidth)k();else{i.addEventListener('load',k,{once:true});i.addEventListener('error',k,{once:true})}})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go()});
Promise.all([tl,fonts,imgs]).then(function(){bar.style.transitionDuration='.15s';bar.style.transform='scaleX(1)';p.setAttribute('data-out','');document.dispatchEvent(new Event('dao:lift'));
setTimeout(function(){d.style.overflow='';p.setAttribute('data-done','');document.dispatchEvent(new Event('dao:pre'))},375);
setTimeout(function(){p.style.display='none'},825)})})()`;

export default function Preloader() {
  return (
    <>
      <div id="pre" className={s.pre} style={ROOT} aria-hidden suppressHydrationWarning>
        <div className={s.mk}>
          <svg viewBox={logo.viewBox}>
            {groups.map(([g, paths]) => (
              <g key={g}>
                {paths.map(([cls, fill, d], i) => (
                  <path key={i} className={s[cls]} fill={fill} d={d} pathLength={cls === 'mw' || cls === 'mo' ? 1 : undefined}
                    stroke={cls === 'mw' || cls === 'mo' ? fill : undefined} style={delays(cls, i, g, paths.length)} />
                ))}
              </g>
            ))}
          </svg>
        </div>
        <div className={s.bar}><i data-bar /></div>
      </div>
      <script dangerouslySetInnerHTML={{ __html: END }} />
    </>
  );
}
