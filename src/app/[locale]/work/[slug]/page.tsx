/* One page per project, at a real URL (/en/work/al-rajhi-mosque). Prototype reference: V.project in reference/app.js. */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { getProject, getProjects } from '@/lib/content';
import { isLocale, locales, t, type Locale } from '@/lib/i18n';
import FocusImage from '@/components/ui/FocusImage';
import Chevron from '@/components/ui/Chevron';
import s from './project.module.css';

export const dynamicParams = false;
export const generateStaticParams = () => locales.flatMap(locale => getProjects().filter(p => p.images.length).map(p => ({ locale, slug: p.slug })));

type P = { params: Promise<{ locale: string; slug: string }> };
export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params; const p = getProject(slug); if (!p || !isLocale(locale)) return {};
  return { title: t(p.name, locale), description: (t(p.lead, locale) || t(p.body, locale)).slice(0, 160), alternates: { canonical: `/${locale}/work/${slug}`, languages: { en: `/en/work/${slug}`, ar: `/ar/work/${slug}` } },
    openGraph: { images: p.images[0] ? [p.images[0]] : [] } };
}

export default async function ProjectPage({ params }: P) {
  const { locale, slug } = await params; const p = getProject(slug);
  if (!p || !isLocale(locale)) notFound();
  const l = locale as Locale;
  const facts: [string, string][] = l === 'ar' && p.arFacts.length ? p.arFacts : Object.entries(p.facts);
  const body = t(p.body, l) || t(p.body, 'en');
  return (
    <main>
      <section className={s.hero}>
        {p.images[0] && <FocusImage src={p.images[0]} alt={t(p.name, l)} priority sizes="100vw" />}
        <div className={s.ht}><Link href={`/${l}/work`} className={s.back} prefetch={false}><Chevron dir="back" />{l === 'ar' ? 'أعمالنا' : 'Our work'}</Link><h1>{t(p.name, l)}</h1></div>
      </section>
      {(facts.length > 0 || body || t(p.lead, l)) && <section className={s.story}>
        <dl className={s.facts}>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        <div className={s.copy}>{t(p.lead, l) && <p className={s.lead}>{t(p.lead, l)}</p>}{body.split('\n\n').filter(Boolean).map((x, i) => <p key={i}>{x}</p>)}</div>
      </section>}
      {p.images.length > 1 && (
        <section className={s.gal}>{p.images.slice(1).map(src => <div key={src} className={s.gi}><FocusImage src={src} alt={t(p.name, l)} sizes="(max-width: 900px) 100vw, 50vw" /></div>)}</section>
      )}
    </main>
  );
}
