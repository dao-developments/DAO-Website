/* 5. Disciplines. MOTION: MOTION-SPEC §5 (pinned; one photo per discipline crossfades; tabs show progress and jump).
   Static version: every discipline is rendered (good for search engines and reduced motion); the motion stacks them in one screen. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import Chevron from '@/components/ui/Chevron';
import FocusImage from '@/components/ui/FocusImage';
import s from './Disciplines.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Disciplines({ c, l }: { c: Home['disciplines']; l: Locale }) {
  return (
    <section className={s.sec} id="disciplines">
      <header className={s.top}>
        <div><p className="label">{t(c.label, l)}</p><Html as="h2" html={t(c.title, l)} className="sectionTitle" /></div>
        <a href={`/${l}/expertise`} className={s.all}>{t(c.all, l)}<Chevron /></a>
      </header>
      <ol className={s.list}>
        {c.items.map((d, i) => (
          <li key={i} className={s.item}>
            <FocusImage src={d.image} alt={t(d.credit, l)} sizes="100vw" quality={70} />
            <div className={s.tx}>
              <p className={s.no}>{pad(i + 1)} / {pad(c.items.length)}</p>
              <h3>{t(d.title, l)}</h3>
              <p>{t(d.body, l)}</p>
            </div>
            <p className={s.cap}>{t(d.credit, l)}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
