/* 5. The Grand Mosque: the prototype's #gmi (reference/index.html). Since 20 Dec (client) it is a section of its own,
   after the selected work (whose last project is this mosque) and before Honours. Its button opens the walkthrough. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import FocusImage from '@/components/ui/FocusImage';
import CreditLink, { Credit } from '@/components/ui/CreditLink';
import GrandMosqueMotion from './GrandMosqueMotion';
import s from './GrandMosque.module.css';

export default function GrandMosque({ g, l }: { g: Home['grandMosque']; l: Locale }) {
  return (
    <GrandMosqueMotion className={s.gm} id="grand-mosque" label={t(g.title, l).replace(/<[^>]+>/g, '')}>
      <div className={s.gmi}>
        <div className={s.gdk} data-gmi-dk aria-hidden />
        <div className={s.gw}>
          <div className={s.gt} data-gt>
            <p className={s.glbl}>{t(g.label, l)}</p>
            <CreditLink en="The Grand Mosque" l={l}><Html as="h2" html={t(g.title, l)} className={s.gh} /></CreditLink>
            <p className={s.gp}>{t(g.body, l)}</p>
            <dl className={s.gf} data-gf>
              {g.facts.map(f => {
                const [a, b] = f.value.split(/(?<=\d)(?=[ –])/); // "30,000 m²" and "1984–92": the unit and the dash are set small, as in the prototype
                return <div key={f.value}><dt>{t(f.label, l)}</dt><dd>{b ? <>{a}{b.startsWith('–') ? <><small>–</small>{b.slice(1)}</> : <> <small>{b.trim()}</small></>}</> : a}</dd></div>;
              })}
            </dl>
            <div className={s.ga}>
              <button type="button" className={s.go} data-go>
                <span className={s.ring}><svg viewBox="0 0 60 60" aria-hidden><circle cx="30" cy="30" r="28.5" /></svg><i /></span>
                <span><b>{t(g.walkthroughCta, l)}</b><small>{t(g.walkthroughSub, l)}</small></span>
              </button>
              <button type="button" className={s.skip} data-skip><span>{t(g.skip, l)}</span><i aria-hidden /></button>
            </div>
          </div>
          <figure className={s.gph}>
            <div className={s.m}>
              <FocusImage src={g.image} alt={t(g.title, l).replace(/<[^>]+>/g, '')} sizes="(max-width: 900px) max(100vw, 52vh), max(50vw, 151vh)" widths={[640, 828, 1080, 1440, 2048]} data-gimg />
            </div>
            <figcaption data-gcap><Credit en={g.credit.en} text={t(g.credit, l)} l={l} /></figcaption>
          </figure>
        </div>
      </div>
    </GrandMosqueMotion>
  );
}
