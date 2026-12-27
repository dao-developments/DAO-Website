/* One page per project, at a real URL (/en/work/al-rajhi-mosque): the prototype's project view (reference/app.js
   V.project), case studies included (content/cases.json). Every project has a page, as in the prototype. */
import { loadCms, published, tx } from '@/lib/cms';
import { alt, workDesc } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import { projectLD } from '@/lib/seo';
import type { Metadata } from 'next';
import '@/styles/awards.css';
import { notFound } from 'next/navigation';
import { isLocale, locales, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { getWork, pN, wImg } from '@/lib/work';
import { projectHTML } from '@/lib/projectHtml';
import { LB } from '@/lib/lightbox';
import Footer from '@/components/site/Footer';
import ProjectMotion from '@/components/pages/work/ProjectMotion';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/work/Project.module.css';

export const generateStaticParams = async () => { const c = await published(); return locales.flatMap(locale => c.work.p.map(p => ({ locale, slug: p.s }))); };

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  await loadCms();
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const w = getWork(locale), p = w.by[slug];
  if (!p) return {};
  const img = wImg(p);
  return { title: pN(w, p), ...(workDesc(locale, slug) ? { description: workDesc(locale, slug) } : {}), alternates: alt(locale as Locale, `/work/${slug}`), ...oldMeta(locale as Locale, `/work/${slug}`, { image: img }) };
}


export default async function ProjectPage({ params }: P) {
  await loadCms();
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale, w = getWork(l);
  if (!w.by[slug]) notFound();
  const r = projectHTML(w, l, slug);
  return (
    <>
      <JsonLd data={projectLD(l, w.by[slug], pN(w, w.by[slug]))} />
      <JsonLd data={crumbs(l, [[tx('Projects', 'المشاريع', l), '/work'], [pN(w, w.by[slug]), `/work/${slug}`]])} />
      <ProjectMotion className={`${base.v} ${s.v}`} imgs={r.imgs} isCase={r.isCase} ar={l === 'ar'}>
        <div id="prW" dangerouslySetInnerHTML={{ __html: r.html }} />
        <div dangerouslySetInnerHTML={{ __html: LB }} />
      </ProjectMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
