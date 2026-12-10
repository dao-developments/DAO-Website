/* 9. Offices. MOTION: MOTION-SPEC §9. The final circle reveal opens onto the Footer itself (clip-path on the footer), never a copy of its photo. */
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import Chevron from '@/components/ui/Chevron';
import OfficesMap from './OfficesMap';
import s from './Offices.module.css';

export default function Offices({ c, l }: { c: Home['offices']; l: Locale }) {
  const names = Object.fromEntries(c.offices.map(o => [o.city.en.split(',')[0], t(o.city, l).split('،')[0].split(',')[0]]));
  return (
    <section className={s.sec} id="offices">
      <div className={s.map}><OfficesMap names={names} /></div>
      <div className={s.in}>
        <p className="label">{t(c.label, l)}</p>
        <Html as="h2" html={t(c.title, l)} className="sectionTitle" />
        <ul className={s.cities}>
          {c.offices.map(o => <li key={o.city.en}><b>{t(o.city, l)}</b><span>{t(o.company, l)}</span></li>)}
        </ul>
        <div className={s.stats}>{c.stats.map(x => <div key={x.n}><b>{x.n}+</b><small>{t(x.label, l)}</small></div>)}</div>
        <a href={`/${l}/contact`} className={s.lnk}>{t(c.contact, l)}<Chevron /></a>
      </div>
    </section>
  );
}
