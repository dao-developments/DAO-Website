'use client';
/* The boxes beside the page, drawn from src/lib/admin/schema.mjs. */
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import { useEffect, useId, useRef, useState } from 'react';
import * as S from '@/lib/admin/schema.mjs';
import { One, Rich } from './Rich';
import s from './admin.module.css';
import { blank, look, newKey, send, slugOf, small, way, type Any } from './tools';

export type Ctx = { doc: Any; admin: boolean; find: (id: string) => { name: string; photo?: string } | undefined; projects: { id: string; name: string }[]; open: (path: string) => void; focus: string; focusKey?: string; say: (t: string, bad?: boolean) => void };
type F = { t: Any; value: any; onChange: (v: any) => void; path: string; parent: Any; c: Ctx };

const isAr = (t: Any, doc: Any, path: string) => /Ar\b|Ar$|^ar$/.test(t.name ?? '') || (t.name !== 'en' && /(sectionsAr|factsAr|seoAr)/.test(path)) || (doc._type === 'post' && doc.language === 'ar' && !/^(pairWith|pdf|href)$/.test(t.name ?? ''));
export const shown = (t: Any, doc: Any, parent: Any) => !(t.hidden === true || (typeof t.hidden === 'function' && t.hidden({ document: doc, parent, value: parent?.[t.name] })));

function Grow(p: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const r = useRef<HTMLTextAreaElement>(null), fit = () => { const e = r.current; if (e) { e.style.height = 'auto'; e.style.height = Math.min(e.scrollHeight + 2, 520) + 'px'; } };
  useEffect(fit, [p.value]); return <textarea ref={r} {...p} />;
}

/** drags the rows of a list by their grip; works with a mouse and with a finger */
function useSort(n: number, move: (from: number, to: number) => void) {
  const box = useRef<HTMLDivElement>(null), [d, setD] = useState<{ from: number; to: number } | null>(null), now = useRef(d); now.current = d;
  const grip = (from: number) => ({
    onPointerDown: (e: React.PointerEvent) => {
      if (e.button) return; e.preventDefault(); const el = e.currentTarget as HTMLElement; el.setPointerCapture(e.pointerId); setD({ from, to: from });
      let y = e.clientY, raf = 0; const pane = box.current!.closest<HTMLElement>('[data-pane]');
      const aim = () => { const rows = [...box.current!.querySelectorAll<HTMLElement>(':scope>[data-row]')], i = rows.findIndex(r => { const q = r.getBoundingClientRect(); return y < q.top + q.height / 2; }); setD({ from, to: i === -1 ? n : i }); };
      const roll = () => { const q = pane?.getBoundingClientRect(); if (q && pane) { const v = y < q.top + 60 ? -9 : y > q.bottom - 60 ? 9 : 0; if (v) { pane.scrollTop += v; aim(); } } raf = requestAnimationFrame(roll); }; raf = requestAnimationFrame(roll);
      const mv = (x: PointerEvent) => { y = x.clientY; aim(); }, up = (x: Event) => { cancelAnimationFrame(raf); el.removeEventListener('pointermove', mv); el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up); const q = now.current; setD(null); if (x.type === 'pointerup' && q && q.to !== q.from && q.to !== q.from + 1) move(q.from, q.to > q.from ? q.to - 1 : q.to); };
      el.addEventListener('pointermove', mv); el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    },
  });
  return { box, d, grip };
}

export function Photo({ value, onChange, c, needed }: { value: any; onChange: (v: any) => void; c: Ctx; needed?: boolean }) {
  const [busy, setBusy] = useState(false), [over, setOver] = useState(false), file = useRef<HTMLInputElement>(null), p = value?.path as string | undefined, h = value?.hotspot, drawing = /\.svg$/.test(p ?? '');
  const take = async (f?: File | null) => { if (!f) return; setBusy(true); try { const r = await send(f); const { _key } = value ?? {}; onChange({ ...(_key ? { _key } : {}), _type: 'photo', path: r.path }); if (!/svg/.test(f.type) && r.w < 1600 && r.h < 1600) c.say(`This photo is ${r.w} by ${r.h} pixels. For a full-screen photo use one at least 2560 pixels wide.`); } catch (e) { c.say((e as Error).message, true); } setBusy(false); };
  const point = (e: React.MouseEvent) => { const r = e.currentTarget.getBoundingClientRect(), x = +((e.clientX - r.left) / r.width).toFixed(3), y = +((e.clientY - r.top) / r.height).toFixed(3); onChange({ ...value, hotspot: { x: Math.min(1, Math.max(0, x)), y: Math.min(1, Math.max(0, y)) } }); };
  return (
    <div className={s.photo} data-over={over ? '' : undefined} onDragOver={e => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={e => { e.preventDefault(); setOver(false); take(e.dataTransfer.files[0]); }}>
      {p ? <div className={s.pic} onClick={drawing ? undefined : point}><img src={small(p, 640)} alt="" draggable={false} />{h && !drawing ? <i style={{ left: h.x * 100 + '%', top: h.y * 100 + '%' }} /> : null}{value.roofTop !== undefined ? <em style={{ top: value.roofTop * 100 + '%' }} /> : null}</div> : <p className={s.none}>No photo yet. Drop one here.</p>}
      <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/tiff,image/svg+xml" hidden onChange={e => { take(e.target.files?.[0]); e.target.value = ''; }} data-testid="file" />
      <div className={s.row}><button type="button" className={s.btn} disabled={busy} onClick={() => file.current?.click()}>{busy ? 'Uploading…' : p ? 'Replace photo' : 'Choose photo'}</button>{p && !needed && !value._key ? <button type="button" className={s.quiet} onClick={() => onChange(undefined)}>Take away</button> : null}</div>
      {p && !drawing ? <><p className={s.hint}>Click on the photo to choose the point that must stay in view.</p>
        <details className={s.more}><summary>Keep the top of the building in view</summary><label className={s.check}><input type="checkbox" checked={value.roofTop !== undefined} onChange={e => { const { roofTop: _r, ...r } = value; void _r; onChange(e.target.checked ? { ...r, hotspot: r.hotspot ?? { x: .5, y: .5 }, roofTop: .1 } : r); }} />Screens never cut above this line</label>{value.roofTop !== undefined ? <input type="range" min={0} max={1} step={.005} value={value.roofTop} onChange={e => onChange({ ...value, roofTop: +e.target.value })} aria-label="Top edge of the building" /> : null}</details></> : null}
    </div>
  );
}

function Google({ v, ar, doc }: { v: Any; ar: boolean; doc: Any }) {
  const name = (ar ? doc.nameAr : doc.nameEn) ?? doc.nameEn ?? doc.title ?? '', title = v.title || `${name} - ${ar ? 'دار العمران - راسم بدران' : 'Dar Al Omran - Rasem Badran'}`, dir = ({ project: 'work/', post: 'post/', job: 'careers/' } as Any)[doc._type], path = dir ? dir + (doc.slug?.current ?? '') : (doc.path ?? '').replace(/^\//, '');
  const n = (what: string, t: string, max: number) => <small>{what}: {t.length} of about {max} characters{t.length > max ? '. Google will cut the end.' : ''}</small>;
  return <><div className={s.google} dir={ar ? 'rtl' : 'ltr'}><small>dao-badran.com › {ar ? 'ar' : 'en'}{path ? ' › ' + path.replace('/', ' › ') : ''}</small><b>{title}</b><p>{v.description || 'No description yet: Google will choose a line from the page.'}</p></div>{n('Title', title, 60)}{v.description ? n('Description', v.description, 155) : null}</>;
}

function Items({ t, value, onChange, path, c }: F) {
  const L: Any[] = value ?? [], M = S.membersOf(t), refs = M.length === 1 && M[0].type === 'reference', order = c.doc._type === 'ordering', still = !!t.locked, set = !!t.locked || !!t.fixed || order, [find, setFind] = useState(''), [gone, setGone] = useState<[number, Any] | null>(null), [menu, setMenu] = useState(false);
  const move = (a: number, b: number) => { const x = [...L]; x.splice(b, 0, ...x.splice(a, 1)); onChange(x); }, { box, d, grip } = useSort(L.length, move), q = find.trim().toLowerCase();
  const add = (m: Any) => { setMenu(false); const x = blank(m); if (S.kindOf(m) === 'object') for (const f of S.fieldsOf(m) ?? []) if (f.initialValue !== undefined) x[f.name] = f.initialValue; onChange([...L, x]); c.open(`${path}[_key=="${x._key}"]`); };
  const view = (x: Any) => { if (refs) { const r = c.find(x._ref); return { title: r?.name ?? 'No longer on the website', sub: '', photo: r?.photo }; } const m = S.memberOf(t, x); return m ? look(m, x) : { title: 'Part', sub: '', photo: undefined }; };
  useEffect(() => { if (c.focusKey) box.current?.querySelector(`[data-key="${CSS.escape(c.focusKey)}"]`)?.scrollIntoView({ block: 'center' }); }, [c.focusKey, box]);
  return (
    <div>
      {L.length > 12 ? <input className={s.find} placeholder="Find in this list" value={find} onChange={e => setFind(e.target.value)} /> : null}
      <div ref={box} className={s.items}>{L.map((x, i) => { const v = view(x); if (q && !`${v.title} ${v.sub}`.toLowerCase().includes(q)) return null; const drop = d && d.to !== d.from && d.to !== d.from + 1;
        return <div key={x._key} data-row data-key={x._key} className={s.item} data-lift={d?.from === i ? '' : undefined} data-drop={drop && d.to === i ? 'a' : drop && d.to === L.length && i === L.length - 1 ? 'z' : undefined} data-hot={c.focusKey === x._key ? '' : undefined}>
          {still || q ? null : <span className={s.grip} {...grip(i)} title="Drag to move" />}
          <button type="button" className={s.itemMain} disabled={refs} onClick={() => c.open(`${path}[_key=="${x._key}"]`)}>{v.photo ? <img src={small(v.photo, 128)} alt="" loading="lazy" /> : null}<span><b dir={way(v.title)}>{v.title}</b>{v.sub ? <small dir={way(v.sub)}>{v.sub}</small> : null}</span></button>
          {still ? <i className={s.chev} /> : <span className={s.sideBtns}>{order && i ? <button type="button" onClick={() => { move(i, 0); setFind(''); }} title="Move to the top">Top</button> : null}<button type="button" aria-label="Move up" disabled={!i} onClick={() => move(i, i - 1)}><i className={s.up} /></button><button type="button" aria-label="Move down" disabled={i === L.length - 1} onClick={() => move(i, i + 1)}><i className={s.dn} /></button>{set ? null : <button type="button" aria-label={`Take out ${v.title}`} onClick={() => { setGone([i, x]); onChange(L.filter(y => y !== x)); }}>×</button>}</span>}
        </div>; })}</div>
      {gone ? <p className={s.hint}>Taken out. <button type="button" className={s.link} onClick={() => { const x = [...L]; x.splice(gone[0], 0, gone[1]); onChange(x); setGone(null); }}>Put it back</button></p> : null}
      {set ? null : refs ? <select className={s.add} value="" onChange={e => { if (e.target.value) onChange([...L, { _key: newKey(), _type: 'reference', _ref: e.target.value }]); }}><option value="">+ Add a project</option>{c.projects.filter(p => !L.some(x => x._ref === p.id)).map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
        : M.length === 1 ? <button type="button" className={s.add} onClick={() => add(M[0])} data-testid={`add-${t.name}`}>+ Add {S.titleOfType(M[0]).toLowerCase()}</button>
          : <div className={s.menuBox}><button type="button" className={s.add} onClick={() => setMenu(!menu)} data-testid={`add-${t.name}`}>+ Add</button>{menu ? <div className={s.kinds}>{M.map(m => <button type="button" key={m.name ?? m.type} onClick={() => add(m)}>{S.titleOfType(m)}</button>)}</div> : null}</div>}
    </div>
  );
}

export function Field({ t, value, onChange, path, parent, c }: F) {
  const id = useId(), k = S.kindOf(t), ref = useRef<HTMLDivElement>(null), hot = !!c.focus && c.focus === t.name, rtl = isAr(t, c.doc, path);
  useEffect(() => { if (!hot || !ref.current) return; ref.current.scrollIntoView({ block: 'center' }); ref.current.querySelector<HTMLElement>('input:not([type=file]):not([type=range]),textarea')?.focus({ preventScroll: true }); }, [hot]);
  const opts = (t.options?.list as any[] | undefined)?.map(x => (typeof x === 'object' ? x : { title: x, value: x })) as { title: string; value: string }[] | undefined;
  const clean = (v: string) => (v === '' && value === undefined ? undefined : v);
  let body: React.ReactNode, wide = false;
  if (k === 'boolean') return <div className={s.field} ref={ref} data-hot={hot ? '' : undefined}><label className={s.check}><input type="checkbox" className={s.switch} checked={!!value} onChange={e => onChange(e.target.checked ? true : value === undefined ? undefined : false)} /><span>{t.title}</span></label>{t.description ? <p className={s.hint}>{t.description}</p> : null}</div>;
  if (k === 'string' && opts && t.options.layout === 'radio') body = <div className={s.radios}>{opts.map(o => <label key={o.value}><input type="radio" name={id} checked={(value ?? '') === o.value} onChange={() => onChange(o.value || undefined)} />{o.title}</label>)}</div>;
  else if (k === 'string' && opts) body = <select id={id} value={value ?? ''} onChange={e => onChange(e.target.value || undefined)}><option value="">{t.required ? 'Choose' : 'None'}</option>{opts.map(o => <option key={o.value} value={o.value}>{o.title}</option>)}{value && !opts.some(o => o.value === value) ? <option value={value}>{value}</option> : null}</select>;
  else if (k === 'string') body = <input id={id} type="text" dir={rtl ? 'rtl' : 'auto'} value={value ?? ''} readOnly={t.readOnly === true} onChange={e => onChange(clean(e.target.value))} />;
  else if (k === 'text') body = <Grow id={id} dir={rtl ? 'rtl' : 'auto'} rows={t.rows ?? 3} value={value ?? ''} onChange={e => onChange(clean(e.target.value))} />;
  else if (k === 'date') body = <input id={id} type="date" value={value ?? ''} onChange={e => onChange(e.target.value || undefined)} />;
  else if (k === 'number') body = <input id={id} type="number" min={t.min} max={t.max} step="any" value={value ?? ''} onChange={e => onChange(e.target.value === '' ? undefined : +e.target.value)} />;
  else if (k === 'slug') body = <div className={s.row}><input id={id} type="text" dir="ltr" value={value?.current ?? ''} onChange={e => onChange({ _type: 'slug', current: e.target.value.toLowerCase().replace(/[\s_]+/g, '-').replace(/[^a-z0-9-]/g, '').replace(/-{2,}/g, '-') })} data-testid="slug" />{t.from ? <button type="button" className={s.btn} onClick={() => { const n = slugOf(c.doc[t.from] ?? ''); if (n) onChange({ _type: 'slug', current: n }); else c.say('Write the name in English letters first.', true); }}>From the name</button> : null}</div>;
  else if (k === 'photo') body = <Photo value={value} onChange={onChange} c={c} />;
  else if (k === 'geopoint') body = <div className={s.row}>{['lat', 'lng'].map(q => <input key={q} type="number" step="any" aria-label={q === 'lat' ? 'North' : 'East'} value={value?.[q] ?? ''} onChange={e => onChange({ _type: 'geopoint', lat: 0, lng: 0, ...value, [q]: +e.target.value })} />)}</div>;
  else if (k === 'array') {
    const M = S.membersOf(t), rich = M.some(m => m.type === 'block');
    if (t.readOnly) body = <p className={s.hint} dir="ltr">{(value ?? []).join(', ')}</p>;
    else if (rich && t.max === 1) body = <One value={value} onChange={onChange} rtl={rtl} label={t.title} />;
    else if (rich) { wide = true; body = <Rich t={t} value={value ?? []} onChange={onChange} rtl={rtl} admin={c.admin} focusKey={hot ? c.focusKey : undefined} open={x => c.open(`${path}[_key=="${x}"]`)} />; }
    else if (opts) body = <div className={s.checks}>{opts.map(o => { const L = (value ?? []) as string[]; return <label key={o.value}><input type="checkbox" checked={L.includes(o.value)} onChange={() => onChange(L.includes(o.value) ? L.filter(x => x !== o.value) : [...L, o.value])} />{o.title}</label>; })}</div>;
    else if (['string', 'text'].includes(M[0]?.type)) { const L = (value ?? []) as string[]; body = <div className={s.lines}>{L.map((x, i) => <div key={i} className={s.row}>{M[0].type === 'text' ? <Grow dir={rtl ? 'rtl' : 'auto'} value={x} onChange={e => onChange(L.map((y, j) => (j === i ? e.target.value : y)))} aria-label={`${t.title} ${i + 1}`} /> : <input type="text" dir={rtl ? 'rtl' : 'auto'} value={x} onChange={e => onChange(L.map((y, j) => (j === i ? e.target.value : y)))} aria-label={`${t.title} ${i + 1}`} />}<span className={s.sideBtns}><button type="button" aria-label="Move up" disabled={!i} onClick={() => { const a = [...L]; a.splice(i - 1, 0, ...a.splice(i, 1)); onChange(a); }}><i className={s.up} /></button><button type="button" aria-label="Take out" onClick={() => onChange(L.filter((_, j) => j !== i))}>×</button></span></div>)}<button type="button" className={s.add} onClick={() => onChange([...L, ''])}>+ Add</button></div>; }
    else { wide = true; body = <Items {...{ t, value, onChange, path, parent, c }} />; }
  } else if (k === 'object') {
    const inner = <Boxes t={t} value={value ?? {}} onChange={v => onChange({ _type: S.TYPES[t.type] ? t.type : t.name, ...v })} path={path} c={c} />;
    body = t.type === 'seo' ? <><Google v={value ?? {}} ar={/Ar$/.test(t.name) || c.doc.language === 'ar'} doc={c.doc} />{inner}</> : inner; wide = true;
  }
  return <div className={`${s.field} ${k === 'object' ? s.group : ''}`} ref={ref} data-hot={hot && !wide ? '' : undefined} data-field={t.name}><label className={s.name} htmlFor={id}>{t.title}{t.required ? <span> needed</span> : null}</label>{t.description ? <p className={s.hint}>{t.description}</p> : null}{body}</div>;
}

/** all boxes of an object */
export function Boxes({ t, value, onChange, path, c, group }: { t: Any; value: Any; onChange: (v: Any) => void; path: string; c: Ctx; group?: string }) {
  const F = (S.fieldsOf(t) ?? []).filter(x => shown(x, c.doc, value) && (!group || (Array.isArray(x.group) ? x.group : [x.group]).includes(group)));
  if (t.locked === undefined && S.kindOf(t) === 'photo') return <Photo value={value} onChange={onChange} c={c} needed />;
  return <>{F.map(x => <Field key={x.name} t={x} value={value?.[x.name]} parent={value} path={path ? `${path}.${x.name}` : x.name} c={c} onChange={v => { const o = { ...value }; if (v === undefined) delete o[x.name]; else o[x.name] = v; onChange(o); }} />)}{F.length ? null : <p className={s.hint}>There is nothing to fill in here.</p>}</>;
}
