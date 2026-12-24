import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { getWork } from '@/lib/work';
import { getIns } from '@/lib/insights';
import { JOBS } from '@/lib/careers';
import { faqLocales } from '@/lib/faq';
const BASE = 'https://www.dao-badran.com';
const PAGES = ['', 'about', 'school-of-thought', 'rasem-badran', 'expertise', 'people', 'work', 'journal', 'blogs', 'publications', 'awards', 'careers', 'contact'];
/* each page lists its English and Arabic versions (hreflang); a post only where both exist */
const langs = (p: string, both = true) => (both ? { languages: { en: `${BASE}/en${p}`, ar: `${BASE}/ar${p}`, 'x-default': `${BASE}/en${p}` } } : {});
export default function sitemap(): MetadataRoute.Sitemap {
  const both = new Set(getIns('en').all.map(x => x.s).filter(s => getIns('ar').by[s]));
  return locales.flatMap(l => [
    ...PAGES.map(p => ({ url: `${BASE}/${l}${p ? '/' + p : ''}`, changeFrequency: 'monthly' as const, priority: p ? .8 : 1, alternates: langs(p ? '/' + p : '') })),
    ...(faqLocales.includes(l) ? [{ url: `${BASE}/${l}/faq`, changeFrequency: 'monthly' as const, priority: .8, alternates: langs('/faq', faqLocales.length > 1) }] : []),
    ...getWork(l).p.map(p => ({ url: `${BASE}/${l}/work/${p.s}`, changeFrequency: 'yearly' as const, priority: .7, alternates: langs(`/work/${p.s}`) })),
    ...getIns(l).all.map(x => ({ url: `${BASE}/${l}/post/${x.s}`, lastModified: x.d, changeFrequency: 'yearly' as const, priority: .6, alternates: langs(`/post/${x.s}`, both.has(x.s)) })),
    ...JOBS.map(j => ({ url: `${BASE}/${l}/careers/${j.s}`, lastModified: j.d, changeFrequency: 'weekly' as const, priority: .5, alternates: langs(`/careers/${j.s}`) })),
  ]);
}
