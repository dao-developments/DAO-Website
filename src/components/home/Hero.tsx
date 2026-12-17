/* 1. Hero + statement: a copy of the prototype's #hero (reference/index.html, app.js "1. hero").
   Server-rendered markup; all motion lives in HeroMotion (one useGSAP scope, one pin).
   The statement used to be a separate section; it is part of the hero's pin, as in the prototype. */
import Image from 'next/image';
import type { CSSProperties } from 'react';
import { preload } from 'react-dom';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import HeroMotion from './HeroMotion';
import { Credit } from '@/components/ui/CreditLink';
import Birds from './Birds';
import PalmSway from './PalmSway';
import s from './Hero.module.css';

/* the photo is 16:9 and always covers the screen, so on narrower screens it is as wide as 178% of the height */
const COVER = '(max-aspect-ratio: 16/9) 178vh, 100vw';

/* The hero photo is not sent through the image server: these files were made once, straight from the client's
   PNG, as WebP quality 90 (about 99% of the original's detail; the server's second compression lost ~20%).
   public/img/hero/<HERO>-<width>.webp. The source is 2048 px wide, so no larger files exist. */
const HERO = 'ram-sunset';
const HERO_W = [640, 828, 1080, 1440, 2048];
const HERO_SET = HERO_W.map(w => `/img/hero/${HERO}-${w}.webp ${w}w`).join(', ');
/* Portrait screens only ever show the middle of the photo (the square from 23% to 79% of its width, the window the hero's
   framing rule centres on 55%), so they get that square crop instead of the whole wide photo: a third of
   the bytes for the same pixels on screen. Phones above 2.5x get it at 2x; nobody can see the difference. */
const SQ_SET = [640, 828, 1144].map(w => `/img/hero/${HERO}-sq-${w}.webp ${w}w`).join(', ');
const PORTRAIT = '(max-aspect-ratio: 1/1)';
const HI_DPR = '(min-resolution: 2.5dppx)';

/* Starts the intro (Hero.module.css) the moment the photo is in, before any bundle has loaded: the headline
   is what phones measure as the page's main content. Also tells the birds (event 'hero:intro').
   If the photo is slow, the intro starts anyway after 3 s, as before. The headline starts rising the moment the preloader
   begins to lift (dao:lift), so it comes up as the screen wipes away (client, 16 Dec). On the first load the preloader holds it
   (it waits for this photo itself) and releases it with the event 'dao:pre', when the prototype does. */
const INTRO = `(function(){var h=document.currentScript.parentNode,i=h.querySelector('[data-img]'),p=document.getElementById('pre');h.addEventListener('animationend',function(e){if(e.target===i)h.dataset.settled='1'});function go(){if(h.dataset.intro)return;h.dataset.intro='1';h.dispatchEvent(new Event('hero:intro'))}if(p&&!p.hasAttribute('data-done')){if(p.hasAttribute('data-out'))go();else{document.addEventListener('dao:lift',go,{once:true});document.addEventListener('dao:pre',go,{once:true})}return}if(i&&i.complete&&i.naturalWidth)go();else{if(i){i.addEventListener('load',go);i.addEventListener('error',go)}setTimeout(go,3000)}})()`;

/* trial (client, 16 Dec): the Grand Mosque at sunset as the opening photo. Set to null to go back to the Royal Art Museum.
   Served as the full 3840 px file on every screen (client, 16 Dec: the screen-sized copies looked soft; never serve
   downsized copies of a full-screen photo without asking). The copies in /img/hon stay for the honours section. */
const TRIAL: string | null = '/img/hon/great-mosque-riyadh.webp';

/* trial (client, 17 Dec): a "living" photo on screens wider than a phone. The camera drifts left and right by under 1%,
   a faint glow breathes on the sun, the palms on the left sway a little, birds cross more often. Set to false to go back to the still photo;
   add ?live=0 to the address to see the still photo for comparison. Only with the Grand Mosque photo. */
const LIVE = true;
/* thin white lines through the sun, as in the photo's own sunburst: each one slowly turns, shows and fades on its own
   15 s cycle, starting at a different moment, so only two or three are ever visible (client, 17 Dec). [angle, length, start] */
const RAYS: [number, number, number][] = [[14, .2, 0], [52, .15, -2.1], [97, .19, -4.3], [128, .14, -6.4], [163, .21, -8.6], [211, .16, -10.7], [246, .18, -12.9], [301, .15, -3.2], [337, .2, -9.6]];
const STILL = `(function(){if(/[?&]live=0/.test(location.search))document.currentScript.parentNode.dataset.still='1'})()`;

export default function Hero({ c, l }: { c: Home['hero']; l: Locale }) {
  if (TRIAL) preload(TRIAL, { as: 'image', fetchPriority: 'high' });
  else {
    preload(`/img/hero/${HERO}-2048.webp`, { as: 'image', imageSrcSet: HERO_SET, imageSizes: COVER, fetchPriority: 'high', media: '(min-aspect-ratio: 1001/1000)' });
    preload(`/img/hero/${HERO}-sq-1144.webp`, { as: 'image', imageSrcSet: SQ_SET, imageSizes: '98vh', fetchPriority: 'high', media: PORTRAIT });
  }
  const lines = t(c.title, l).split(/<br\s*\/?>/i);
  const words = t(c.statement, l).split(' ');
  return (
    <HeroMotion className={s.hero} label={t(c.label, l)}>
      <div className={s.stage}>
        <div className={s.media} data-media>
          {TRIAL ? (<>
            {LIVE ? (
              <div className={s.live}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img data-img data-wait src={TRIAL} alt={l === 'ar' ? 'الجامع الكبير' : 'The Grand Mosque'} fetchPriority="high" decoding="async" className={`${s.img} ${s.imgGm}`} />
                {/* the palm group on the left sways (PalmSway: a small WebGL canvas over the palms; phones never load it) */}
                <PalmSway className={`${s.palms} ${s.palmL}`} src="/img/hero/palms-left.webp" />
                <div className={s.sun} aria-hidden><i className={s.glow} />{RAYS.map(([a, l, d], i) => <i key={i} className={s.ray} style={{ '--a': `${a}deg`, '--l': l, '--d': `${d}s` } as CSSProperties} />)}</div>
              </div>
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img data-img data-wait src={TRIAL} alt={l === 'ar' ? 'الجامع الكبير' : 'The Grand Mosque'} fetchPriority="high" decoding="async" className={`${s.img} ${s.imgGm}`} />
            )}
          </>) : (
          <picture>
            <source media={`${PORTRAIT} and ${HI_DPR}`} srcSet={SQ_SET} sizes="67vh" />
            <source media={PORTRAIT} srcSet={SQ_SET} sizes="98vh" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-img data-wait src={`/img/hero/${HERO}-2048.webp`} srcSet={HERO_SET} sizes={COVER} alt={t(c.image.alt, l)} fetchPriority="high" decoding="async" className={s.img} />
          </picture>
          )}
          <Birds className={s.birds} often={!!TRIAL && LIVE} />
        </div>
        <div className={s.shade} aria-hidden />
        <div className={s.txt} data-txt>
          <h1 className={s.h1}>
            {lines.map((ln, i) => <span key={i} className={s.ln}><span className={s.lnIn} data-ln dangerouslySetInnerHTML={{ __html: ln }} /></span>)}
          </h1>
          <div className={s.r} data-credit><p>{TRIAL ? <Credit en="The Grand Mosque · Riyadh" text={l === 'ar' ? 'الجامع الكبير · الرياض' : 'The Grand Mosque · Riyadh'} l={l} /> : <Credit en={c.credit.en} text={t(c.credit, l)} l={l} />}</p></div>
        </div>
        <div className={s.scroll} data-txt aria-hidden><i /></div>
      </div>

      <div className={s.scene}>
        <div className={s.next} data-next aria-hidden>
          <div className={s.nextIn} data-next-in>
            <Image src={c.interior.src} alt="" fill sizes={COVER} unoptimized fetchPriority="low" className={s.nextImg} />
            {/* pre-blurred copies, faded in with opacity instead of animating a CSS blur (scripts/make-blurs.mjs) */}
            <Image src={c.interior.blur10} alt="" fill unoptimized className={`${s.nextImg} ${s.veilBlur}`} data-veil-blur />
            <Image src={c.interior.blur6} alt="" fill unoptimized className={`${s.nextImg} ${s.outBlur}`} data-out-blur />
          </div>
        </div>
        <div className={s.veil} data-veil aria-hidden />
        <div className={s.in} data-in>
          <div className={s.card} data-card>
            <p className={s.lbl}>{t(c.label, l)}</p>
            <p className={s.st}>{words.map((w, i) => <span key={i}><span className={s.w} data-w>{w}</span>{i < words.length - 1 ? ' ' : ''}</span>)}</p>
          </div>
        </div>
        <div className={s.out} data-out aria-hidden />
      </div>
      {TRIAL && LIVE && <script dangerouslySetInnerHTML={{ __html: STILL }} />}
      <script dangerouslySetInnerHTML={{ __html: INTRO }} />
    </HeroMotion>
  );
}
