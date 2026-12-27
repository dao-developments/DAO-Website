/* Expertise (prototype view "expertise"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import ExpertiseMotion from '@/components/pages/expertise/ExpertiseMotion';
import ExpertiseMarkup from '@/components/pages/expertise/ExpertiseMarkup';
import s from '@/components/pages/expertise/Expertise.module.css';
import base from '@/components/pages/Base.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Expertise', 'الخبرات', locale as Locale), alternates: alt(locale as Locale, '/expertise'), ...pageMeta(locale as Locale, '/expertise'), ...oldMeta(locale as Locale, '/expertise') };
}

export default async function ExpertisePage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return (
    <>
      <ExpertiseMotion className={`${base.v} ${s.v}`}><ExpertiseMarkup l={l} /></ExpertiseMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
