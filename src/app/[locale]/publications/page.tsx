/* Publications (prototype view "publications"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { getIns, pubsHTML } from '@/lib/insights';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import PublicationsMarkup from '@/components/pages/insights/PublicationsMarkup';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Publications', 'المنشورات', locale as Locale), alternates: alt(locale as Locale, '/publications'), ...pageMeta(locale as Locale, '/publications'), ...oldMeta(locale as Locale, '/publications') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, I = { l, ar: l === 'ar' };
  const body = pubsHTML(getIns(l));
  return (
    <>
      <InsightsMotion className={`${base.v} ${s.v}`} kind="publications" ar={I.ar}><PublicationsMarkup l={l} body={body} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
