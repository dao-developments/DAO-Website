/* Awards & Recognition: the old site's awards page (dao-badran.com/awards-recognition) and its 23 award pages,
   which redirect here (public/_redirects). Reached from "View all awards" under the home honours. */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import '@/styles/awards.css';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { awardsHTML } from '@/lib/awards';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import AwardsMarkup from '@/components/pages/insights/AwardsMarkup';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  const ar = locale === 'ar';
  return { title: tx('Awards & Recognition', 'الجوائز والتقدير', locale as Locale), description: awardsHTML(ar ? 'ar' : 'en').intro, alternates: alt(locale as Locale, '/awards'), ...pageMeta(locale as Locale, '/awards'), ...oldMeta(locale as Locale, '/awards') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, ar = l === 'ar';
  const r = awardsHTML(l);
  return (
    <>
      <JsonLd data={crumbs(l, [[tx('Awards & Recognition', 'الجوائز والتقدير', l), '/awards']])} />
      <InsightsMotion className={`${base.v} ${s.v}`} kind="awards" ar={ar}><AwardsMarkup l={l} intro={r.intro} meta={r.meta} body={r.body} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
