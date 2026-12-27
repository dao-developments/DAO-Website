/* Search and sharing tags exactly as the old site showed them (client, 24 Dec 2026: keep every search, sharing and
   marketing text as on the old site). content/seo.json "old" holds, for each new page, the old matching page's title,
   description and Open Graph text, read from the live old sites. A page the old site had no description for gets none;
   a page the old site never had gets only its title and picture. */
import type { Metadata } from 'next';
import type { Locale } from './i18n';
import SEO from '../../content/seo.json';

type Old = { t?: string; d?: string; ot?: string; od?: string; oi?: string; type?: string };
const OLD = (SEO as unknown as { old: Record<string, Old> }).old;

const SITE_NAME = { en: 'Dar Al Omran - Rasem Badran', ar: 'دار العمران - راسم بدران' };

/** title, description, Open Graph and X tags for /<l><path>; image: the page's own photo, used when the old page's picture was not copied */
export const oldMeta = (l: Locale, path: string, o: { image?: string } = {}): Metadata => {
  const url = `/${l}${path}`, e = OLD[url];
  /* a page the old site had in the other language only (most Arabic projects) takes that page's old picture */
  const img = e?.oi || o.image || OLD[`/${l === 'ar' ? 'en' : 'ar'}${path}`]?.oi;
  return {
    ...(e?.t ? { title: { absolute: e.t } } : {}),
    description: e?.d ?? null,
    openGraph: {
      type: e?.type === 'article' ? 'article' : 'website', url, siteName: SITE_NAME[l], locale: l === 'ar' ? 'ar_AR' : 'en_US',
      ...(e?.ot ? { title: e.ot } : {}), ...(e?.od ? { description: e.od } : {}), ...(img ? { images: [img] } : {}),
    },
    twitter: { card: 'summary_large_image' },
  };
};
