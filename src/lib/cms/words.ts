/* Texts that sit in the page's code. Each is found by its own original wording, so nothing in a page needs a name.
   In the editor a text shows without HTML: *stars* are the orange (or emphasised) words, **double stars** bold, a new line is
   a line break. A text with other markup is offered piece by piece, one entry per phrase. */
import { html, like, pieces, plain } from './plain.mjs';
export type Words = Record<string, string>;
export type Entry = { key: string; keyAr?: string; en?: string; ar?: string };
const REC = process.env.CMS_RECORD ? ((globalThis as unknown as { __cmsRec?: Map<string, object> }).__cmsRec ??= new Map()) : null;
export const recorded = () => REC;
export const lookup = {
  collect(w: Record<'en' | 'ar', Words>, x: Entry) {
    if (x.key && x.en !== undefined && x.en !== x.key) w.en[x.key] = x.en;
    const k = x.keyAr ?? x.key; if (k && x.ar !== undefined && x.ar !== k) w.ar[k] = x.ar;
  },
  get(w: Words, text: string, en: string, ar: string): string {
    if (REC) REC.set('t' + en + '\u0000' + ar, { en, ar });
    if (!text || !Object.keys(w).length) return text;
    const p = plain(text); if (p !== null) return p in w ? like(text, w[p]) : text;
    return pieces(text).map((s, i) => { if (i % 2) return s; const k = s.replace(/&amp;/g, '&').trim(); return k && k in w ? s.replace(s.trim(), () => html(w[k])) : s; }).join('');
  },
  photo(path: string) { if (REC) REC.set('p' + path, { path }); },
};
