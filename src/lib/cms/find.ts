/* Finds the element that shows a given text. Used for the alignment chosen in the editor (site) and for click-to-edit (editing
   only). Titles are split into words and lines for the motion, so an element is known by its whole text, spaces aside. */
export const bare = (s: string) => s.replace(/<[^>]*>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/[\s*\u200b-\u200f\u00a0]+/g, '');
const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|IFRAME|CANVAS|OPTION)$/i;
/** the innermost element with exactly each of these texts, all over the page; a line wrapped only to be animated counts as its heading or paragraph */
export function elementsFor(root: ParentNode, wanted: (bareText: string) => boolean): [HTMLElement, string][] {
  const out: [HTMLElement, string][] = [];
  const walk = (el: Element): string => {
    if (SKIP.test(el.tagName)) return '';
    let own = '', inside = false;
    for (const n of el.childNodes) {
      if (n.nodeType === 3) own += bare(n.nodeValue || '');
      else if (n.nodeType === 1) { const b = out.length, t = walk(n as Element); own += t; if (out.length > b && out[out.length - 1][1] === t && t) inside = true; }
    }
    const last = out[out.length - 1];
    if (own && inside && last?.[1] === own) { if (/^(H[1-6]|P|LI|DT|DD|BLOCKQUOTE)$/.test(el.tagName)) last[0] = el as HTMLElement; }
    else if (own && own.length < 6000 && wanted(own)) out.push([el as HTMLElement, own]);
    return own;
  };
  for (const c of root.children) walk(c);
  return out;
}
