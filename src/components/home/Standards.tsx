/* 8. Standards & certification. MOTION: MOTION-SPEC §8. Layout rule: on desktop the badge row starts and ends exactly with the title
   (measure the title once fonts load and size the badges to fit, as the prototype's fitIso() does). */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import s from './Standards.module.css';

export default function Standards({ c, l }: { c: Home['standards']; l: Locale }) {
  return (
    <section className={s.sec} id="standards">
      <div className={s.bg}><FocusImage src={c.image} alt="" sizes="100vw" quality={60} /></div>
      <div className={s.wrap}>
        <p className="label">{t(c.label, l)}</p>
        <Html as="h2" html={t(c.title, l)} className="sectionTitle" />
        <p className={s.p}>{t(c.body, l)}</p>
        <ul className={s.badges}>
          {c.badges.map(b => (
            <li key={b.image}><a href={b.href} target="_blank" rel="noopener noreferrer" title={`${b.name}: ${b.note}`}>
              <Image src={b.image} alt={b.name} width={b.width} height={b.height} style={{ height: 64, width: "auto" }} />
            </a></li>
          ))}
        </ul>
      </div>
      <Html as="p" html={t(c.creditHtml, l)} className={s.cr} />
    </section>
  );
}
