/* One page per project, at a real URL (/en/work/al-rajhi-mosque): the prototype's project view (reference/app.js
   V.project), case studies included (content/cases.json). Every project has a page, as in the prototype. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { isLocale, locales, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { getWork, pN, wImg } from '@/lib/work';
import { projectHTML } from '@/lib/projectHtml';
import Footer from '@/components/site/Footer';
import ProjectMotion from '@/components/pages/work/ProjectMotion';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/work/Project.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap(locale => getWork(locale).p.map(p => ({ locale, slug: p.s })));

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const w = getWork(locale), p = w.by[slug];
  if (!p) return {};
  const img = wImg(p);
  return { title: pN(w, p), alternates: { canonical: `/${locale}/work/${slug}`, languages: { en: `/en/work/${slug}`, ar: `/ar/work/${slug}` } }, openGraph: { images: img ? [img] : [] } };
}

/* the prototype's lightbox (#lb) */
const LB = `<div class="lb" id="lb" aria-hidden="true"><img id="lbI" alt=""><button class="lb-x" id="lbX">Close <span>×</span></button><button class="lb-p" id="lbP" aria-label="Previous"><i class="chv l"></i></button><button class="lb-n" id="lbN" aria-label="Next"><i class="chv"></i></button><span class="lb-c" id="lbC"></span></div>`;

export default async function ProjectPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale, w = getWork(l);
  if (!w.by[slug]) notFound();
  const r = projectHTML(w, l, slug);
  return (
    <>
      <ProjectMotion className={`${base.v} ${s.v}`} imgs={r.imgs} isCase={r.isCase} ar={l === 'ar'}>
        <div id="prW" dangerouslySetInnerHTML={{ __html: r.html }} />
        <div dangerouslySetInnerHTML={{ __html: LB }} />
      </ProjectMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
