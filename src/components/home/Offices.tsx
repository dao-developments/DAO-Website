/* 9. Offices, "Three offices. Twenty countries.": a copy of the prototype's home .lc (reference/index.html, app.js buildMap()
   and "8. studios map"). The map draws itself as the section rises; a short pin then dives into Riyadh and a circle opens
   from Riyadh onto the footer, which is a layer of this section (the photo is never copied, so the two can never misalign).
   Server-rendered markup; the map and all motion live in OfficesMotion (one useGSAP scope). */
import { tx } from '@/lib/cms';
import type { ReactNode } from 'react';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import P from '../../../content/prototype-data.json';
import OfficesMotion from './OfficesMotion';
import s from './Offices.module.css';

type Of = [string, string, string, string, string];
const OFH = (P.OF as Of[]).filter(o => o[0] !== 'Beirut');
const OFP = P.OFP as unknown as Record<string, [string, string]>;
const OFAR = P.OFAR as Record<string, string>;
const OFD = P.OFD as unknown as Record<string, { a: [string, string]; tel?: string; fax?: string; e?: string }>;
const PLAR = P.PLAR as Record<string, string>;
/* country names written on the map (app.js LBL) */
const LBL: Record<string, [string, string]> = { Palestine: ['Palestine', 'فلسطين'], 'Saudi Arabia': ['Saudi Arabia', 'السعودية'], Jordan: ['Jordan', 'الأردن'], Iraq: ['Iraq', 'العراق'], Egypt: ['Egypt', 'مصر'], Syria: ['Syria', 'سوريا'], Yemen: ['Yemen', 'اليمن'], Oman: ['Oman', 'عُمان'], Iran: ['Iran', 'إيران'], Turkey: ['Türkiye', 'تركيا'], 'United Arab Emirates': ['UAE', 'الإمارات'] };
const CNAR: Record<string, string> = { 'Saudi Arabia': 'المملكة العربية السعودية', Jordan: 'الأردن', Iraq: 'العراق', Lebanon: 'لبنان' };

export default function Offices({ c, l, footer }: { c: Home['offices']; l: Locale; footer: ReactNode }) {
  const T = (en: string, a?: string) => tx(en, a || en, l), one = (s: string) => tx(s, s, l);
  const words = {
    countries: Object.fromEntries(Object.entries(LBL).map(([k, v]) => [k, T(v[0], v[1])])),
    countryOf: Object.fromEntries(Object.keys(CNAR).map(k => [k, T(k, CNAR[k])])),
    places: Object.fromEntries(Object.keys(P.PLAR).map(k => [k, T(k, PLAR[k])])),
    stations: Object.fromEntries(OFH.map(o => [o[0], T(o[0], o[1])])),
  };
  return (
    <OfficesMotion className={s.lc} id="offices" label={t(c.title, l).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()} words={words} footer={footer}>
      <div className={s.map} data-map><svg className={s.svg} data-svg viewBox="0 0 1000 760" preserveAspectRatio="xMidYMid meet" aria-hidden /></div>
      <div className={s.in} data-in>
        <div data-fade>
          <p className={s.lbl}>{t(c.label, l)}</p>
          <Html as="h2" html={t(c.title, l)} className={s.h} />
          <ul className={s.cl} data-cities>
            {OFH.map(o => {
              const d = OFD[o[0]] ?? { a: ['', ''] };
              return (
                <li key={o[0]} data-c={o[0]} role="button" tabIndex={0} aria-label={T(o[0], o[1])}>
                  <span className={s.cn}>{T(o[0], o[1])}<span className={s.pjx}>{T(...OFP[o[0]])}</span></span>
                  <span className={s.t}>{T(o[3], OFAR[o[3]])}</span>
                  <div className={s.dt}><dl>
                    <dt>{T('Services', 'الخدمات')}</dt><dd>{T(o[3], OFAR[o[3]])}</dd>
                    {d.a[0] && <><dt>{T('Address', 'العنوان')}</dt><dd>{T(d.a[0], d.a[1])}</dd></>}
                    {d.tel && <><dt>{T('Phone', 'الهاتف')}</dt><dd dir="ltr">{one(d.tel)}</dd></>}
                    {d.fax && <><dt>{T('Fax', 'الفاكس')}</dt><dd dir="ltr">{one(d.fax)}</dd></>}
                    <dt>{T('Email', 'البريد')}</dt><dd><a href={`mailto:${one(d.e || o[4])}`}>{one(d.e || o[4])}</a></dd>
                  </dl></div>
                </li>
              );
            })}
          </ul>
          <div className={s.st}>
            {c.stats.map(x => <div key={x.n}><b><span data-n={x.n}>{x.n}</span>+</b><small>{t(x.label, l)}</small></div>)}
          </div>
          <a className={s.lnk} href={`/${l}/contact`}>{t(c.contact, l)} <i /></a>
        </div>
      </div>
      <div className={s.ring} data-ring aria-hidden />
      <div className={s.key} data-key aria-hidden>
        <span><i className={s.k1} />{T('Studio', 'مكتب')}</span>
        <span><i className={s.k2} />{T('Selected project', 'مشروع مختار')}</span>
        <span><i className={s.k3} />{T('Countries of work', 'دول العمل')}</span>
      </div>
    </OfficesMotion>
  );
}
