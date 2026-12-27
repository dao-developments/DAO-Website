/* Who we are (prototype view "studio"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import StudioMotion from '@/components/pages/about/StudioMotion';
import StudioMarkup from '@/components/pages/about/StudioMarkup';
import s from '@/components/pages/about/Studio.module.css';
import base from '@/components/pages/Base.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('Who we are', 'من نحن', locale as Locale), alternates: alt(locale as Locale, '/about'), ...pageMeta(locale as Locale, '/about'), ...oldMeta(locale as Locale, '/about') };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return (
    <>
      <StudioMotion className={`${base.v} ${s.v}`} ar={l === 'ar'}><StudioMarkup l={l} /></StudioMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
