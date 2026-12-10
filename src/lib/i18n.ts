export const locales = ['en', 'ar'] as const;
export type Locale = (typeof locales)[number];
export type Text = { en: string; ar: string };

export const isLocale = (v: string): v is Locale => (locales as readonly string[]).includes(v);
export const dir = (l: Locale) => (l === 'ar' ? 'rtl' : 'ltr');
/** pick the string for the current language */
export const t = (x: Text | string | undefined, l: Locale): string => (x == null ? '' : typeof x === 'string' ? x : x[l] ?? x.en);
export const other = (l: Locale): Locale => (l === 'en' ? 'ar' : 'en');
