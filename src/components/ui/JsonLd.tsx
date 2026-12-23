/* Structured data for search engines (schema.org JSON-LD), rendered on the server. */
import { tx } from '@/lib/cms';
import type { Locale } from '@/lib/i18n';
import { SITE } from '@/lib/seo';

export default function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }} />;
}

/** breadcrumbs: Home, then each [name, path] (path without the language) */
export const crumbs = (l: Locale, trail: [string, string][]) => ({
  '@context': 'https://schema.org', '@type': 'BreadcrumbList',
  itemListElement: [[tx('Home', 'الرئيسية', l), ''] as [string, string], ...trail].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: `${SITE}/${l}${p}` })),
});
