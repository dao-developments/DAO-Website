/* School of Thought (prototype view "school-of-thought"). */
import { loadCms, tx } from '@/lib/cms';
import { alt, pageMeta } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import type { Metadata } from 'next';
import { isLocale, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import Footer from '@/components/site/Footer';
import SotMotion from '@/components/pages/sot/SotMotion';
import SotMarkup from '@/components/pages/sot/SotMarkup';
import s from '@/components/pages/sot/Sot.module.css';
import base from '@/components/pages/Base.module.css';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  await loadCms();
  const { locale } = await params;
  return { title: tx('School of Thought', 'مدرستنا الفكرية', locale as Locale), alternates: alt(locale as Locale, '/school-of-thought'), ...pageMeta(locale as Locale, '/school-of-thought'), ...oldMeta(locale as Locale, '/school-of-thought') };
}

export default async function SotPage({ params }: { params: Promise<{ locale: string }> }) {
  await loadCms();
  const { locale } = await params;
  const l = (isLocale(locale) ? locale : 'en') as Locale;
  return (
    <>
      <SotMotion className={`${base.v} ${s.v}`}><SotMarkup l={l} /></SotMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
