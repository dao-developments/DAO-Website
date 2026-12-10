/* 7. Honours. MOTION: MOTION-SPEC §7 (scroll-driven; the year rolls in whole digits; the building behind each honour crossfades). No auto-play. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import s from './Honours.module.css';

export default function Honours({ c, l }: { c: Home['honours']; l: Locale }) {
  return (
    <section className={s.sec} id="honours">
      <header className={s.hd}><p className="label">{t(c.label, l)}</p><Html as="h2" html={t(c.title, l)} className="sectionTitle" /></header>
      <ol className={s.list}>
        {c.items.map(h => (
          <li key={h.year + h.title.en} className={s.item}>
            <div className={s.ph}><FocusImage src={h.image} alt={t(h.credit, l)} sizes="(max-width: 900px) 100vw, 50vw" /><span className={s.cr}>{t(h.credit, l)}</span></div>
            <div className={s.tx}>
              <p className={s.yr}>{h.year}</p>
              <h3>{t(h.title, l)}</h3>
              <p className={s.for}>{t(h.for, l)}</p>
              <p>{t(h.body, l)}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
