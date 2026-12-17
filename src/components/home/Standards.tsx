/* 8. Standards & certification: a copy of the prototype's #iso (reference/index.html, app.js "7. ISO certificates" and fitIso()).
   On desktop the badge row starts and ends exactly with the title: StandardsMotion measures the title and sizes the badges to fit.
   Server-rendered markup; all motion lives in StandardsMotion (one useGSAP scope). */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import StandardsMotion from './StandardsMotion';
import CreditLink from '@/components/ui/CreditLink';
import s from './Standards.module.css';

export default function Standards({ c, l }: { c: Home['standards']; l: Locale }) {
  return (
    <StandardsMotion className={s.iso} id="standards" label={t(c.label, l).replace(/&amp;/g, "&")}>
      <div className={s.dk} data-dk aria-hidden />
      <div className={s.bg} data-bg><div className={s.bgi} data-bgi><FocusImage src={c.image} alt="" sizes="100vw" unoptimized /></div></div>
      <div className={s.sh} />
      <div className={s.in}>
        <div className={s.wrap} data-wrap>
          <div className={s.h} data-h>
            <Html as="p" className={s.lbl} html={t(c.label, l)} />
            <Html as="h2" html={t(c.title, l)} />
            <p className={s.p}>{t(c.body, l)}</p>
          </div>
          <div className={s.g}>
            {c.badges.map(b => (
              <a key={b.image} className={s.b} href={b.href} target="_blank" rel="noopener noreferrer" title={`${b.name} · ${b.note}`}>
                <Image src={b.image} alt={`${b.name}, ${b.note}`} width={b.width} height={b.height} sizes="160px" data-badge />
              </a>
            ))}
          </div>
        </div>
      </div>
      <div className={s.cr} data-cr><CreditLink en={c.creditHtml.en} l={l}><Html html={t(c.creditHtml, l)} /></CreditLink></div>
    </StandardsMotion>
  );
}
