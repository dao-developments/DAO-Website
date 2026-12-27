import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { makeWork } from '@/lib/work';
import { makeIns } from '@/lib/insights';
import { published } from '@/lib/cms';
import { faqLocales } from '@/lib/faq';

export const revalidate = false;
const BASE = 'https://www.dao-badran.com';
const PAGES = ['', 'about', 'school-of-thought', 'rasem-badran', 'expertise', 'people', 'work', 'journal', 'blogs', 'publications', 'awards', 'careers', 'contact'];
/* each page lists its English and Arabic versions (hreflang); a post only where both exist */
const langs = (p: string, both = true) => (both ? { languages: { en: `${BASE}/en${p}`, ar: `${BASE}/ar${p}`, 'x-default': `${BASE}/en${p}` } } : {});
export const dynamic = 'force-dynamic';
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const c = await published(), ins = { en: makeIns('en', c.insights as never), ar: makeIns('ar', c.insights as never) };
  const faqL = faqLocales(c.faq), both = new Set(ins.en.all.map(x => x.s).filter(s => ins.ar.by[s]));
  return locales.flatMap(l => [
    ...PAGES.map(p => ({ url: `${BASE}/${l}${p ? '/' + p : ''}`, changeFrequency: 'monthly' as const, priority: p ? .8 : 1, alternates: langs(p ? '/' + p : '') })),
    ...(faqL.includes(l) ? [{ url: `${BASE}/${l}/faq`, changeFrequency: 'monthly' as const, priority: .8, alternates: langs('/faq', faqL.length > 1) }] : []),
    ...makeWork(l, c).p.map(p => ({ url: `${BASE}/${l}/work/${p.s}`, changeFrequency: 'yearly' as const, priority: .7, alternates: langs(`/work/${p.s}`) })),
    ...ins[l].all.map(x => ({ url: `${BASE}/${l}/post/${x.s}`, lastModified: x.d, changeFrequency: 'yearly' as const, priority: .6, alternates: langs(`/post/${x.s}`, both.has(x.s)) })),
    ...c.careers.jobs.map(j => ({ url: `${BASE}/${l}/careers/${j.s}`, lastModified: j.d, changeFrequency: 'weekly' as const, priority: .5, alternates: langs(`/careers/${j.s}`) })),
  ]);
}
