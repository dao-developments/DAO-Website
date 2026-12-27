/* The FAQ page's content (content/faq.json, or "FAQ" in the editor) and its structured data, both from the same text. */
import type { Locale, Text } from './i18n';
import { cms } from './cms';

export type FaqItem = { q: Text; a: Text; photo?: string };
export type FaqPhoto = { src: string; credit: Text };
type Faq = { arReady: boolean; title: Text; description: Text; share: string; heading: Text; intro: Text; items: FaqItem[]; photos: Record<string, FaqPhoto> };
export const getFaq = () => cms().faq as unknown as Faq;

/** the languages the FAQ is published in: English, and Arabic once its translation is approved */
export const faqLocales = (f: { arReady: boolean } = getFaq()): Locale[] => (f.arReady ? ['en', 'ar'] : ['en']);

/** FAQPage data, as the old page carried */
export const faqLD = (l: Locale) => ({
  '@context': 'https://schema.org', '@type': 'FAQPage', inLanguage: l,
  mainEntity: getFaq().items.map(i => ({ '@type': 'Question', name: i.q[l], acceptedAnswer: { '@type': 'Answer', text: i.a[l] } })),
});
