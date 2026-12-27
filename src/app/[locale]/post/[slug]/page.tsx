/* One article (News or Blogs), at the live site's own address (/post/<slug>): the prototype's reader (view "post"). */
import { loadCms, published, tx } from '@/lib/cms';
import { alt } from '@/lib/seo';
import { oldMeta } from '@/lib/meta';
import JsonLd, { crumbs } from '@/components/ui/JsonLd';
import { articleLD } from '@/lib/seo';
import type { Metadata } from 'next';
import { movedOr404 } from '@/lib/moved';
import { notFound, redirect } from 'next/navigation';
import { isLocale, locales, type Locale } from '@/lib/i18n';
import { getHome } from '@/lib/content';
import { getIns, postHTML } from '@/lib/insights';
import { LB } from '@/lib/lightbox';
import Footer from '@/components/site/Footer';
import InsightsMotion from '@/components/pages/insights/InsightsMotion';
import base from '@/components/pages/Base.module.css';
import s from '@/components/pages/insights/Insights.module.css';

/* every article in both languages: one written in only one language sends the other to its News page, as the prototype did */
export const generateStaticParams = async () => { const { insights: I } = await published(), slugs = [...new Set([...I.en, ...I.ar].map(x => x.s))]; return locales.flatMap(locale => slugs.map(slug => ({ locale, slug }))); };

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  await loadCms();
  const { locale, slug } = await params;
  if (!isLocale(locale) || !getIns(locale).by[slug]) return {};
  const r = postHTML(getIns(locale), slug), other = locale === 'ar' ? 'en' : 'ar';
  return { title: r.title, ...oldMeta(locale, `/post/${slug}`, { image: r.img }),
    alternates: alt(locale, `/post/${slug}`, getIns(other).by[slug] ? undefined : locale) };
}

export default async function PostPage({ params }: P) {
  await loadCms();
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const l = locale as Locale, I = getIns(l);
  if (!I.by[slug] && !getIns(l === 'ar' ? 'en' : 'ar').by[slug]) movedOr404(l, 'post', slug);
  if (!I.by[slug]) redirect(`/${l}/journal`);
  const r = postHTML(I, slug), x = I.by[slug];
  return (
    <>
      <JsonLd data={articleLD(l, x)} />
      <JsonLd data={crumbs(l, [x.k === 'news' ? [tx('News', 'الأخبار', I.l), '/journal'] : [tx('Blogs', 'المدونة', I.l), '/blogs'], [x.t, `/post/${slug}`]])} />
      <InsightsMotion className={`${base.v} ${s.v}`} kind="post" ar={I.ar}>
        <div id="poW" style={x.al ? { textAlign: x.al as 'start' } : undefined} dangerouslySetInnerHTML={{ __html: r.html }} />
        <div dangerouslySetInnerHTML={{ __html: LB }} />
      </InsightsMotion>
      <Footer c={getHome().footer} l={l} compact />
    </>
  );
}
