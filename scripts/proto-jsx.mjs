/* Turns one prototype page's markup (reference/index.html, <div class="view" data-v=...>) into a server component,
   so the page's structure, classes and wording are the prototype's exactly. English and Arabic both come from the
   prototype's own data-ar attributes. The output is a starting point: lists the prototype fills from JavaScript
   (logos, project grids, posts) are added by hand.

   node scripts/proto-jsx.mjs <view> <ComponentName> <out.tsx> [css-module-import] */
import fs from 'node:fs';
import nhp from 'next/dist/compiled/node-html-parser/index.js';
const { parse } = nhp;

const [view, name, out, cssImport] = process.argv.slice(2);
const html = fs.readFileSync(new URL('../reference/index.html', import.meta.url), 'utf8');
const doc = parse(html, { comment: false, blockTextElements: { script: false, style: false } });
const el = doc.querySelector(`.view[data-v="${view}"]`);
if (!el) throw new Error('no view ' + view);

const VOID = new Set(['img', 'br', 'hr', 'input', 'meta', 'link', 'source', 'path', 'circle', 'rect', 'line', 'polyline', 'polygon', 'ellipse', 'use', 'col', 'wbr']);
const camel = a => a.replace(/-([a-z])/g, (m, c) => c.toUpperCase());
const ATTR = { class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength', autocomplete: 'autoComplete', colspan: 'colSpan', rowspan: 'rowSpan', crossorigin: 'crossOrigin', srcset: 'srcSet', viewbox: 'viewBox', preserveaspectratio: 'preserveAspectRatio', fetchpriority: 'fetchPriority', 'xlink:href': 'href', 'xml:space': null, 'xmlns:xlink': null };
const q = s => JSON.stringify(s);
const route = h => {
  h = h.replace(/^#/, '');
  const MAP = { home: '', studio: 'about', projects: 'work', news: 'journal', leadership: 'rasem-badran', about: 'about', work: 'work' };
  if (h.startsWith('p-')) return `work/${h.slice(2)}`;
  if (h.startsWith('i-')) return `journal/${h.slice(2)}`;
  if (h.startsWith('job-')) return `careers/${h.slice(4)}`;
  return MAP[h] ?? h;
};
const fixSrc = s => (/^(https?:|data:|\/|mailto:|tel:)/.test(s) ? s : '/' + s);
const style = s => '{{ ' + s.split(';').map(d => d.trim()).filter(Boolean).map(d => {
  const i = d.indexOf(':'); let k = d.slice(0, i).trim(); const v = d.slice(i + 1).trim();
  k = k.startsWith('--') ? q(k) : camel(k.replace(/^-webkit-/, 'webkit-').replace(/^-ms-/, 'ms-'));
  return `${k}: ${q(v)}`;
}).join(', ') + ' }}';
const esc = t => t.replace(/[{}<>]/g, c => `{'${c}'}`);

const walk = (n, ind) => {
  if (n.nodeType === 3) { const t = n.rawText; return t.trim() ? esc(t.replace(/\s+/g, ' ')) : (t.includes('\n') ? '' : t ? ' ' : ''); }
  if (n.nodeType !== 1) return '';
  const tag = n.rawTagName;
  const at = n.attributes; const raw = n.rawAttrs;
  const parts = []; let inner = null, enOnly = false;
  for (const [k0, v] of Object.entries(at)) {
    const k = k0.toLowerCase();
    if (k === 'data-ar') { inner = { ar: v }; continue; }
    if (k === 'data-en-only') { enOnly = true; continue; }
    if (k === 'data-ar-src' || k === 'data-ar-alt' || k === 'data-ar-ph') continue;
    let name2 = k in ATTR ? ATTR[k] : (k.startsWith('data-') || k.startsWith('aria-') ? k : camel(k));
    if (name2 === null) continue;
    if (k === 'style') { parts.push(`style=${style(v)}`); continue; }
    if (k === 'href' && v.startsWith('#')) { parts.push(`href={h(${q(route(v))})}`); continue; }
    if ((k === 'src' || k === 'poster') && tag !== 'svg') {
      const a = at['data-ar-src']; parts.push(a ? `${k}={ar ? ${q(fixSrc(a))} : ${q(fixSrc(v))}}` : `${k}=${q(fixSrc(v))}`); continue; }
    if (k === 'alt' && at['data-ar-alt']) { parts.push(`alt={ar ? ${q(at['data-ar-alt'])} : ${q(v)}}`); continue; }
    if (k === 'placeholder' && at['data-ar-ph']) { parts.push(`placeholder={ar ? ${q(at['data-ar-ph'])} : ${q(v)}}`); continue; }
    parts.push(v === '' && !/=/.test(raw.split(k0)[1]?.slice(0, 1) || '') ? name2 : `${name2}=${q(v)}`);
  }
  let open = `<${tag}${parts.length ? ' ' + parts.join(' ') : ''}`;
  let s;
  if (inner) {
    s = `${open} dangerouslySetInnerHTML={{ __html: ar ? ${q(inner.ar)} : ${q(n.innerHTML.trim())} }} />`;
  } else if (VOID.has(tag) && !n.childNodes.length) s = `${open} />`;
  else {
    const kids = n.childNodes.map(c => walk(c, ind + '  ')).join('');
    s = `${open}>${kids}</${tag}>`;
  }
  return enOnly ? `{!ar && (${s})}` : s;
};

const body = el.childNodes.map(c => walk(c, '    ')).join('\n').replace(/\n\s*\n/g, '\n');
const file = `/* ${view}: markup generated from the prototype (reference/index.html, data-v="${view}") by scripts/proto-jsx.mjs,
   then finished by hand where the prototype filled lists from JavaScript. */
import type { Locale } from '@/lib/i18n';
${cssImport ? `import s from '${cssImport}';\n` : ''}
export default function ${name}({ l }: { l: Locale }) {
  const ar = l === 'ar';
  const h = (p: string) => \`/\${l}\${p ? '/' + p : ''}\`;
  return (
    <>
${body}
    </>
  );
}
`;
fs.writeFileSync(out, file);
console.log(out, file.length);
