/* Transparent header. MOTION (BUILD-PLAN phase 1, step 1): hide after 48 px of scrolling down, show on scrolling up; dropdowns for About / Work / Insights. */
import Link from 'next/link';
import Image from 'next/image';
import { other, type Locale } from '@/lib/i18n';
import s from './Header.module.css';

const NAV: { href: string; en: string; ar: string }[] = [
  { href: 'about', en: 'About', ar: 'من نحن' },
  { href: 'work', en: 'Work', ar: 'أعمالنا' },
  { href: 'journal', en: 'Insights', ar: 'رؤى' },
  { href: 'careers', en: 'Careers', ar: 'الوظائف' },
  { href: 'contact', en: 'Contact', ar: 'تواصل معنا' },
];

export default function Header({ locale }: { locale: Locale }) {
  return (
    <header className={s.h}>
      <Link href={`/${locale}`} className={s.logo} aria-label={locale === 'ar' ? 'دار العمران، الرئيسية' : 'Dar Al Omran, home'}>
        <Image src={locale === 'ar' ? '/img/logo-w-ar.png' : '/img/logo-w-en.png'} alt="" width={547} height={220} priority />
      </Link>
      <nav className={s.nav} aria-label="Main">
        {NAV.map(n => <Link key={n.href} href={`/${locale}/${n.href}`} prefetch={false}>{n[locale]}</Link>)}
        <Link href={`/${other(locale)}`} className={s.lang} hrefLang={other(locale)}>{locale === 'ar' ? 'EN' : 'ع'}</Link>
      </nav>
    </header>
  );
}
