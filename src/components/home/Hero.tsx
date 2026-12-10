/* 1. Hero + statement: a copy of the prototype's #hero (reference/index.html, app.js "1. hero").
   Server-rendered markup; all motion lives in HeroMotion (one useGSAP scope, one pin).
   The statement used to be a separate section; it is part of the hero's pin, as in the prototype. */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import HeroMotion from './HeroMotion';
import Birds from './Birds';
import s from './Hero.module.css';

/* the photo is 16:9 and always covers the screen, so on narrower screens it is as wide as 178% of the height */
const COVER = '(max-aspect-ratio: 16/9) 178vh, 100vw';

export default function Hero({ c, l }: { c: Home['hero']; l: Locale }) {
  const lines = t(c.title, l).split(/<br\s*\/?>/i);
  const words = t(c.statement, l).split(' ');
  return (
    <HeroMotion className={s.hero} label={t(c.label, l)}>
      <div className={s.stage}>
        <div className={s.media} data-media>
          <Image data-img src={c.image.src} alt={t(c.image.alt, l)} fill priority sizes={COVER} quality={70} className={s.img} />
          <Birds className={s.birds} />
        </div>
        <div className={s.shade} aria-hidden />
        <div className={s.txt} data-txt>
          <h1 className={s.h1}>
            {lines.map((ln, i) => <span key={i} className={s.ln}><span className={s.lnIn} data-ln dangerouslySetInnerHTML={{ __html: ln }} /></span>)}
          </h1>
          <div className={s.r} data-credit><p>{t(c.credit, l)}</p></div>
        </div>
        <div className={s.scroll} data-txt aria-hidden><i /></div>
      </div>

      <div className={s.scene}>
        <div className={s.next} data-next aria-hidden>
          <div className={s.nextIn} data-next-in>
            <Image src={c.interior.src} alt="" fill sizes={COVER} quality={70} fetchPriority="low" className={s.nextImg} />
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
    </HeroMotion>
  );
}
