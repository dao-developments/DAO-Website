import EditHost from '@/components/edit/EditHost';
import { CALM } from '@/components/edit/calm';
import { editing } from '@/lib/cms/access';
import AlignText from '@/components/site/AlignText';
import CmsWords from '@/components/site/CmsWords';
import { browserWords } from '@/lib/cms/browser';
import { ahead, cms, loadCms } from '@/lib/cms';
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
import Analytics from '@/components/site/Analytics';
import '@/styles/globals.css';

/* a publish renews every page at once; this is only for a second copy of the site that did not hear of it */
export const revalidate = 600;
export const generateStaticParams = () => ahead(() => locales.map(locale => ({ locale })));
/* a project, article or job added in the editor gets its page on the first visit, without a new build */

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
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
  await loadCms();
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const changed = browserWords(locale), any = Object.keys(changed.words).length + Object.keys(changed.pics).length > 0;
  const edit = await editing();
  return (
    <html suppressHydrationWarning lang={locale} dir={dir(locale)} className={`${heading.variable} ${body.variable} ${arabic.variable}`}>
      <body>
        {edit && <script dangerouslySetInnerHTML={{ __html: CALM }} />}
        {any && <script id="cms-words" type="application/json" dangerouslySetInnerHTML={{ __html: JSON.stringify(changed).replace(/</g, '\\u003c') }} />}
        <Preloader />
        <SmoothScroll>
          <CmsWords value={changed}><Header locale={locale} /></CmsWords>
          {children}
          <Curtain />
          <OpticalEdge />
        </SmoothScroll>
        {Object.keys(cms().align[locale]).length > 0 && <AlignText value={cms().align[locale]} />}
        {/* no visitor counting while someone is editing */}
        {edit ? <EditHost /> : <Analytics locale={locale} />}
      </body>
    </html>
  );
}
