/* Careers (prototype view "careers"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { careersHTML, genHTML } from '@/lib/careers';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import CareersMarkup from '@/components/pages/insights/CareersMarkup';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Careers', 'الوظائف', locale as Locale), alternates: alt(locale as Locale, '/careers'), ...pageMeta(locale as Locale, '/careers'), ...oldMeta(locale as Locale, '/careers') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, I = { l, ar: l === 'ar' };
  const r = careersHTML(I);
  return (
    <>
      <InsightsMotion className={`${base.v} ${s.v}`} kind="careers" ar={I.ar}><CareersMarkup l={l} meta={r.meta} body={r.body} /><div id="jbOv" className="jb-ov" dangerouslySetInnerHTML={{ __html: genHTML(I) }} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
