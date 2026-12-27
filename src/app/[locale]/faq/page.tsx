/* Frequently Asked Questions: the old site's page (dao-badran.com/faq), which redirects here. Linked from the footer.
   Its title, description, sharing picture and FAQ data are the old page's (content/faq.json). */
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import '@/styles/faq.css';
import { loadCms, tx } from '@/lib/cms';
import { alt } from '@/lib/seo';
import { isLocale, t, type Locale } from '@/lib/i18n';
import { getFaq, faqLD, faqLocales } from '@/lib/faq';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import FaqMarkup from '@/components/pages/insights/FaqMarkup';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

const name = { en: 'FAQ', ar: 'الأسئلة الشائعة' };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const faq = getFaq(), l = (await params).locale as Locale, description = t(faq.description, l), images = [faq.share];
  return {
    title: { absolute: t(faq.title, l) }, description, alternates: alt(l, '/faq', faq.arReady ? undefined : 'en'),
    openGraph: { type: 'article', title: t(name, l), description, url: `/${l}/faq`, siteName: l === 'ar' ? 'دار العمران - راسم بدران' : 'Dar Al Omran - Rasem Badran', locale: l === 'ar' ? 'ar_SA' : 'en_US', images },
    twitter: { card: 'summary_large_image', site: '@dar_al_omran', title: t(name, l), description, images },
  };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  /* the Arabic draft shows on a development server only, until it is approved */
  if (!faqLocales().includes(l) && process.env.NODE_ENV === 'production') redirect('/en/faq');
  return (
    <>
      <JsonLd data={faqLD(l)} />
      <JsonLd data={crumbs(l, [[tx(name.en, name.ar, l), '/faq']])} />
      <InsightsMotion className={`${base.v} ${s.v}`} kind="faq" ar={l === 'ar'}><FaqMarkup l={l} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
