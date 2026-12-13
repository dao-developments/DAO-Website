/* One open role (prototype view "job"). */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, locales, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { JOBS, jobBy, jobHTML, jMail } from '@/lib/careers';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap(locale => JOBS.map(j => ({ locale, slug: j.s })));

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { slug } = await params;
  const j = jobBy(slug);
  return j ? { title: `${j.t} · ${(await params).locale === 'ar' ? 'الوظائف' : 'Careers'}`, alternates: { languages: { en: `/en/careers/${slug}`, ar: `/ar/careers/${slug}` } } } : {};
}

export default async function JobPage({ params }: P) {
  const { locale, slug } = await params;
  const j = jobBy(slug);
  if (!isLocale(locale) || !j) notFound();
  const l = locale as Locale, I = { l, ar: l === 'ar' };
  return (
    <>
      <InsightsMotion className={`${base.v} ${s.v}`} kind="job" ar={I.ar} jobMail={jMail(j)}>
        <div id="jdW" dangerouslySetInnerHTML={{ __html: jobHTML(I, j) }} />
      </InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
