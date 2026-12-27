/* Article and job HTML <-> the editor's rich text. Every piece is converted, turned back and compared; a piece that would
   change (an unusual embed) is kept untouched as an 'html' block, so an import can never alter an article. */
const hk = i => 'r' + i.toString(36).padStart(4, '0');
const dec = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&#8217;/g, m => (m === '&#8217;' ? '’' : "'")).replace(/&nbsp;/g, '\u00a0').replace(/&amp;/g, '&');
const enc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attrs = s => Object.fromEntries([...s.matchAll(/([a-z-]+)="([^"]*)"/gi)].map(m => [m[1], dec(m[2])]));
const at = s => enc(s).replace(/"/g, '&quot;');
export const norm = h => enc(dec(h.replace(/<[^>]+>/g, m => '\u0001' + m.slice(1, -1).replace(/\s*\/$/, '').replace(/&amp;/g, '&') + '\u0002'))).replace(/\u0001/g, '<').replace(/\u0002/g, '>').replace(/>\s*\n\s*</g, '><').trim();
const TAG = { strong: 'strong', b: 'strong', em: 'em', i: 'em' };
function inline(h) {
  const children = [], markDefs = [], st = []; const push = t => { if (!t) return; const marks = [...st], l = children.at(-1); if (l && l.marks.join() === marks.join()) l.text += t; else children.push({ _type: 'span', _key: 's' + children.length, text: t, marks }); };
  for (const m of h.matchAll(/<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi)) {
    if (m[4] !== undefined) push(dec(m[4])); else if (m[2] === 'br') push('\n');
    else if (m[1]) st.pop(); else if (m[2] === 'a') { const a = attrs(m[3]), _key = 'l' + markDefs.length; markDefs.push({ _type: 'link', _key, href: a.href, newTab: a.target === '_blank' }); st.push(_key); }
    else if (TAG[m[2]]) st.push(TAG[m[2]]); else return null;
  }
  return { children: children.length ? children : [{ _type: 'span', _key: 's0', text: '', marks: [] }], markDefs };
}
const open = (k, b) => { const l = b.markDefs?.find(x => x._key === k); return l ? `<a href="${at(l.href ?? '')}"${l.newTab ? ' target="_blank" rel="noopener"' : ''}>` : `<${k}>`; };
const shut = (k, b) => (b.markDefs?.some(x => x._key === k) ? '</a>' : `</${k}>`);
const inner = b => { let o = '', st = []; for (const c of b.children ?? []) { const M = c.marks ?? []; let i = 0; while (i < st.length && st[i] === M[i]) i++; while (st.length > i) o += shut(st.pop(), b); for (const k of M.slice(i)) { o += open(k, b); st.push(k); } o += enc(c.text ?? '').replace(/\n/g, '<br/>'); } while (st.length) o += shut(st.pop(), b); return o; };
export function toHTML(blocks, src = p => p.path) {
  let o = '', ul = false;
  for (const b of blocks ?? []) {
    if (ul && !b.listItem) { o += '</ul>'; ul = false; }
    if (b._type === 'html') o += b.code;
    else if (b._type === 'rule') o += '<hr/>';
    else if (b._type === 'figure') o += b.photo ? (([w, h]) => `<figure><img src="${at(src(b.photo))}" alt="${at(b.alt ?? '')}"${w ? ` width="${w}" height="${h}"` : ''} loading="lazy"/>${b.cap?.length ? `<figcaption>${inner(b.cap[0])}</figcaption>` : ''}</figure>`)(/^\/media\/.*-(\d+)x(\d+)\.\w+/.exec(src(b.photo))?.slice(1) ?? [b.w, b.h]) : '';
    else if (b._type === 'gallery') { const f = b.items?.length ?? 0; o += (b.old ? '<figure>' : `<div class="ig n${b.cols || Math.min(f, 4)}">`) + toHTML(b.items, src) + (b.cap?.length ? `<figcaption>${inner(b.cap[0])}</figcaption>` : '') + (b.old ? '</figure>' : '</div>'); }
    else if (b.listItem) { if (!ul) { o += '<ul>'; ul = true; } o += `<li>${inner(b)}</li>`; }
    else { const t = !b.style || b.style === 'normal' ? 'p' : b.style; o += `<${t}>${inner(b)}</${t}>`; }
  }
  return ul ? o + '</ul>' : o;
}
const block = (h, x) => { const i = inline(h); return i && { _type: 'block', ...x, ...i }; };
function piece(h) {
  let m;
  if ((m = /^<(p|h2|h3|h4)>([\s\S]*)<\/\1>$/.exec(h))) return [block(m[2], { style: m[1] === 'p' ? 'normal' : m[1] })];
  if ((m = /^<ul>([\s\S]*)<\/ul>$/.exec(h))) return [...m[1].matchAll(/<li>([\s\S]*?)<\/li>/g)].map(x => block(x[1].trim(), { style: 'normal', listItem: 'bullet', level: 1 }));
  if (/^<hr\s*\/?>$/.test(h)) return [{ _type: 'rule' }];
  if ((m = /^<figure>\s*<img([^>]*)>\s*(?:<figcaption>([\s\S]*)<\/figcaption>)?\s*<\/figure>$/.exec(h))) { const a = attrs(m[1]); const cap = m[2] && block(m[2], { _key: 'c0', style: 'normal' });
    return [{ _type: 'figure', photo: { _type: 'photo', path: a.src }, alt: a.alt || undefined, w: +a.width || undefined, h: +a.height || undefined, ...(cap ? { cap: [cap] } : {}) }]; }
  if ((m = /^(?:<div class="ig n(\d)">|<figure>)\s*((?:<figure>\s*<img[\s\S]*?<\/figure>\s*)+)(?:<figcaption>([\s\S]*?)<\/figcaption>)?\s*<\/(div|figure)>$/.exec(h))) { const items = [...m[2].matchAll(/<figure>[\s\S]*?<\/figure>/g)].map((x, i) => ({ ...(piece(x[0])?.[0] ?? { _type: 'html', code: x[0] }), _key: 'g' + i })); const cap = m[3] && block(m[3], { _key: 'c0', style: 'normal' }); return [{ _type: 'gallery', items, ...(m[1] ? { cols: +m[1] } : { old: true }), ...(cap ? { cap: [cap] } : {}) }]; }
  return null;
}
const sortImg = h => h.replace(/<(img|a)( [^>]*?)\/?>/g, (_, t, a) => `<${t} ` + [...a.matchAll(/[a-z-]+="[^"]*"/gi)].map(x => x[0]).filter(x => x !== 'alt=""').sort().join(' ') + '>');
/* invisible leftovers only: spaces before a closing tag, an empty or split bold or italic */
const tidy = h => { let o; do { o = h; h = h.replace(/<\/(strong|em)><\1>/g, '').replace(/<(strong|em)><\/\1>/g, ''); } while (o !== h); return h.replace(/\s+(<\/(?:p|li|h\d)>)/g, '$1').replace(/(<li>)\s+/g, '$1'); };
export const same = (a, b) => tidy(sortImg(norm(a))) === tidy(sortImg(norm(b)));
export function fromHTML(html) {
  const out = []; let raw = 0; const parts = [];
  /* cut into top-level pieces */
  const re = /<(\/?)([a-z0-9]+)([^>]*)>/gi; let d = 0, s = 0, m; const flush = e => { const t = html.slice(s, e).trim(); if (t) parts.push(t); s = e; };
  while ((m = re.exec(html))) { const v = /^(br|img|hr|input)$/i.test(m[2]) || /\/$/.test(m[3]); if (m[1]) { d--; if (!d) flush(re.lastIndex); } else { if (!d && /^(p|h\d|ul|ol|figure|div|blockquote|hr|table)$/i.test(m[2])) flush(m.index); if (!v) d++; else if (!d && m[2] === 'hr') flush(re.lastIndex); } }
  flush(html.length);
  for (const p of parts) { let b = piece(p); if (!b || b.some(x => !x) || !same(toHTML(b), p)) { raw++; b = [{ _type: 'html', code: p }]; } out.push(...b); }
  out.forEach((b, i) => { b._key = hk(i); }); return { blocks: out, raw, pieces: parts.length, parts };
}
