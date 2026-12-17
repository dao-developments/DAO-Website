/* 5. Disciplines: a copy of the prototype's #exp.dx2 (reference/index.html, app.js "4. seven disciplines").
   One full-screen photo per discipline, crossfading as the page moves through a pin; the title, text and credit
   change with it, and the numbered tabs along the bottom show progress and jump.
   Server-rendered markup; all motion lives in DisciplinesMotion (one useGSAP scope). */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import DisciplinesMotion from './DisciplinesMotion';
import CreditLink from '@/components/ui/CreditLink';
import s from './Disciplines.module.css';

const pad = (n: number) => String(n).padStart(2, '0');

export default function Disciplines({ c, l }: { c: Home['disciplines']; l: Locale }) {
  const n = c.items.length;
  return (
    <DisciplinesMotion className={s.dx} id="disciplines" label={t(c.label, l)}>
      <div className={s.dk} data-dk aria-hidden />
      <div className={s.tp} data-tp aria-hidden />
      <div className={s.st} data-mv>
        {c.items.map((d, i) => (
          <div key={i} className={s.img} data-img data-on={i ? undefined : ''}>
            {'frame' in d && d.frame === 'stage'
              /* a building model on its own dark ground (client, 16 Dec: "cinematic, not random"): the whole model, minarets
                 included, sits to the right of the text and its cut edges melt into the ground */
              ? <div className={s.stage}><FocusImage src={d.image} alt={t(d.credit, l)} sizes="64vw" unoptimized style={{ objectFit: 'contain', objectPosition: '50% 50%' }} /></div>
              : <FocusImage src={d.image} alt={t(d.credit, l)} sizes="100vw" unoptimized />}
          </div>
        ))}
      </div>
      <div className={s.sh} data-mv aria-hidden />
      <div className={s.top} data-mv data-top>
        <p className={s.lbl}>{t(c.label, l)}</p>
        <Html as="h2" html={t(c.title, l)} className={s.h} />
      </div>
      <div className={s.tx} data-mv>
        {c.items.map((d, i) => (
          <div key={i} data-tx data-on={i ? undefined : ''}>
            <p className={s.no}>{pad(i + 1)} / {pad(n)}</p>
            <h3>{t(d.title, l)}</h3>
            <p>{t(d.body, l)}</p>
          </div>
        ))}
      </div>
      <div className={s.cap} data-mv>
        {c.items.map((d, i) => {
          const [name, ...rest] = t(d.credit, l).split(' · ');
          return <span key={i} data-cap data-on={i ? undefined : ''}><b><CreditLink en={d.credit.en} l={l}>{name}</CreditLink></b>{rest.join(' · ')}</span>;
        })}
      </div>
      <a href={`/${l}/expertise`} className={s.all} data-mv>{t(c.all, l)}<i aria-hidden /></a>
      <nav className={s.nav} data-mv data-navbar aria-label={t(c.label, l)}>
        {c.items.map((d, i) => (
          <button key={i} type="button" data-nav data-on={i ? undefined : ''}><i aria-hidden /><b>{pad(i + 1)}</b>{t(d.title, l)}</button>
        ))}
      </nav>
    </DisciplinesMotion>
  );
}
