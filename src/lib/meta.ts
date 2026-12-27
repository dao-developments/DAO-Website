/* Search and sharing tags. They start exactly as the old site showed them (client, 24 Dec 2026: keep every search, sharing and
   marketing text as on the old site): content/seo.json "old", now the "Google and sharing" box of each page in the editor.
   A page the old site had no description for gets none; a page with no box yet gets its title, first words and picture. */
import type { Metadata } from 'next';
import type { Locale } from './i18n';
import { cms } from './cms';

const SITE_NAME = { en: 'Dar Al Omran - Rasem Badran', ar: 'دار العمران - راسم بدران' };

/** title, description, Open Graph and X tags for /<l><path>; image: the page's own photo, used when no sharing picture is set */
export const oldMeta = (l: Locale, path: string, o: { image?: string } = {}): Metadata => {
  const OLD = cms().seo, url = `/${l}${path}`, e = OLD[url];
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
