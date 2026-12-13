import type { MetadataRoute } from 'next';
import { locales } from '@/lib/i18n';
import { getWork } from '@/lib/work';
import { getIns } from '@/lib/insights';
import { JOBS } from '@/lib/careers';
const BASE = 'https://www.dao-badran.com';
const PAGES = ['', 'about', 'expertise', 'rasem-badran', 'school-of-thought', 'people', 'work', 'journal', 'blogs', 'publications', 'careers', 'contact'];
export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap(l => [
    ...PAGES.map(p => ({ url: `${BASE}/${l}${p ? '/' + p : ''}`, changeFrequency: 'monthly' as const, priority: p ? .8 : 1 })),
    ...getWork(l).p.map(p => ({ url: `${BASE}/${l}/work/${p.s}`, changeFrequency: 'yearly' as const, priority: .7 })),
    ...getIns(l).all.map(x => ({ url: `${BASE}/${l}/post/${x.s}`, lastModified: x.d, changeFrequency: 'yearly' as const, priority: .6 })),
    ...JOBS.map(j => ({ url: `${BASE}/${l}/careers/${j.s}`, lastModified: j.d, changeFrequency: 'weekly' as const, priority: .5 })),
  ]);
}
