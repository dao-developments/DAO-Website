/* The FAQ page's content (content/faq.json) and its structured data, both from the same text. */
import type { Locale, Text } from './i18n';
import FAQ from '../../content/faq.json';

export type FaqItem = { q: Text; a: Text; photo?: string };
export type FaqPhoto = { src: string; credit: Text };
export const faq = { ...FAQ, items: FAQ.items as FaqItem[], photos: FAQ.photos as Record<string, FaqPhoto> };

/** the languages the FAQ is published in: English, and Arabic once its translation is approved */
export const faqLocales: Locale[] = FAQ.arReady ? ['en', 'ar'] : ['en'];

/** FAQPage data, as the old page carried */
export const faqLD = (l: Locale) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l,
  mainEntity: faq.items.map(i => ({ '@type': 'Question', name: i.q[l], acceptedAnswer: { '@type': 'Answer', text: i.a[l] } })),
});
