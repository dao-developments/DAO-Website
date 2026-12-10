/* 10. Footer. On the home page the Offices circle reveal opens onto THIS element (clip-path), so photo and text can never misalign. */
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import Chevron from '@/components/ui/Chevron';
import s from './Footer.module.css';

export default function Footer({ c, offices, l }: { c: Home['footer']; offices: Home['offices']['offices']; l: Locale }) {
  return (
    <footer className={s.ft}>
      <div className={s.bg}><Image src={c.image} alt={t(c.credit, l)} fill sizes="100vw" quality={65} style={{ objectFit: 'cover', objectPosition: '50% 28%' }} /></div>
      <p className={s.cap}>{t(c.credit, l)}</p>
      <div className={s.in}>
        <Html as="p" html={t(c.title, l)} className={s.big} />
        <div className={s.g}>
          <div><Image src={l === 'ar' ? '/img/logo-w-ar.png' : '/img/logo-w-en.png'} alt="" width={547} height={220} className={s.logo} />
            <a href={`/${l}/contact`} className={s.lnk}>{t(c.cta, l)}<Chevron /></a></div>
          {offices.map(o => (
            <div key={o.city.en}><h5>{t(o.city, l).split(/[،,]/)[0]}</h5>{o.email && <a href={`mailto:${o.email}`}>{o.email}</a>}
              <p className={s.loc}>{t(o.address, l)}</p></div>
          ))}
        </div>
        <div className={s.bot}><span>{t(c.copyright, l)}</span></div>
      </div>
    </footer>
  );
}
