/* Contact (prototype view "contact"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import { officesLD } from '@/lib/seo';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { socHTML, officesHTML, officeOptions } from '@/lib/careers';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import ContactMarkup from '@/components/pages/insights/ContactMarkup';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Contact', 'تواصل معنا', locale as Locale), alternates: alt(locale as Locale, '/contact'), ...pageMeta(locale as Locale, '/contact'), ...oldMeta(locale as Locale, '/contact') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, I = { l, ar: l === 'ar' };
  const opts = officeOptions(I).map(([n, k]) => `<option value="${k}">${n}</option>`).join('');
  return (
    <>
      <JsonLd data={officesLD()} />
      <JsonLd data={crumbs(l, [[tx('Contact', 'تواصل معنا', I.l), '/contact']])} />
      <InsightsMotion className={`${base.v} ${s.v}`} kind="contact" ar={I.ar}><ContactMarkup l={l} soc={socHTML()} offices={officesHTML(I)} options={opts} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
