/* 6. Selected work, "Drawn -> Built". MOTION: MOTION-SPEC §6 (pinned; per project the pen sketch draws, then the photo sweeps in through it).
   The sketch SVGs are in /public/img/sk; inline them (fetch or import) when building the draw animation. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import Chevron from '@/components/ui/Chevron';
import FocusImage from '@/components/ui/FocusImage';
import s from './SelectedWork.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default function SelectedWork({ c, l }: { c: Home['selectedWork']; l: Locale }) {
  return (
    <section className={s.sec} id="work">
      <header className={s.hd}>
        <div><p className="label">{t(c.label, l)}</p><Html as="h2" html={t(c.title, l)} className="sectionTitle" /></div>
        <a href={`/${l}/work`} className={s.all}>{t(c.all, l)}<Chevron /></a>
      </header>
      <ol className={s.list}>
        {c.items.map((p, i) => (
          <li key={p.slug} className={s.item}>
            <a href={`/${l}/work/${p.slug}`} className={s.media} tabIndex={-1} aria-hidden>
              <FocusImage src={p.image!} alt="" sizes="(max-width: 900px) 100vw, 55vw" />
            </a>
            <div className={s.tx}>
              <span className={s.no}>{pad(i + 1)}</span>
              <span className={s.pl}>{t(p.place, l)} · {p.years}</span>
              <h3><a href={`/${l}/work/${p.slug}`}>{t(p.name, l)}</a></h3>
              <p>{t(p.body, l)}</p>
              <a href={`/${l}/work/${p.slug}`} className={s.v}>{l === 'ar' ? 'عرض المشروع' : 'View project'}<Chevron /></a>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
