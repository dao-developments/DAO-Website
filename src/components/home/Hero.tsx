/* 1. Hero + statement: a copy of the prototype's #hero (reference/index.html, app.js "1. hero").
   Server-rendered markup; all motion lives in HeroMotion (one useGSAP scope, one pin).
   The statement used to be a separate section; it is part of the hero's pin, as in the prototype. */
import { pic, tx } from '@/lib/cms';
import { isUpload, sized, soft } from '@/lib/cms/photo';
import Image from 'next/image';
import { preload } from 'react-dom';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import HeroMotion from './HeroMotion';
import { Credit } from '@/components/ui/CreditLink';
import Birds from './Birds';
import HeroSwitch from './HeroSwitch';
import s from './Hero.module.css';

/* the photo is 16:9 and always covers the screen, so on narrower screens it is as wide as 178% of the height */
const COVER = '(max-aspect-ratio: 16/9) 178vh, 100vw';

/* The hero photo is not sent through the image server: these files were made once, straight from the client's
   PNG, as WebP quality 90 (about 99% of the original's detail; the server's second compression lost ~20%).
   public/img/hero/<HERO>-<width>.webp. The source is 2048 px wide, so no larger files exist. */
const HERO = 'ram-sunset';
const HERO_W = [640, 828, 1080, 1440, 2048];
const HERO_FILE = `/img/hero/${HERO}-2048.webp`;
const heroSet = () => { const p = pic(HERO_FILE); return isUpload(p) ? [640, 828, 1080, 1440, 2048, 2880].map(w => `${sized(p, w)} ${w}w`).join(', ') : HERO_W.map(w => `/img/hero/${HERO}-${w}.webp ${w}w`).join(', '); };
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

/* The opening photo is the Royal Art Museum at sunset (client, 20 Dec). The Grand Mosque (the opening photo from 16 to
   20 Dec) stays as a second option for comparing: add ?compare to the address and a small switch appears
   (HeroSwitch.tsx). Visitors never see the switch and never download the second photo. */
export default function Hero({ c, l }: { c: Home['hero']; l: Locale }) {
  /* a photo put in from the editor has no square copies: phones get the wide photo at the height of the screen */
  const hero = pic(HERO_FILE), own = isUpload(hero), HERO_SET = heroSet();
  preload(own ? sized(hero, 2048) : hero, { as: 'image', imageSrcSet: HERO_SET, imageSizes: COVER, fetchPriority: 'high', media: '(min-aspect-ratio: 1001/1000)' });
  preload(own ? sized(hero, 1440) : `/img/hero/${HERO}-sq-1144.webp`, { as: 'image', imageSrcSet: own ? HERO_SET : SQ_SET, imageSizes: own ? COVER : '98vh', fetchPriority: 'high', media: PORTRAIT });
  const lines = t(c.title, l).split(/<br\s*\/?>/i);
  const words = t(c.statement, l).split(' ');
  return (
    <HeroMotion className={s.hero} label={t(c.label, l)}>
      <div className={s.stage}>
        <div className={s.media} data-media>
          <picture>
            {!own && <source media={`${PORTRAIT} and ${HI_DPR}`} srcSet={SQ_SET} sizes="67vh" />}
            {!own && <source media={PORTRAIT} srcSet={SQ_SET} sizes="98vh" />}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img data-img data-wait src={own ? sized(hero, 2048) : hero} srcSet={HERO_SET} sizes={COVER} alt={t(c.image.alt, l)} fetchPriority="high" decoding="async" className={s.img} />
          </picture>
          <HeroSwitch l={l} />
          <Birds className={s.birds} />
        </div>
        <div className={s.shade} aria-hidden />
        <div className={s.txt} data-txt>
          <h1 className={s.h1}>
            {lines.map((ln, i) => <span key={i} className={s.ln}><span className={s.lnIn} data-ln dangerouslySetInnerHTML={{ __html: ln }} /></span>)}
          </h1>
          <div className={s.r} data-credit>
            <p className={s.crA}><Credit en={c.credit.en} text={t(c.credit, l)} l={l} /></p>
            <p className={s.crB}><Credit en="The Grand Mosque · Riyadh" text={tx('The Grand Mosque · Riyadh', 'الجامع الكبير · الرياض', l)} l={l} /></p>
          </div>
        </div>
        <div className={s.scroll} data-txt aria-hidden><i /></div>
      </div>

      <div className={s.scene}>
        <div className={s.next} data-next aria-hidden>
          <div className={s.nextIn} data-next-in>
            <Image src={c.interior.src} alt="" fill sizes={COVER} unoptimized fetchPriority="low" className={s.nextImg} />
            {/* pre-blurred copies, faded in with opacity instead of animating a CSS blur (scripts/make-blurs.mjs) */}
            <Image src={soft(c.interior.src, 10) ?? c.interior.blur10} alt="" fill unoptimized className={`${s.nextImg} ${s.veilBlur}`} data-veil-blur />
            <Image src={soft(c.interior.src, 6) ?? c.interior.blur6} alt="" fill unoptimized className={`${s.nextImg} ${s.outBlur}`} data-out-blur />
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
      <script dangerouslySetInnerHTML={{ __html: INTRO }} />
    </HeroMotion>
  );
}
