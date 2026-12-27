/* One open role (prototype view "job"). */
import { loadCms, published, tx } from '@/lib/cms';
import { alt } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import { jobLD } from '@/lib/seo';
import type { Metadata } from 'next';
import { movedOr404 } from '@/lib/moved';
import { notFound } from 'next/navigation';
import { isLocale, locales, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { jobBy, jobHTML, jMail } from '@/lib/careers';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

export const generateStaticParams = async () => { const c = await published(); return locales.flatMap(locale => c.careers.jobs.map(j => ({ locale, slug: j.s }))); };

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  await loadCms();
  const { slug } = await params;
  const j = jobBy(slug);
  return j ? { title: `${j.t} · ${(await params).locale === 'ar' ? 'الوظائف' : 'Careers'}`, alternates: alt((await params).locale as Locale, `/careers/${slug}`), ...oldMeta((await params).locale as Locale, `/careers/${slug}`) } : {};
}

export default async function JobPage({ params }: P) {
  await loadCms();
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const j = jobBy(slug) ?? movedOr404(locale, 'careers', slug);
  const l = locale as Locale, I = { l, ar: l === 'ar' };
  return (
    <>
      <JsonLd data={jobLD(l, j)} />
      <JsonLd data={crumbs(l, [[tx('Careers', 'الوظائف', I.l), '/careers'], [j.t, `/careers/${slug}`]])} />
      <InsightsMotion className={`${base.v} ${s.v}`} kind="job" ar={I.ar} jobMail={jMail(j)}>
        <div id="jdW" dangerouslySetInnerHTML={{ __html: jobHTML(I, j) }} />
      </InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
