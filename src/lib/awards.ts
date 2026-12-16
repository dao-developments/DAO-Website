/* Awards & Recognition: the old site's list (content/awards.json), newest first, grouped by year. */
import RAW from '../../content/awards.json';
import { t, type Locale, type Text } from './i18n';

type Award = { year: string; old: string; title: Text; by: Text };
const A = RAW as unknown as { intro: Text; items: Award[] };
export const AWARDS = A.items;

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
export const awardsHTML = (l: Locale) => {
  const ar = l === 'ar', yrs = [...new Set(AWARDS.map(a => a.year))];
  const meta = `<b>${AWARDS.length}</b> ${ar ? 'جائزة' : 'awards'} · ${yrs[yrs.length - 1]} – ${yrs[0]}`;
  const body = `<section class="in-ar aw-ar">${yrs.map(y => `<div class="in-yr" data-y="${y}" data-in><h2 class="yr">${y}</h2><ul class="aw-l">${AWARDS.filter(a => a.year === y).map(a =>
    `<li><h3>${esc(t(a.title, l))}</h3><p><small>${ar ? 'الجهة المانحة' : 'Recognized by'}</small>${esc(t(a.by, l))}</p></li>`).join('')}</ul></div>`).join('')}</section>`;
  return { intro: t(A.intro, l), meta, body };
};
