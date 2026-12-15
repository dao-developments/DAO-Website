/* Copies one page's styles out of the prototype (reference/index.html) into a CSS Module, unchanged in value.
   Each page keeps the prototype's own class names, scoped under the page's root class (.v), so the look is
   exactly the prototype's and nothing leaks to other pages.

   node scripts/proto-css.mjs <out.module.css> <view> <class-regex> [--inv]
     view         the prototype's data-v for the page (studio, rasem-badran, ...)
     class-regex  which selectors belong to the page, e.g. "\.(wb|lp)-"
     --inv        the page is one of the prototype's ".in-v" (ivory insights) views

   Rules are kept in the prototype's order (later fixes still win), media queries kept around them.
   The prototype's variables are renamed to our tokens (src/styles/tokens.css). */
import fs from 'node:fs';
import postcss from 'postcss';

const [out, view, re, ...flags] = process.argv.slice(2);
const inv = flags.includes('--inv');
const html = fs.readFileSync(new URL('../reference/index.html', import.meta.url), 'utf8');
const css = html.match(/<style[^>]*>([\s\S]*?)<\/style>/)[1];
const own = new RegExp(re);

const VARS = { '--gold': '--c-orange', '--ivory': '--c-ivory', '--ink': '--c-ink', '--esp': '--c-esp', '--serif': '--f-heading', '--hero': '--f-heading',
  '--sans': '--f-body', '--ar': '--f-arabic', '--line': '--c-ink-line', '--lineL': '--c-line', '--grey': '--c-grey', '--mut': '--c-grey', '--bronze': '--c-orange-deep' };
const LIT = { '--paper': '#e5dac8', '--sand': '#ddb392', '--esp2': '#33291e' };
/* a variable with a fallback is renamed only in a font (pages also set their own --ar, an aspect ratio) */
const vars = (v, prop = '') => v.replace(/var\((--[\w-]+)([,)])/g, (m, n, e) => (e === ')' && LIT[n]) || (VARS[n] && (e === ')' || prop === 'font-family') ? `var(${VARS[n]}${e}` : m));

const viewRe = new RegExp(`^(?:\\.view)?\\[data-v=["']?${view.replace(/[-]/g, '\\-')}["']?\\](?:\\.on)?`);
const otherView = /\[data-v=/;
/* brand rule: no orange dash or line before labels and titles (the prototype draws them, then hides some) */
const NO_DASH = /\.(?:wb-lbl|lp-role|cs-tl h5|(?:cs-row|cs-feat) \.k)::before\b/;
const keep = sel => {
  let s = sel.trim();
  if (NO_DASH.test(s)) return null;
  if (/body\.is-home|#ft\b|#nav\b|#menu\b|#dock\b|#curtain\b|#pre\b/.test(s)) return null;
  s = s.replace(/^body:not\(\.is-home\)\s+/, '');
  const pre = (s.match(/^(?:html)?\[(?:dir|lang)=[^\]]+\]\s+/) || [''])[0];  /* "[dir=rtl] .x" means the page's direction too */
  s = s.slice(pre.length);
  let root = false;
  if (viewRe.test(s)) { s = s.replace(viewRe, '').trim(); root = true; }
  else if (inv && /^\.in-v\b/.test(s)) { s = s.replace(/^\.in-v\b/, '').trim(); root = true; }
  else if (otherView.test(s) || /^\.in-v\b/.test(s)) return null;
  if (!root && !own.test(s)) return null;
  const g = pre ? `:global(${pre.trim()}) ` : '';
  if (!s) return `${g}.v`;
  // a pseudo or attribute straight on the root (".v:hover") stays attached to it
  if (/^[:[]/.test(s)) { const m = s.match(/^((?::[\w-]+(?:\([^)]*\))?|\[[^\]]+\])+)(.*)$/); return `${g}.v${m[1]}${m[2].trim() ? ` :global(${m[2].trim()})` : ''}`; }
  return `${g}.v :global(${s})`;
};

const root = postcss.parse(css);
const outRoot = postcss.root();
const usedAnims = new Set();
const copy = (node, into) => {
  if (node.type === 'rule') {
    if (node.parent?.type === 'atrule' && /keyframes/.test(node.parent.name)) return;
    const sels = node.selectors.map(keep).filter(Boolean);
    if (!sels.length) return;
    const r = node.clone({ selector: sels.join(',\n') });
    r.walkDecls(d => { d.value = vars(d.value, d.prop); if (/^animation(-name)?$/.test(d.prop)) d.value.split(/[\s,]+/).forEach(w => usedAnims.add(w)); });
    into.append(r);
  } else if (node.type === 'atrule' && /media|supports/.test(node.name)) {
    const a = node.clone({ nodes: [] });
    node.each(n => copy(n, a));
    if (a.nodes.length) into.append(a);
  }
};
root.each(n => copy(n, outRoot));
root.walkAtRules(/keyframes/, k => { if (usedAnims.has(k.params)) { const c = k.clone(); c.walkDecls(d => { d.value = vars(d.value); }); outRoot.append(c); } });

const head = `/* ${view}: copied from the prototype (reference/index.html) by scripts/proto-css.mjs; selectors matching /${re}/, scoped to .v.
   Values are the prototype's; edit by re-running the script or with care. */\n`;
fs.writeFileSync(out, head + outRoot.toString().replace(/\n{3,}/g, '\n\n') + '\n');
console.log(out, outRoot.nodes.length, 'blocks');
