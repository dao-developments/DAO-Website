import { alt } from '@/lib/seo';
import type { Locale } from '@/lib/i18n';
import type { Metadata, Viewport } from 'next';
import { notFound } from 'next/navigation';
import { heading, body, arabic } from '@/fonts';
import { dir, isLocale, locales } from '@/lib/i18n';
import SmoothScroll from '@/components/motion/SmoothScroll';
import Header from '@/components/site/Header';
import Preloader from '@/components/site/Preloader';
import Curtain from '@/components/site/Curtain';
import OpticalEdge from '@/components/ui/OpticalEdge';
import '@/styles/globals.css';

export const generateStaticParams = () => locales.map(locale => ({ locale }));
export const dynamicParams = false;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const ar = locale === 'ar';
  return {
    metadataBase: new URL('https://www.dao-badran.com'),
    /* as the old site wrote its titles ("<page> - Dar Al Omran - Rasem Badran"); no site-wide description, as the old site had none */
    title: { default: ar ? 'دار العمران - راسم بدران' : 'Dar Al Omran - Rasem Badran', template: ar ? '%s - دار العمران - راسم بدران' : '%s - Dar Al Omran - Rasem Badran' },
    alternates: alt(locale as Locale, ''),
  };
}
export const viewport: Viewport = { themeColor: '#231d14' };

export default async function LocaleLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html suppressHydrationWarning lang={locale} dir={dir(locale)} className={`${heading.variable} ${body.variable} ${arabic.variable}`}>
      <body>
        <Preloader />
        <SmoothScroll>
          <Header locale={locale} />
          {children}
          <Curtain />
          <OpticalEdge />
        </SmoothScroll>
      </body>
    </html>
  );
}
