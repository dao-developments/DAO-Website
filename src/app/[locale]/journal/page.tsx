/* News (prototype view "journal"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { getIns, journalHTML } from '@/lib/insights';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import JournalMarkup from '@/components/pages/insights/JournalMarkup';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('News', 'الأخبار', locale as Locale), alternates: alt(locale as Locale, '/journal'), ...pageMeta(locale as Locale, '/journal'), ...oldMeta(locale as Locale, '/journal') };
}

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, I = { l, ar: l === 'ar' };
  const r = journalHTML(getIns(l));
  return (
    <>
      <InsightsMotion className={`${base.v} ${s.v}`} kind="journal" ar={I.ar}><JournalMarkup l={l} meta={r.meta} body={r.body} /></InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
