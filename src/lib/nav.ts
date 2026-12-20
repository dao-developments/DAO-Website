/* Site navigation, copied from the prototype (reference/app.js: GROUPS, MENU, DDIMG).
   One place for every link, so Phase 2 pages only have to exist at these paths. */
import type { Text } from './i18n';

export type NavLink = { path: string; label: Text };
export type NavGroup = NavLink & { key: string; group: Text; tabs: (NavLink & { img: string })[] };

/* The prototype shows the dropdown labels in English on the Arabic site too; kept as is. */
const en = (s: string): Text => ({ en: s, ar: s });

/** header links, in order. A group with more than one tab gets a dropdown with a photo preview. */
export const NAV: (NavGroup | (NavLink & { key: string }))[] = [
  { key: 'about', path: 'about', label: { en: 'About', ar: 'من نحن' }, group: en('About'), tabs: [
    { path: 'about', label: en('Who we are'), img: '/img/dao-leadership-2026-menu.webp' },
    { path: 'school-of-thought', label: en('School of Thought'), img: '/img/gm-hq2.webp' },
    { path: 'rasem-badran', label: en('Leadership'), img: '/img/people/rasem-badran.webp' },
    { path: 'expertise', label: en('Expertise'), img: '/img/al-rajhi-mosque-4.webp' }, // after Leadership (client, 20 Dec)
    { path: 'people', label: en('People'), img: '/img/people/sami-al-sabbagh.webp' },
  ] },
  { key: 'work', path: 'work', label: { en: 'Work', ar: 'أعمالنا' }, group: en('Work'), tabs: [
    { path: 'work', label: en('Projects'), img: '/img/al-khandaq-1.webp' },
  ] },
  { key: 'insights', path: 'journal', label: { en: 'Insights', ar: 'رؤى' }, group: en('Insights'), tabs: [
    { path: 'journal', label: en('News'), img: '/img/cultural-walk-3.webp' },
    { path: 'blogs', label: en('Blogs'), img: '/img/az-zal-market-1.webp' },
    { path: 'publications', label: en('Publications'), img: '/img/royal-art-museum-5.webp' },
  ] },
  { key: 'careers', path: 'careers', label: { en: 'Careers', ar: 'الوظائف' } },
  { key: 'contact', path: 'contact', label: { en: 'Contact', ar: 'تواصل معنا' } },
];

/** the full-screen menu (phones), with its preview photo per entry */
export const MENU: { key: string; path: string; label: Text; img: string }[] = [
  { key: 'home', path: '', label: { en: 'Home', ar: 'الرئيسية' }, img: '/img/hero/ram-sunset-2048.webp' },
  { key: 'about', path: 'about', label: { en: 'About', ar: 'من نحن' }, img: '/img/royal-art-museum-2.webp' },
  { key: 'work', path: 'work', label: { en: 'Work', ar: 'أعمالنا' }, img: '/img/al-khandaq-1.webp' },
  { key: 'insights', path: 'journal', label: { en: 'Insights', ar: 'رؤى' }, img: '/img/cultural-walk-3.webp' },
  { key: 'careers', path: 'careers', label: { en: 'Careers', ar: 'الوظائف' }, img: '/img/royal-art-museum-3.webp' },
  { key: 'contact', path: 'contact', label: { en: 'Contact', ar: 'تواصل معنا' }, img: '/img/quba-1.webp' },
];

export const MENU_FOOT = {
  cities: { en: 'Riyadh · Amman · Baghdad', ar: 'الرياض · عمّان · بغداد' },
  line: { en: 'Architecture · Engineering · Planning · since 1979', ar: 'عمارة · هندسة · تخطيط · منذ 1979' },
};

export const isGroup = (n: (typeof NAV)[number]): n is NavGroup => 'tabs' in n;
