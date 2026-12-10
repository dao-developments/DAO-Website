/* 1. Hero + statement. MOTION: docs/MOTION-SPEC.md §1 (intro on load, then a ~210% pin: building fades to the interior, statement words light up, hand-over to Rasem). */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import s from './Hero.module.css';

export default function Hero({ c, l }: { c: Home['hero']; l: Locale }) {
  return (
    <section className={s.hero} aria-label={t(c.label, l)}>
      <div className={s.media}>
        {/* LCP image: priority, and sized so phones never download the 4800 px original */}
        <Image src={c.image.src} alt={t(c.image.alt, l)} fill priority sizes="100vw" quality={70} className={s.img} />
      </div>
      <div className={s.sig} aria-hidden>
        <div className={s.sa}>دار العمران</div>
        <div className={s.sl}>DAR AL OMRAN</div>
      </div>
      <div className={s.fg} aria-hidden>
        <Image src={c.foreground} alt="" fill sizes="100vw" quality={70} className={s.img} />
      </div>
      <div className={s.txt}>
        <p className="label">{t(c.label, l)}</p>
        <Html as="h1" html={t(c.title, l)} className={s.h1} />
        <p className={s.credit}>{t(c.credit, l)}</p>
      </div>
      <p className={s.stmt}>{t(c.statement, l)}</p>
    </section>
  );
}
