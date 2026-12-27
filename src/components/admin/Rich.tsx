'use client';
/* Writing an article: every paragraph is a line of its own, with bold, italic and links; photos stand between them. What is typed
   is read back from the page as plain words with marks, never as HTML, so nothing foreign can come along with a pasted text. */
/* eslint-disable @next/next/no-img-element */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import * as S from '@/lib/admin/schema.mjs';
import s from './admin.module.css';
import { blank, look, newKey, small, type Any } from './tools';

const fresh = (o: Any = {}): Any => ({ _key: newKey(), _type: 'block', style: 'normal', markDefs: [], children: [{ _type: 'span', _key: 's0', text: '', marks: [] }], ...o });
/* paragraph -> what is shown */
function draw(box: HTMLElement, b: Any) {
  box.replaceChildren();
  for (const c of b.children ?? []) {
    let into: HTMLElement = box;
    for (const m of c.marks ?? []) { const d = b.markDefs?.find((x: Any) => x._key === m), e = document.createElement(d ? 'a' : m === 'strong' ? 'b' : 'i'); if (d) { e.setAttribute('href', d.href ?? ''); if (d.newTab) e.setAttribute('target', '_blank'); } into.append(e); into = e; }
    String(c.text ?? '').split('\n').forEach((t, i) => { if (i) into.append(document.createElement('br')); if (t) into.append(document.createTextNode(t)); });
  }
}
/* what is shown -> paragraph */
function readBack(root: Node): { children: Any[]; markDefs: Any[] } {
  const children: Any[] = [], markDefs: Any[] = [];
  const add = (text: string, marks: string[]) => { if (!text) return; const l = children.at(-1); if (l && l.marks.join() === marks.join()) l.text += text; else children.push({ _type: 'span', _key: 's' + children.length, text, marks }); };
  const walk = (n: Node, marks: string[]) => n.childNodes.forEach(c => {
    if (c.nodeType === 3) return add((c.nodeValue ?? '').replace(/\u200b/g, ''), marks); if (!(c instanceof HTMLElement)) return;
    if (c.tagName === 'BR') return add('\n', marks);
    if (c.tagName === 'A') { const href = c.getAttribute('href') ?? '', _key = 'l' + markDefs.length; markDefs.push({ _type: 'link', _key, href, newTab: c.getAttribute('target') === '_blank' }); return walk(c, [_key, ...marks.filter(m => !/^l\d/.test(m))]); }
    const m = /^(B|STRONG)$/.test(c.tagName) ? 'strong' : /^(I|EM)$/.test(c.tagName) ? 'em' : ''; if (c.tagName === 'DIV' && children.length) add('\n', marks); walk(c, m && !marks.includes(m) ? [...marks, m] : marks);
  });
  walk(root, []); const l = children.at(-1); if (l && children.length === 1 && l.text === '\n') children.pop();
  return { children: children.length ? children : [{ _type: 'span', _key: 's0', text: '', marks: [] }], markDefs };
}
const bare = (b: Any) => JSON.stringify([(b.children ?? []).map((c: Any) => [c.text, (c.marks ?? []).map((m: string) => { const d = b.markDefs?.find((x: Any) => x._key === m); return d ? [d.href, !!d.newTab] : m; })])]);

type LineProps = { b: Any; rtl: boolean; focus: number | null; onChange: (b: Any) => void; onSplit?: (a: Any, b: Any) => void; onJoin?: () => void; onPaste?: (parts: string[]) => void; onFocus?: (el: HTMLElement) => void; label: string };
export function Line({ b, rtl, focus, onChange, onSplit, onJoin, onPaste, onFocus, label }: LineProps) {
  const ref = useRef<HTMLDivElement>(null), now = useRef(b); now.current = b;
  useLayoutEffect(() => { const el = ref.current!; if (bare({ ...b, ...readBack(el) }) !== bare(b) || !el.childNodes.length) draw(el, b); }, [b]);
  useEffect(() => {
    if (focus === null) return; const el = ref.current!; el.focus(); const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT), r = document.createRange(); let n = focus, t: Node | null = null;
    while (w.nextNode()) { const l = w.currentNode.nodeValue!.length; if (n <= l) { t = w.currentNode; break; } n -= l; } if (t) r.setStart(t, n); else { r.selectNodeContents(el); r.collapse(focus === 0); } r.collapse(true); const sel = getSelection()!; sel.removeAllRanges(); sel.addRange(r);
  }, [focus]);
  const changed = () => onChange({ ...now.current, ...readBack(ref.current!) });
  const key = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return; const sel = getSelection(); if (!sel?.rangeCount) return; const r = sel.getRangeAt(0);
    if (e.key === 'Enter' && !e.shiftKey && onSplit) { e.preventDefault(); r.deleteContents(); const a = r.cloneRange(), z = r.cloneRange(); a.setStart(ref.current!, 0); z.setEnd(ref.current!, ref.current!.childNodes.length); onSplit(readBack(a.cloneContents()), readBack(z.cloneContents())); }
    else if (e.key === 'Enter') { e.preventDefault(); document.execCommand('insertLineBreak'); }
    if (e.key === 'Backspace' && r.collapsed && onJoin) { const a = r.cloneRange(); a.setStart(ref.current!, 0); if (!a.toString() && !a.cloneContents().querySelector('br')) { e.preventDefault(); onJoin(); } }
  };
  const paste = (e: React.ClipboardEvent) => { e.preventDefault(); const P = e.clipboardData.getData('text/plain').replace(/\r/g, '').split(/\n+/).map(x => x.trim()).filter(Boolean); if (P.length < 2 || !onPaste) document.execCommand('insertText', false, P.join(' ')); else onPaste(P); };
  return <div ref={ref} className={`${s.line} ${s['st_' + (b.style ?? 'normal')] ?? ''} ${b.listItem ? s.bullet : ''}`} contentEditable suppressContentEditableWarning role="textbox" aria-multiline="true" aria-label={label} dir={rtl ? 'rtl' : 'ltr'} onInput={changed} onKeyDown={key} onPaste={paste} onFocus={() => onFocus?.(ref.current!)} onDrop={e => e.preventDefault()} data-key={b._key} />;
}

const FORMS: [string, string, Any][] = [['normal', 'Text', {}], ['h2', 'Large heading', {}], ['h3', 'Heading', {}], ['h4', 'Small heading', {}], ['bullet', 'Bullet', { listItem: 'bullet', level: 1 }]];
export function Marks({ onChange, simple }: { onChange: () => void; simple?: boolean }) {
  const mark = (c: string) => (e: React.MouseEvent) => { e.preventDefault(); document.execCommand('styleWithCSS', false, 'false'); document.execCommand(c); onChange(); };
  const link = (e: React.MouseEvent) => {
    e.preventDefault(); const sel = getSelection(); if (!sel?.rangeCount) return; const a = (sel.anchorNode?.parentElement)?.closest('a');
    if (sel.isCollapsed && !a) { window.alert('First mark the words that should carry the link.'); return; } const r = sel.getRangeAt(0).cloneRange(), u = window.prompt('Where should the link go? Leave empty to take the link away.', a?.getAttribute('href') ?? 'https://'); if (u === null) return;
    if (a) { const q = document.createRange(); q.selectNodeContents(a); sel.removeAllRanges(); sel.addRange(q); } else { sel.removeAllRanges(); sel.addRange(r); }
    const to = u.trim(); if (!to || to === 'https://') document.execCommand('unlink'); else { document.execCommand('createLink', false, to); if (/^https?:/.test(to)) document.querySelectorAll<HTMLAnchorElement>(`.${s.line} a`).forEach(x => { if (x.getAttribute('href') === to) x.target = '_blank'; }); } onChange();
  };
  return <><button type="button" className={s.mk} onMouseDown={mark('bold')} aria-label="Bold"><b>B</b></button><button type="button" className={s.mk} onMouseDown={mark('italic')} aria-label="Italic"><i>I</i></button>{simple ? null : null}<button type="button" className={s.mk} onMouseDown={link}>Link</button></>;
}

export function Rich({ t, value, onChange, rtl, open, focusKey, admin }: { t: Any; value: Any[]; onChange: (v: Any[]) => void; rtl: boolean; open: (key: string) => void; focusKey?: string; admin: boolean }) {
  const [here, setHere] = useState<string | null>(focusKey ?? null), [focus, setFocus] = useState<[string, number, number] | null>(focusKey ? [focusKey, 1e9, 0] : null), L = useRef(value); L.current = value;
  const set = (v: Any[]) => { L.current = v; onChange(v); }, idx = (k: string) => L.current.findIndex(x => x._key === k), go = (k: string, n: number) => { setHere(k); setFocus([k, n, Date.now()]); };
  const put = (b: Any) => set(L.current.map(x => (x._key === b._key ? b : x)));
  const insert = (b: Any, k = here) => { const i = k ? idx(k) : -1, a = [...L.current]; a.splice(i === -1 ? a.length : i + 1, 0, b); set(a); };
  const cur = value.find(x => x._key === here && x._type === 'block'), M = S.membersOf(t).filter(x => x.type !== 'block' && (admin || x.type !== 'html'));
  const form = (f: string) => { if (!cur) return; const { listItem: _l, level: _v, ...b } = cur; void _l; void _v; put(f === 'bullet' ? { ...b, style: 'normal', listItem: 'bullet', level: 1 } : { ...b, style: f }); };
  const size = (b: Any) => (b.children ?? []).reduce((n: number, c: Any) => n + (c.text ?? '').replace(/\n/g, '').length, 0);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (focusKey) box.current?.querySelector(`[data-key="${CSS.escape(focusKey)}"]`)?.scrollIntoView({ block: 'center' }); }, [focusKey]);
  return (
    <div className={s.rich} ref={box}>
      <div className={s.tools}>
        <select value={cur ? (cur.listItem ? 'bullet' : cur.style ?? 'normal') : ''} disabled={!cur} onChange={e => form(e.target.value)} aria-label="Kind of paragraph">{cur ? null : <option value="">Text</option>}{FORMS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select>
        <Marks onChange={() => { const el = box.current?.querySelector<HTMLElement>(`[data-key="${CSS.escape(here ?? '')}"]`), b = L.current.find(x => x._key === here); if (el && b) put({ ...b, ...readBack(el) }); }} />
        <span className={s.sp} />
        {M.map(m => <button key={m.type} type="button" className={s.mk} onClick={() => { const b = blank(m); if (m.type === 'gallery') Object.assign(b, { items: [], cols: 2 }); insert(b); if (m.type !== 'rule') open(b._key); }}>+ {S.titleOfType(m)}</button>)}
      </div>
      {value.length ? null : <button type="button" className={s.add} onClick={() => { const b = fresh(); set([b]); go(b._key, 0); }}>Start writing</button>}
      {value.map((b, i) => {
        const side = <span className={s.sideBtns}><button type="button" aria-label="Move up" disabled={!i} onClick={() => { const a = [...L.current]; a.splice(i - 1, 0, ...a.splice(i, 1)); set(a); }}><i className={s.up} /></button><button type="button" aria-label="Move down" disabled={i === value.length - 1} onClick={() => { const a = [...L.current]; a.splice(i + 1, 0, ...a.splice(i, 1)); set(a); }}><i className={s.dn} /></button><button type="button" aria-label="Take out" onClick={() => set(L.current.filter(x => x._key !== b._key))}>×</button></span>;
        if (b._type !== 'block') { const m = S.memberOf(t, b), v = m ? look(m, b) : { title: 'Part of the article', sub: '', photo: undefined }; return <div key={b._key} className={s.item} data-key={b._key}><button type="button" className={s.itemMain} onClick={() => open(b._key)} disabled={b._type === 'rule'}>{v.photo ? <img src={small(v.photo, 128)} alt="" /> : null}<span><b>{v.title}</b>{v.sub ? <small>{v.sub}</small> : null}</span></button>{b._type === 'html' && !admin ? null : side}</div>; }
        return <div key={b._key} className={s.para} data-here={here === b._key ? '' : undefined}>
          <Line b={b} rtl={rtl} label={`Paragraph ${i + 1}`} focus={focus && focus[0] === b._key ? focus[1] : null} onChange={put} onFocus={() => { setHere(b._key); if (focus) setFocus(null); }}
            onSplit={(x, z) => { const n = fresh({ ...z, style: b.listItem || size({ children: z.children }) ? b.style : 'normal', ...(b.listItem ? { listItem: 'bullet', level: 1 } : {}) }), a = [...L.current], j = idx(b._key); a.splice(j, 1, { ...b, ...x }, n); set(a); go(n._key, 0); }}
            onJoin={() => { if (b.listItem) return form('normal'); const j = idx(b._key), p = L.current[j - 1]; if (!p || p._type !== 'block') return; const n = size(p), mk = (d: Any, pre: string) => ({ markDefs: (d.markDefs ?? []).map((x: Any) => ({ ...x, _key: pre + x._key })), children: (d.children ?? []).filter((c: Any) => c.text).map((c: Any) => ({ ...c, marks: (c.marks ?? []).map((m: string) => (d.markDefs?.some((x: Any) => x._key === m) ? pre + m : m)) })) }), A = mk(p, 'a'), Z = mk(L.current[j], 'z'), C = [...A.children, ...Z.children].map((c, q) => ({ ...c, _key: 's' + q })); const a = [...L.current]; a.splice(j - 1, 2, { ...p, markDefs: [...A.markDefs, ...Z.markDefs], children: C.length ? C : fresh().children }); set(a); go(p._key, n); }}
            onPaste={P => { const j = idx(b._key), a = [...L.current], N = P.map(x => fresh({ children: [{ _type: 'span', _key: 's0', text: x, marks: [] }], ...(b.listItem ? { listItem: 'bullet', level: 1 } : {}) })); a.splice(size(a[j]) ? j + 1 : j, size(a[j]) ? 0 : 1, ...N); set(a); go(N[N.length - 1]._key, 1e9); }} />
          {side}
        </div>;
      })}
      {value.length ? <button type="button" className={s.add} onClick={() => { const b = fresh(); insert(b, value[value.length - 1]._key); go(b._key, 0); }}>+ Paragraph at the end</button> : null}
    </div>
  );
}
/** one line with bold, italic and links (a caption) */
export function One({ value, onChange, rtl, label }: { value?: Any[]; onChange: (v: Any[] | undefined) => void; rtl: boolean; label: string }) {
  const [b, setB] = useState<Any>(() => value?.[0] ?? fresh({ _key: 'c0' })), box = useRef<HTMLDivElement>(null);
  useEffect(() => { if (value?.[0]) setB(value[0]); }, [value]);
  const up = (n: Any) => { setB(n); onChange((n.children ?? []).some((c: Any) => c.text.trim()) ? [n] : undefined); };
  return <div className={s.one} ref={box}><Line b={b} rtl={rtl} focus={null} onChange={up} label={label} /><Marks simple onChange={() => { const el = box.current?.querySelector<HTMLElement>('[contenteditable]'); if (el) up({ ...b, ...readBack(el) }); }} /></div>;
}
