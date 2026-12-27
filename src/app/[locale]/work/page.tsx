/* Our work: the projects explorer (prototype view "projects"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { workData } from '@/lib/work';
import Footer from '@/components/site/Footer';
import WorkMotion from '@/components/pages/work/WorkMotion';
import WorkMarkup from '@/components/pages/work/WorkMarkup';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/work/Work.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Projects', 'المشاريع', locale as Locale), alternates: alt(locale as Locale, '/work'), ...pageMeta(locale as Locale, '/work'), ...oldMeta(locale as Locale, '/work') };
}

export default async function WorkPage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale, d = workData(l);
  return (
    <>
      <WorkMotion className={`${base.v} ${s.v}`} d={d}><WorkMarkup l={l} d={d} /></WorkMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
