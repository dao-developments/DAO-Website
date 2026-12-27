/* Numbers for the page copy that only click-to-edit reads (see editmap.ts). A text carries its number as characters from Unicode's
   private area, a photo as the end of its address. */
export const NUMBERED = 'x-dao-numbered';
const A = '\uE000', Z = '\uE001', D = 0xE010, RE = /\uE000([\uE010-\uE019]+)\uE001/g;
export const mark = (n: number) => A + [...String(n)].map(d => String.fromCharCode(D + +d)).join('') + Z;
export const marksIn = (s: string) => [...s.matchAll(RE)].map(m => +[...m[1]].map(c => c.charCodeAt(0) - D).join(''));
export const noMarks = (s: string) => s.replace(RE, '');
export const photoMark = (n: number) => `#dao-${n}-`;
export const photoMarksIn = (html: string) => [...new Set([...html.matchAll(/(?:#|%23)dao-(\d+)-/g)].map(m => +m[1]))];
/** a page's address, if it can be one */
export const pagePath = (p: string) => (/^\/(en|ar)(\/[\w\-/]*)?$/.test(p) ? p.replace(/\/$/, '') : '/en');
