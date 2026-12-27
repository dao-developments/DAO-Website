/* 10. Footer, "Let's build what endures.": a copy of the prototype's #ft (reference/index.html, the home version).
   On the home page it is a layer of the Offices section: the circle that opens from Riyadh opens onto this element,
   so the photo is never copied and the two can never misalign. Its words show once the circle is fully open
   ([data-open] on the layer, set by OfficesMotion). Wording as the prototype (content/strings.json, "#ft"). */
import { pic, tx } from '@/lib/cms';
import Image from 'next/image';
import { t, type Locale } from '@/lib/i18n';
import { faqLocales } from '@/lib/faq';
import type { Home } from '@/lib/content';
import Html from '@/components/ui/Html';
import { Credit } from '@/components/ui/CreditLink';
import s from './Footer.module.css';

/* city, Arabic, email, address EN, address AR, mobile (Dr Sami's Jordan number, client 21 Dec; Baghdad uses Amman's contacts) */
const OFF: [string, string, string, string, string, string?][] = [
  ['Riyadh', 'الرياض', 'dao-saudia@daralomran.com.sa', 'Abu Bakr Arrazi Street, Kattan Plaza, P.O.Box 8187, Riyadh 11482, Saudi Arabia', 'شارع أبو بكر الرازي، كتان بلازا، ص.ب 8187، الرياض 11482، المملكة العربية السعودية'],
  ['Amman', 'عمّان', 'dao-amman@dao-badran.com', 'Al-Baradah St., Amman, Jordan', '(29) شارع إبراهيم الخالدي، عمّان، الأردن', '+962 795538725'],
  ['Baghdad', 'بغداد', 'dao-amman@dao-badran.com', '(18) 42 St. Karrada, Baghdad, Iraq', '(18) شارع 42، الكرادة، بغداد، العراق', '+962 795538725'],
];

/* the photo is held at its top edge (client, 16 Dec: show it in full): the whole building and sky stay in view on any
   screen, and only the ground under the office details is trimmed when the screen is wider than the photo */
/* compact: every page but home ends on a short band with the links only (the prototype's body:not(.is-home) #ft) */
export default function Footer({ c, l, compact }: { c: Home['footer']; l: Locale; compact?: boolean }) {
  const ar = l === 'ar';
  const T = (en: string, a: string) => tx(en, a, l), one = (s: string) => tx(s, s, l);
  const href = (p: string) => `/${l}/${p}`;
  return (
    <footer className={`${s.ft} ${compact ? s.compact : ''}`} data-navw>
      {!compact && <div className={s.bg}><Image src={c.image} alt="" fill sizes="100vw" unoptimized style={{ objectFit: 'cover', objectPosition: '0% 0%' }} /></div>}
      {!compact && <div className={s.cap}><Credit en={c.credit.en} text={t(c.credit, l)} l={l} /></div>}
      <div className={s.in} data-ftin>
        {!compact && <Html as="div" html={t(c.title, l)} className={s.big} />}
        <div className={s.g}>
          <div><Image src={pic(ar ? '/img/logo-w-ar.png' : '/img/logo-w-en.png')} alt={T('Dar Al Omran · Rasem Badran', 'دار العمران · راسم بدران')} width={547} height={220} className={s.logo} />
            {/* the Contact us button was removed (client, 21 Dec): each branch has its own small Contact link */}</div>
          {/* each branch links to the Contact page with that office chosen in the form (client, 21 Dec) */}
          {OFF.map((o, k) => (
            <div key={o[0]}><h5>{T(o[0], o[1])}</h5><a href={`mailto:${one(o[2])}`}>{one(o[2])}</a>
              {o[5] && <><br /><a href={`tel:+${one(o[5]).replace(/\D/g, '')}`} dir="ltr">{one(o[5])}</a></>}
              <p className={s.loc}>{T(o[3], o[4])}</p>
              <a className={s.ofc} href={`${href('contact')}?office=${k}`}>{T(`Contact ${o[0]}`, `تواصل مع ${o[1]}`)} <i /></a></div>
          ))}
          <div><h5>{T('Explore', 'استكشف')}</h5>
            <a href={href('about')}>{T('Studio', 'من نحن')}</a> · <a href={href('work')}>{T('Projects', 'المشاريع')}</a><br />
            <a href={href('journal')}>{T('Journal', 'الأخبار')}</a> · <a href={href('careers')}>{T('Careers', 'الوظائف')}</a><br />
            {/* client, 17 Dec */}
            <a href={href('publications')}>{T('Publications', 'المنشورات')}</a> ·{' '}
            {/* client, 24 Dec; the English page until the Arabic translation is approved (content/faq.json) */}
            <a href={faqLocales().includes(l) ? href('faq') : '/en/faq'}>{T('FAQ', 'الأسئلة الشائعة')}</a></div>
        </div>
        <div className={s.bot}><span>{t(c.copyright, l)}</span><span>{one('ISO 9001 · 14001 · 27001 · 45001 · ENR Top 225')}</span></div>
      </div>
    </footer>
  );
}
