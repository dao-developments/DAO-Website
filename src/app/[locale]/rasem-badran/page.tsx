/* Leadership (prototype view "rasem-badran"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import LeadershipMotion from '@/components/pages/leadership/LeadershipMotion';
import LeadershipMarkup from '@/components/pages/leadership/LeadershipMarkup';
import s from '@/components/pages/leadership/Leadership.module.css';
import base from '@/components/pages/Base.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Leadership', 'القيادة', locale as Locale), alternates: alt(locale as Locale, '/rasem-badran'), ...pageMeta(locale as Locale, '/rasem-badran'), ...oldMeta(locale as Locale, '/rasem-badran') };
}

export default async function LeadershipPage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return (
    <>
      <LeadershipMotion className={`${base.v} ${s.v}`}><LeadershipMarkup l={l} /></LeadershipMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
