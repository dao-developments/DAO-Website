/* 6. Selected work, "Drawn -> Built": a copy of the prototype's #sel (reference/index.html, app.js "5. places that endure").
   For each project the pen sketch draws itself on the warm ground, then the photograph comes up through the drawing.
   Server-rendered markup; all motion lives in SelectedWorkMotion (one useGSAP scope), which also loads the sketches. */
import { tx } from '@/lib/cms';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import Chevron from '@/components/ui/Chevron';
import SelectedWorkMotion from './SelectedWorkMotion';
import s from './SelectedWork.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default function SelectedWork({ c, l }: { c: Home['selectedWork']; l: Locale }) {
  const n = c.items.length;
  return (
    <SelectedWorkMotion className={s.sel} id="work" label={t(c.label, l)} sketches={c.items.map(p => p.sketch ?? '')}>
      <div className={s.hd} data-hd>
        <div><p className={s.lbl}>{t(c.label, l)}</p><Html as="h2" html={t(c.title, l)} className={s.h} /></div>
        <a href={`/${l}/work`} className={s.all}>{t(c.all, l)}<i aria-hidden /></a>
      </div>
      <div className={s.g} data-g>
        <div className={s.fr}>
          <div className={s.m}>
            {c.items.map(p => (
              <a key={p.slug} href={`/${l}/work/${p.slug}`} className={s.pj} data-pj tabIndex={-1} aria-hidden>
                <div className={s.sk} data-sk />
                <FocusImage src={p.image!} alt="" sizes="(max-width: 900px) 100vw, 62vw" unoptimized />
              </a>
            ))}
          </div>
          <div className={s.st} data-in aria-hidden><b data-drawn data-on="">{t(c.drawn, l)}</b><i /><b data-built>{t(c.built, l)}</b></div>
        </div>
        <div className={s.tx}>
          {c.items.map((p, i) => (
            <a key={p.slug} href={`/${l}/work/${p.slug}`} data-tx data-on={i ? undefined : ''}>
              <span className={s.no}>{pad(i + 1)}</span>
              <span className={s.pl}>{t(p.place, l)} · {p.years}</span>
              <h3>{t(p.name, l)}</h3>
              <p>{t(p.body, l)}</p>
              <span className={s.v}>{tx('View project', 'عرض المشروع', l)}</span>
            </a>
          ))}
        </div>
      </div>
      <div className={s.wk} data-in>
        {/* phones: the previous and next project (with a swipe); hidden on larger screens, where the scroll moves through them */}
        <button type="button" className={s.pv} data-prev aria-label={tx('Previous project', 'المشروع السابق', l)}><Chevron dir="back" /></button>
        <b data-n aria-hidden>01</b><i aria-hidden><s data-bar /></i><span aria-hidden>{pad(n)}</span>
        <button type="button" className={s.pv} data-next aria-label={tx('Next project', 'المشروع التالي', l)}><Chevron /></button>
      </div>
      <div className={s.pp} data-pp aria-hidden />
    </SelectedWorkMotion>
  );
}
