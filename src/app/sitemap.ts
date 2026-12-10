import type { MetadataRoute } from 'next';
import { getProjects } from '@/lib/content';
import { locales } from '@/lib/i18n';
const BASE = 'https://www.dao-badran.com';
export default function sitemap(): MetadataRoute.Sitemap {
  const pages = locales.map(l => ({ url: `${BASE}/${l}`, changeFrequency: 'monthly' as const, priority: 1 }));
  const work = getProjects().filter(p => p.images.length).flatMap(p => locales.map(l => ({ url: `${BASE}/${l}/work/${p.slug}`, changeFrequency: 'yearly' as const, priority: .7 })));
  return [...pages, ...work];
}
