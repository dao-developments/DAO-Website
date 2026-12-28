'use client';
/* /admin: sign in, then the website itself opens. The list on the left goes to pages, adds things and publishes; a click on the
   website opens its box on the right. Everything typed is kept as a draft at once; visitors see it only after Publish. */
/* eslint-disable @typescript-eslint/no-explicit-any, @next/next/no-img-element */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as S from '@/lib/admin/schema.mjs';
import { hear, say as post, type Down, type Up } from '@/components/edit/talk';
import type { Item } from '@/components/edit/tag';
import { Boxes, shown, type Ctx } from './Fields';
import s from './admin.module.css';
import { NAMES, ORDER, PAGES, Problem, ask, at, blank, itemTitle, likeTheOthers, nameOf, newKey, onSignedOut, ownDesign, pageOf, put, screenOf, send, slugOf, small, steps, tell, typeAt, way, when, written, type Any } from './tools';

type Me = { id: string; email: string; name: string; role: 'admin' | 'editor' };
type Change = { id: string; type: string; name: string; slug?: string; language?: string; kind?: string; by: string; at: string; live: boolean };
type Thing = { id: string; type: string; name: string; ar?: string; slug?: string; language?: string; kind?: string; layout?: string; date?: string; photo?: string };
type Entry = { id: string; type: string; rev: number; body: Any; published: boolean; changed: boolean; by: string | null; at: string | null };
type Spot = { id: string; path: string };

export default function Admin() {
  const [me, setMe] = useState<Me | null>(null), [mode, setMode] = useState<'wait' | 'in' | 'first' | 'join' | 'ok' | 'down'>('wait'), [who, setWho] = useState<{ email: string; name: string } | null>(null), [why, setWhy] = useState('');
  const link = useRef('');
  const look = useCallback(async () => {
    try {
      const h = new URLSearchParams(location.hash.slice(1)); if (h.get('join')) { link.current = h.get('join')!; history.replaceState(null, '', location.pathname); }
      if (link.current) { const w = await tell('whose', { link: link.current }); if (w.link) { setWho(w.link); setMode('join'); return; } link.current = ''; setWhy('This link has expired or was already used. Ask for a new one.'); }
      const r = await ask('me'); if (r.me) { await tell('begin'); setMe(r.me); setMode('ok'); } else setMode(r.first ? 'first' : 'in');
    } catch (e) { setWhy((e as Error).message); setMode('down'); }
  }, []);
  useEffect(() => { onSignedOut(() => { setWhy('You were signed out. Please sign in again; what you typed until now is kept.'); setMode('in'); }); look(); }, [look]);
  if (mode === 'wait') return <div className={s.door}><Logo /></div>;
  if (mode === 'ok' && me) return <Desk me={me} leave={async () => { await tell('sign-out').catch(() => {}); setMe(null); setWhy(''); setMode('in'); }} />;
  if (mode === 'down') return <div className={s.door}><div className={s.card}><Logo /><h1>/admin cannot open</h1><p className={s.err}>{why}</p><button className={s.big} onClick={() => { setWhy(''); setMode('wait'); look(); }}>Try again</button></div></div>;
  return <Door mode={mode} who={who} why={why} link={link.current} done={() => { link.current = ''; setWhy(''); setMode('wait'); look(); }} other={() => { link.current = ''; setMode('in'); }} />;
}
const Logo = () => <img className={s.logo} src="/img/logo-g-en.png" alt="Dar Al Omran, Rasem Badran" />;

function Door({ mode, who, why, link, done, other }: { mode: 'in' | 'first' | 'join' | string; who: { email: string; name: string } | null; why: string; link: string; done: () => void; other: () => void }) {
  const [v, set] = useState<Any>({}), [err, setErr] = useState(''), [busy, setBusy] = useState(false), up = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) => set(x => ({ ...x, [k]: e.target.value })), fresh = mode !== 'in';
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(''); if (fresh && v.password !== v.again) return setErr('The two passwords are not the same.'); setBusy(true);
    try { if (mode === 'in') await tell('sign-in', { email: v.email, password: v.password }); else if (mode === 'join') await tell('accept', { link, password: v.password }); else await tell('first', { key: v.key, email: v.email, name: v.name, password: v.password }); done(); } catch (x) { setErr((x as Error).message); setBusy(false); }
  };
  const box = (k: string, label: string, type = 'text', auto = 'off') => <label className={s.name} key={k}>{label}<input type={type} name={k} autoComplete={auto} required={k !== 'name'} value={v[k] ?? ''} onChange={up(k)} /></label>;
  return (
    <div className={s.door}><form className={s.card} onSubmit={go} method="post">
      <Logo /><h1>{mode === 'in' ? 'Sign in to edit the website' : mode === 'join' ? `Welcome${who?.name ? ', ' + who.name : ''}` : 'The first administrator'}</h1>
      {mode === 'join' ? <p className={s.hint}>Choose a password for {who?.email}. At least 12 characters: a few words together are easy to remember.</p> : null}
      {mode === 'first' ? <p className={s.hint}>Nobody can sign in yet. Enter the setup key from the server settings and choose your own password (at least 12 characters).</p> : null}
      {mode === 'first' ? <>{box('key', 'Setup key', 'password')}{box('name', 'Your name', 'text', 'name')}</> : null}
      {mode === 'join' ? <input type="email" name="email" autoComplete="username" value={who?.email ?? ''} readOnly hidden /> : box('email', 'Email', 'email', 'username')}
      {box('password', 'Password', 'password', fresh ? 'new-password' : 'current-password')}{fresh ? box('again', 'Password again', 'password', 'new-password') : null}
      {err || why ? <p className={s.err} role="alert">{err || why}</p> : null}
      <button className={s.big} disabled={busy}>{busy ? 'One moment…' : mode === 'in' ? 'Sign in' : 'Save and open the website'}</button>
      {mode === 'join' ? <button type="button" className={s.link} onClick={other}>I already have a password</button> : null}
      {mode === 'in' ? <p className={s.hint}>Forgot your password? Ask an administrator of the website for a new sign-in link.</p> : null}
    </form></div>
  );
}

/* ---- the entry that is open: typed text is kept at once here and half a second later on the server ---- */
function useEntry(onSaved: (e: Entry, was: Any) => void, say: (t: string, bad?: boolean) => void) {
  const [e, setE] = useState<Entry | null>(null), [state, setState] = useState<'saved' | 'saving' | 'failed'>('saved');
  const cur = useRef<Entry | null>(null), last = useRef<Any | null>(null), t = useRef(0), run = useRef<Promise<void> | null>(null), dirty = useRef(false), saved = useRef(onSaved); saved.current = onSaved;
  const show = (x: Entry | null) => { cur.current = x; setE(x); };
  const flush = useCallback(async (): Promise<void> => {
    clearTimeout(t.current); if (run.current) { await run.current; } if (!dirty.current || !cur.current) return;
    const c = cur.current, sent = c.body, was = last.current!; dirty.current = false; setState('saving');
    run.current = (async () => {
      try { const r: Entry = await tell('save', { id: c.id, rev: c.rev, body: sent }); last.current = r.body; if (cur.current?.id === c.id) show({ ...r, body: cur.current.body === sent ? r.body : cur.current.body }); setState(dirty.current ? 'saving' : 'saved'); saved.current(r, was); }
      catch (x) {
        const p = x as Problem; if (p.status === 409) { dirty.current = false; try { const r: Entry = await ask('entry', { id: c.id }); last.current = r.body; if (cur.current?.id === c.id) show(r); setState('saved'); } catch { /* shown below */ } } else { dirty.current = true; setState('failed'); }
        say(p.message, true); throw x;
      } finally { run.current = null; }
    })();
    await run.current; if (dirty.current) await flush();
  }, [say]);
  const change = useCallback((f: (b: Any) => Any) => { if (!cur.current) return; show({ ...cur.current, body: f(cur.current.body) }); dirty.current = true; setState('saving'); clearTimeout(t.current); t.current = window.setTimeout(() => { flush().catch(() => {}); }, 500); }, [flush]);
  const open = useCallback(async (id: string | null) => { if (cur.current?.id === id) return cur.current; await flush(); if (!id) { show(null); return null; } const r: Entry = await ask('entry', { id }); last.current = r.body; show(r); setState('saved'); return r; }, [flush]);
  const again = useCallback(async () => { const id = cur.current?.id; if (!id || dirty.current) return; try { const r: Entry = await ask('entry', { id }); if (cur.current?.id === id && !dirty.current) { last.current = r.body; show(r); } } catch { if (!dirty.current) show(null); } }, []);
  useEffect(() => { const f = (x: BeforeUnloadEvent) => { if (dirty.current || run.current) x.preventDefault(); }; addEventListener('beforeunload', f); return () => removeEventListener('beforeunload', f); }, []);
  const drop = useCallback(() => { clearTimeout(t.current); dirty.current = false; show(null); setState('saved'); }, []);
  return { e, state, change, open, flush, again, drop, cur };
}

type Side = null | 'entry' | 'people' | 'bin' | 'me';
function Desk({ me, leave }: { me: Me; leave: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null), [path, setPath] = useState('/en'), here = useRef(path); here.current = path;
  const [first] = useState(() => { const p = new URLSearchParams(location.search).get('at') ?? ''; return /^\/(en|ar)(\/[\w\-/]*)?$/.test(p) ? p : '/en'; });
  const [changes, setChanges] = useState<Change[]>([]), [list, setList] = useState<Thing[]>([]), [ready, setReady] = useState(false), [side, setSide] = useState<Side>(null), [spot, setSpot] = useState<Spot | null>(null);
  const [edit, setEdit] = useState(true), [phone, setPhone] = useState(false), [adding, setAdding] = useState<{ sector: string } | null>(null), [looks, setLooks] = useState(false), [asking, setAsking] = useState(false), [note, setNote] = useState<{ t: string; bad?: boolean; undo?: () => void } | null>(null), [menu, setMenu] = useState(false), [panel, setPanel] = useState(() => !matchMedia('(max-width: 960px)').matches);
  const say = useCallback((t: string, bad?: boolean, undo?: () => void) => setNote({ t, bad, undo }), []);
  useEffect(() => { if (!note) return; const x = setTimeout(() => setNote(null), note.bad || note.undo ? 9000 : 4500); return () => clearTimeout(x); }, [note]);
  const down = useCallback((m: Down) => { const w = frame.current?.contentWindow; if (w) post(w, m); }, []);
  const state = useCallback(async () => { try { const r = await ask('state'); setChanges(r.changes); setList(r.list); setReady(true); } catch (e) { if ((e as Problem).status !== 401) say((e as Error).message, true); } }, [say]);
  const [, l = 'en', ...rest] = path.split('/'), page = rest.join('/'), ar = l === 'ar', [dir, slug] = rest;
  const go = useCallback((p: string) => { if (matchMedia('(max-width: 960px)').matches) setPanel(false); if (p !== here.current) down({ dao: 'go', path: p }); }, [down]);

  const saved = useCallback((e: Entry, was: Any) => {
    state(); const a = pageOf({ id: e.id, type: e.type, slug: was.slug?.current, language: was.language }, here.current.split('/')[1]), b = pageOf({ id: e.id, type: e.type, slug: e.body.slug?.current, language: e.body.language }, here.current.split('/')[1]);
    /* the address of the page shown was changed: follow it */
    if (a !== b && here.current === a) down({ dao: 'go', path: b }); else down({ dao: 'again' });
  }, [state, down]);
  const E = useEntry(saved, say), { open: openEntry, change, flush, again } = E;
  const open = useCallback(async (id: string, p = '', show = false) => { try { const r = await openEntry(id); if (!r) return; setSpot({ id, path: p }); setSide('entry'); if (matchMedia('(max-width: 960px)').matches) setPanel(false); if (show && p) down({ dao: 'show', spot: [id, r.type, p] }); } catch (e) { say((e as Error).message, true); } }, [openEntry, down, say]);
  const shut = useCallback(async () => { try { await flush(); } catch { return; } setSide(null); setSpot(null); await openEntry(null); }, [flush, openEntry]);

  /** changes one entry, open beside the page or not */
  const alter = useCallback(async (id: string, f: (b: Any) => Any) => {
    await flush(); if (E.cur.current?.id === id) { change(f); await flush(); return; }
    const r: Entry = await ask('entry', { id }), e: Entry = await tell('save', { id, rev: r.rev, body: f(r.body) }); saved(e, r.body);
  }, [E.cur, change, flush, saved]);
  /** changes a list in an entry; what it was can be put back */
  const lines = useCallback(async (id: string, list: string, f: (L: Any[], b: Any) => Any[], said: string, also?: () => Promise<(() => Promise<void>) | undefined>) => {
    const L = steps(list); let was: Any[] | undefined, made: Any[] = []; await alter(id, b => { was = at(b, L); made = f([...(was ?? [])], b); return put(b, L, made); });
    const back = await also?.();
    say(said, false, () => { alter(id, b => (JSON.stringify(at(b, L)) === JSON.stringify(made) ? put(b, L, was) : b)).then(() => back?.()).then(() => say('Put back.'), e => say((e as Error).message, true)); });
  }, [alter, say]);

  /* an item was moved on the page */
  const moved = useCallback(async (item: Item, near: string, after: boolean) => {
    try {
      const order = item[0].startsWith('order-'), id = (k: string, L: Any[]) => (k.startsWith('new:') ? k.slice(4) : L.find(x => x._key === k)?._ref as string | undefined); let from: string | undefined, to: string | undefined;
      await lines(item[0], item[2], L => {
        /* something new has no place in the order yet: new projects stand before all others, new entries of other kinds after them */
        from = order ? id(item[3], L) : undefined; to = order ? id(near, L) : undefined;
        for (const k of [item[3], near]) if (k.startsWith('new:') && !L.some(x => x._ref === k.slice(4))) { const x = { _key: newKey(), _type: 'reference', _ref: k.slice(4) }; if (item[0] === 'order-project') L.unshift(x); else L.push(x); }
        const is = (k: string) => (x: Any) => (k.startsWith('new:') ? x._ref === k.slice(4) : x._key === k), i = L.findIndex(is(item[3])); if (i === -1) return L; const [x] = L.splice(i, 1), j = L.findIndex(is(near)); L.splice(j === -1 ? i : j + (after ? 1 : 0), 0, x); return L;
      }, 'Moved. Visitors see it after you publish.', async () => {
        /* the gallery of Our Work shows the highlighted projects first: one put among them becomes one of them, and the other way round */
        if (item[0] !== 'order-project' || !from || !to) return; const me = from, [a, b]: Entry[] = await Promise.all([ask('entry', { id: me }), ask('entry', { id: to })]), was = a.body.highlighted; if (!!was === !!b.body.highlighted) return;
        await alter(me, x => put(x, ['highlighted'], b.body.highlighted ? true : undefined)); return () => alter(me, x => put(x, ['highlighted'], was));
      });
    } catch (e) { say((e as Error).message, true); }
  }, [lines, alter, say]);
  /* a new part after an item, or at the end of a list */
  const [part, setPart] = useState<{ item: Item; kinds: Any[] } | null>(null);
  const insert = useCallback(async (item: Item, m: Any, more: Any = {}) => {
    setPart(null); const x = { ...blank(m), ...more };
    try { await openEntry(item[0]); await lines(item[0], item[2], L => { const i = L.findIndex(y => y._key === item[3]); L.splice(i === -1 ? L.length : i + 1, 0, x); return L; }, 'Added. Fill it in beside the page.'); await open(item[0], `${item[2]}[_key=="${x._key}"]`, true); setTimeout(() => document.querySelector<HTMLElement>('aside [data-field] textarea, aside [data-field] input[type=text]')?.focus(), 150); } catch (e) { say((e as Error).message, true); }
  }, [openEntry, lines, open, say]);
  const more = useCallback(async (item: Item) => {
    try { const r: Entry = await ask('entry', { id: item[0] }), t = typeAt(r.type, r.body, steps(item[2])), M = t ? S.membersOf(t) : []; if (!M.length) return;
      if (item[2] === 'caseStudy.blocks') setPart({ item, kinds: M }); else await insert(item, M[0], /^sections/.test(item[2]) && !item[2].includes('[') ? { title: /Ar$/.test(item[2]) ? 'قسم جديد' : 'New section', body: [] } : {});
    } catch (e) { say((e as Error).message, true); }
  }, [insert, say]);
  const taken = useCallback(async (item: Item) => { try { if (E.cur.current?.id === item[0]) setSpot({ id: item[0], path: item[2] }); await lines(item[0], item[2], L => L.filter(x => x._key !== item[3]), 'Taken out.'); } catch (e) { say((e as Error).message, true); } }, [E.cur, lines, say]);
  /* photos chosen on this computer, put at the end of a project's photos */
  const picker = useRef<HTMLInputElement>(null), whose = useRef('');
  const photos = async (files: File[]) => {
    const id = whose.current, L: Any[] = []; if (!id || !files.length) return;
    try { for (const [i, f] of files.entries()) { say(files.length > 1 ? `Uploading photo ${i + 1} of ${files.length} …` : 'Uploading the photo …'); L.push({ _key: newKey(), _type: 'photo', path: (await send(f)).path }); } } catch (e) { say((e as Error).message, true); if (!L.length) return; }
    try { await lines(id, 'photos', x => [...x.filter(p => p.path), ...L], L.length > 1 ? `${L.length} photos added. Drag them on the page to change their places.` : 'Photo added.'); } catch (e) { say((e as Error).message, true); }
  };

  useEffect(() => { state(); const f = () => { if (document.visibilityState === 'visible') { state(); again(); } }; document.addEventListener('visibilitychange', f); const t = setInterval(() => { if (document.visibilityState === 'visible') state(); }, 30_000); return () => { document.removeEventListener('visibilitychange', f); clearInterval(t); }; }, [state, again]);
  useEffect(() => hear<Up>(() => frame.current?.contentWindow, m => {
    if (m.dao === 'here') { setPath(m.path); history.replaceState(null, '', m.path === '/en' ? '/admin' : `/admin?at=${m.path}`); }
    if (m.dao === 'open') open(m.spot[0], m.spot[2]);
    if (m.dao === 'move') moved(m.item, m.near, m.after);
    if (m.dao === 'add') more(m.item);
    if (m.dao === 'drop') taken(m.item);
    if (m.dao === 'photos') { whose.current = m.id; picker.current?.click(); }
    if (m.dao === 'new') setAdding({ sector: S.SECTORS.some(x => x.value === m.sector) ? m.sector : '' });
  }), [open, moved, more, taken]);
  useEffect(() => { down({ dao: 'edit', on: edit }); }, [edit, path, down]);

  const mine = useMemo(() => (slug ? list.find(x => ({ work: 'project', post: 'post', careers: 'job' } as Any)[dir] === x.type && x.slug === slug && (x.type !== 'post' || x.language === l)) : undefined), [list, dir, slug, l]);
  const settings = () => { if (mine) open(mine.id, 'slug'); else if (page === 'faq') open('faq'); else if (!slug) open('page-' + (page || 'home')); };
  const add = async (type: string, x: Any = {}) => {
    const d = new Date().toISOString().slice(0, 10), start: Any = { post: { language: l, kind: 'news', date: d }, award: { year: d.slice(0, 4) }, person: { group: 'T' }, job: { date: d } };
    try { const r = await tell('create', { body: { _type: type, ...start[type], ...x } }); await state(); go(pageOf({ id: r.id, type }, l)); await open(r.id); } catch (e) { say((e as Error).message, true); }
  };
  const publish = async (ids: string[]) => { try { await flush(); const r = await tell('publish', { ids }); say(r.n === 1 ? 'Published. Visitors see it now.' : `${r.n} changes published. Visitors see them now.`); setAsking(false); await state(); await again(); down({ dao: 'again' }); } catch (e) { say((e as Error).message, true); } };
  const refreshAll = async () => { await state(); await again(); down({ dao: 'again' }); };
  const thing = useCallback((id: string) => list.find(x => x.id === id), [list]);

  return (
    <div className={s.desk} data-side={side ? '' : undefined} data-panel={panel ? '' : undefined}>
      <header className={s.top}>
        <button className={s.icon} onClick={() => setPanel(!panel)} aria-label="Show or hide the list" aria-expanded={panel}><i className={s.bars} /></button>
        <img src="/img/logo-g-en.png" alt="DAO" />
        <span className={s.where} title="The page shown">{path}</span>
        <label className={s.check} title="Off: links and menus work as for visitors"><input type="checkbox" className={s.switch} checked={edit} onChange={e => setEdit(e.target.checked)} data-testid="edit" /><span>Click to edit</span></label>
        <div className={s.seg}><button aria-pressed={!phone} onClick={() => setPhone(false)}>Computer</button><button aria-pressed={phone} onClick={() => setPhone(true)}>Phone</button></div>
        <a className={s.quiet} href={path} target="_blank" rel="noopener">Open with motion</a>
        <span className={s.sp} />
        {side === 'entry' ? <span className={s.saved} data-state={E.state} data-testid="saved">{E.state === 'saving' ? 'Saving…' : E.state === 'failed' ? 'Not saved' : 'Saved as draft'}</span> : null}
        <button className={s.big} disabled={!changes.length} onClick={() => setAsking(true)} data-testid="publish-all">{changes.length ? `Publish ${changes.length === 1 ? '1 change' : changes.length + ' changes'}` : 'Everything is published'}</button>
      </header>
      <nav className={s.panel} data-pane aria-label="Website">
        <div className={s.seg}><button aria-pressed={!ar} onClick={() => go('/en' + (page ? '/' + page : ''))}>English</button><button aria-pressed={ar} onClick={() => go('/ar' + (page ? '/' + page : ''))} lang="ar">العربية</button></div>
        <button className={s.big} onClick={() => setAdding({ sector: '' })} data-testid="add-project">+ Add a project</button>
        <div className={s.menuBox}><button className={s.btn} onClick={() => setMenu(!menu)} aria-expanded={menu} data-testid="add-other">+ Add something else</button>
          {menu ? <div className={s.kinds} onClick={() => setMenu(false)}><button onClick={() => add('post', { kind: 'news' })}>News</button><button onClick={() => add('post', { kind: 'blog' })}>Blog</button><button onClick={() => add('award')}>Award</button><button onClick={() => add('person')}>Person</button><button onClick={() => add('client')}>Client</button><button onClick={() => add('job')}>Job</button><button onClick={() => add('book')}>Publication</button></div> : null}</div>
        {changes.length ? <div className={s.pending}><b>{changes.length === 1 ? '1 change is not published yet' : `${changes.length} changes are not published yet`}</b>{changes.slice(0, 5).map(c => <button key={c.id} onClick={() => { go(pageOf(c, l)); open(c.id); }}>{c.name}</button>)}{changes.length > 5 ? <small>and {changes.length - 5} more</small> : null}</div> : <p className={s.hint}>Click any text or photo on the website to change it. To use the website’s own links and menus, switch off “Click to edit” above.</p>}
        <h2>This page</h2>
        {!slug || mine ? <Row on={false} go={settings} id="page-settings">{slug ? 'Address, Google and sharing' : page === 'faq' ? 'Questions, Google and sharing' : 'Google and sharing'}</Row> : null}
        {mine?.type === 'project' ? <Row go={() => setLooks(true)} id="page-looks">Change how this page looks</Row> : null}
        {mine?.type === 'project' ? <Row go={() => open(mine.id, mine.layout === 'case' ? 'caseStudy.blocks' : ar ? 'sectionsAr' : 'sectionsEn')} id="page-sections">Add, move or remove sections</Row> : null}
        {mine?.type === 'project' && mine.layout !== 'case' ? <Row go={() => open(mine.id, 'photos')} id="page-photos">Add, move or remove photos</Row> : null}
        {mine && mine.type !== 'project' ? <Row go={() => open(mine.id, 'body')} id="page-text">Text and photos</Row> : null}
        {!page ? <Row go={() => open('page-home', 'sections')} id="page-sections">Move or hide sections</Row> : null}
        {ORDER[page] ? <Row go={() => open('order-' + ORDER[page])} id="page-order">{page === 'about' ? 'Change the order of clients' : 'Change the order'}</Row> : null}
        <h2>Pages</h2>
        {PAGES.map(([p, t]) => <Row key={p} on={page === p} go={() => go(`/${l}${p ? '/' + p : ''}`)}>{t}</Row>)}
        <Find list={list} ar={ar} ready={ready} go={x => { go(pageOf(x, l)); open(x.id); }} />
        <h2>Whole website</h2>
        <Row go={() => open('copy-fixed-site')}>Header, menu and footer</Row>
        <Row go={() => open('company')} id="company">Company details for Google and AI</Row>
        <h2>{me.name || me.email}</h2>
        {me.role === 'admin' ? <Row go={() => { shut().then(() => setSide('people')); }} id="people">People who can edit</Row> : null}
        <Row go={() => { shut().then(() => setSide('bin')); }} id="bin">Removed things</Row>
        {me.role === 'admin' ? <a className={s.item0} href="/admin/api/backup" download>Download a backup</a> : null}
        <Row go={() => { shut().then(() => setSide('me')); }}>Change my password</Row>
        <Row go={async () => { try { await flush(); } catch { return; } leave(); }} id="sign-out">Sign out</Row>
      </nav>
      <main className={s.stage} data-phone={phone ? '' : undefined}><iframe ref={frame} src={first} title="The website" /></main>
      {side ? <aside className={s.side} data-pane key={side + (spot?.id ?? '')}>
        {side === 'entry' && E.e && spot ? <Form e={E.e} spot={spot} me={me} list={list} setSpot={p => setSpot({ id: spot.id, path: p })} change={change} shut={shut} say={say} down={down} thing={thing} publish={() => publish([spot.id])} after={async gone => { if (gone) { E.drop(); setSide(null); setSpot(null); if (mine?.id === spot.id) go(pageOf({ id: '', type: mine.type }, l)); } await refreshAll(); }} flush={flush} /> : null}
        {side === 'people' ? <People me={me} shut={shut} say={say} /> : null}{side === 'bin' ? <Bin shut={shut} say={say} back={async id => { await refreshAll(); await open(id); }} /> : null}{side === 'me' ? <Password shut={shut} say={say} /> : null}
      </aside> : null}
      {adding ? <AddProject shut={() => setAdding(null)} sector={adding.sector} list={list} made={async (id, sl) => { setAdding(null); await shut(); await state(); go(`/${l}/work/${sl}`); say('Your project is here. Click each orange box to fill it in.'); }} /> : null}
      {looks && mine ? <Looks now={mine.layout === 'case' ? 'case' : 'standard'} shut={() => setLooks(false)} choose={async k => { setLooks(false); try { await alter(mine.id, b => ({ ...b, layout: k, ...(k === 'case' && !b.caseStudy?.blocks?.length ? { caseStudy: ownDesign(b) } : {}) })); say(k === 'case' ? 'This page is now yours to design. Point at a part to move it, add after it or take it out.' : 'This page looks like the other projects again.'); } catch (e) { say((e as Error).message, true); } }} /> : null}
      {part ? <Dialog title="What would you like to add?" shut={() => setPart(null)}><div className={s.parts}>{part.kinds.map(m => <button type="button" key={m.type} onClick={() => insert(part.item, m)}><b>{S.titleOfType(m)}</b><small>{PARTS[m.type]}</small></button>)}</div></Dialog> : null}
      <input ref={picker} type="file" multiple hidden accept="image/jpeg,image/png,image/webp,image/avif,image/tiff,image/svg+xml" onChange={e => { const f = [...(e.target.files ?? [])]; e.target.value = ''; photos(f); }} data-testid="picker" />
      {asking ? <Dialog title="Publish these changes?" shut={() => setAsking(false)}><p>Visitors will see:</p><ul className={s.what}>{changes.map(c => <li key={c.id}><small>{NAMES[c.type]}</small> {c.name}{c.live ? '' : ' (new)'}<small> {c.by}, {when(c.at)}</small></li>)}</ul><div className={s.row}><button className={s.btn} onClick={() => setAsking(false)}>Not yet</button><button className={s.big} onClick={() => publish(changes.map(c => c.id))} data-testid="publish-yes">Publish</button></div></Dialog> : null}
      {note ? <div className={s.note} data-bad={note.bad ? '' : undefined} role="status">{note.t}{note.undo ? <button className={s.undo} onClick={() => { const f = note.undo!; setNote(null); f(); }} data-testid="undo">Undo</button> : null}<button aria-label="Close" onClick={() => setNote(null)}>×</button></div> : null}
    </div>
  );
}
const Row = ({ on, go, children, id }: { on?: boolean; go: () => void; children: React.ReactNode; id?: string }) => <button className={s.item0} data-on={on ? '' : undefined} onClick={go} data-testid={id}>{children}</button>;

function Find({ list, ar, ready, go }: { list: Thing[]; ar: boolean; ready: boolean; go: (x: Thing) => void }) {
  const [q, setQ] = useState(''), t = q.trim().toLowerCase(), hit = t ? list.filter(x => `${x.name} ${x.ar ?? ''}`.toLowerCase().includes(t)).slice(0, 14) : [];
  return <><h2>Find</h2><input className={s.find} placeholder={ready ? `A project, person, article … (${list.length})` : 'One moment…'} value={q} onChange={e => setQ(e.target.value)} aria-label="Find a project, person or article" data-testid="find" />{hit.map(x => <button key={x.id} className={s.found} onClick={() => go(x)}>{x.photo ? <img src={small(x.photo, 64)} alt="" /> : null}<span>{(ar && x.ar) || x.name}<small>{NAMES[x.type]}{x.language ? (x.language === 'ar' ? ', Arabic' : ', English') : ''}</small></span></button>)}{t && !hit.length ? <p className={s.hint}>Nothing found.</p> : null}</>;
}

function Form({ e, spot, me, list, setSpot, change, shut, say, down, thing, publish, after, flush }: { e: Entry; spot: Spot; me: Me; list: Thing[]; setSpot: (p: string) => void; change: (f: (b: Any) => Any) => void; shut: () => void; say: Ctx['say']; down: (m: Down) => void; thing: (id: string) => Thing | undefined; publish: () => void; after: (gone: boolean) => Promise<void>; flush: () => Promise<void> }) {
  const T = S.TYPES[e.type], sc = useMemo(() => screenOf(e.type, e.body, spot.path), [e.type, e.body, spot.path]), t = sc.base.length ? typeAt(e.type, e.body, sc.base) ?? T : T, value = at(e.body, sc.base), groups = !sc.base.length ? (T.groups as Any[] | undefined) : undefined;
  const tabOf = useCallback((box: string) => { const g = T.fields.find((x: Any) => x.name === box)?.group; return Array.isArray(g) ? g[g.length - 1] : g; }, [T]);
  const [tab, setTab] = useState<string | undefined>(() => tabOf(sc.box) ?? groups?.[0]?.name), [old, setOld] = useState<Any[] | null>(null), [sure, setSure] = useState<'' | 'discard' | 'remove'>(''), pane = useRef<HTMLDivElement>(null);
  useEffect(() => { const g = tabOf(sc.box); if (g) setTab(g); }, [spot, sc.box, tabOf]);
  const inner = steps(spot.path).slice(sc.base.length), key = inner.find(x => typeof x === 'object') as { k: string } | undefined, single = S.SINGLE.includes(e.type), name = nameOf(e.body);
  const c: Ctx = { doc: e.body, admin: me.role === 'admin', focus: sc.box, focusKey: key?.k, say, find: id => { const x = thing(id); return x && { name: x.name, photo: x.photo }; }, projects: list.filter(x => x.type === 'project'), open: p => { setSpot(p); down({ dao: 'show', spot: [e.id, e.type, p] }); } };
  const title = sc.trail.length ? itemTitle(t, value) : name, head = useRef<HTMLDivElement>(null);
  /* the tools of the article stay just under the title, however long it is */
  useEffect(() => { const h = head.current!, o = new ResizeObserver(() => h.parentElement?.style.setProperty('--head', h.offsetHeight + 'px')); o.observe(h); return () => o.disconnect(); }, []);
  const act = async (f: () => Promise<unknown>, gone: boolean, done: string) => { try { await flush().catch(() => {}); await f(); setSure(''); setOld(null); await after(gone); say(done); } catch (x) { say((x as Error).message, true); } };
  return (
    <>
      <div className={s.head} ref={head}>
        <div className={s.crumbs}>{sc.trail.length ? <button className={s.link} onClick={() => setSpot(String(sc.base.find(x => typeof x === 'string') ?? ''))} data-testid="crumb">{name}</button> : <small>{T.title}</small>}{sc.trail.slice(0, -1).map(x => <button key={written(x.base)} className={s.link} onClick={() => setSpot(written(x.base))}>{x.title.slice(0, 28)}</button>)}</div>
        <button className={s.icon} onClick={shut} aria-label="Close" data-testid="shut">×</button>
        <h1 dir={way(title)}>{title}</h1>
      </div>
      {groups ? <div className={s.tabs}>{groups.filter(g => T.fields.some((x: Any) => [x.group].flat().includes(g.name) && shown(x, e.body, e.body))).map(g => <button key={g.name} aria-pressed={tab === g.name} onClick={() => { setTab(g.name); }}>{g.title}</button>)}</div> : null}
      <div className={s.boxes} ref={pane}><Boxes key={e.id + written(sc.base)} t={t} value={value ?? {}} path={written(sc.base)} group={groups ? tab : undefined} c={c} onChange={v => change(b => put(b, sc.base, v))} /></div>
      <footer className={s.foot}>
        {old ? <div className={s.old}><b>Earlier versions</b>{old.length ? old.map(v => <div key={v.n}><span>{when(v.at)}<small>{{ first: 'As it was at the start', published: 'Published', dropped: 'Changes taken back', removed: 'Removed' }[v.what as string]}{v.who ? ` by ${v.who}` : ''}</small></span><button className={s.btn} onClick={() => act(() => tell('restore', { id: e.id, n: v.n }), false, 'The earlier version is back as a draft.')}>Bring back</button></div>) : <p className={s.hint}>There are none yet. One is kept each time you publish.</p>}<button className={s.link} onClick={() => setOld(null)}>Close</button></div> : null}
        {sure ? <div className={s.old}><b>{sure === 'discard' ? (e.published ? 'Take back all changes that are not published?' : 'Throw this draft away?') : `Remove “${name}” from the website?`}</b><p className={s.hint}>{sure === 'discard' ? 'You can bring them back from “Earlier versions” or “Removed things”.' : 'Visitors stop seeing it at once. You can bring it back from “Removed things”.'}</p><div className={s.row}><button className={s.btn} onClick={() => setSure('')}>No, keep it</button><button className={s.big} onClick={() => (sure === 'discard' ? act(() => tell('discard', { id: e.id }), !e.published, 'Taken back.') : act(() => tell('remove', { id: e.id }), true, 'Removed from the website.'))} data-testid="sure">Yes</button></div></div> : null}
        <div className={s.row}><button className={s.big} disabled={!e.changed} onClick={publish} data-testid="publish-one">{e.changed ? 'Publish this' : 'Published'}</button>{e.changed ? <button className={s.quiet} onClick={() => setSure('discard')} data-testid="discard">{e.published ? 'Take back changes' : 'Throw away'}</button> : null}<button className={s.quiet} onClick={async () => { try { setOld((await ask('history', { id: e.id })).versions); } catch (x) { say((x as Error).message, true); } }} data-testid="history">Earlier versions</button>{!single && e.published ? <button className={s.quiet} onClick={() => setSure('remove')} data-testid="remove">Remove</button> : null}</div>
      </footer>
    </>
  );
}

function Dialog({ title, shut, children }: { title: string; shut: () => void; children: React.ReactNode }) {
  const r = useRef<HTMLDialogElement>(null); useEffect(() => { const d = r.current!; if (!d.open) d.showModal(); }, []);
  return <dialog ref={r} className={s.dialog} onCancel={e => { e.preventDefault(); shut(); }}><div className={s.head}><h1>{title}</h1><button className={s.icon} onClick={shut} aria-label="Close">×</button></div>{children}</dialog>;
}
const PARTS: Record<string, string> = { cb_act: 'Opens a new chapter', cb_sec: 'The title of a part', cb_lbl: 'A small title', cb_p: 'Running text', cb_stmt: 'One strong sentence', cb_q: 'A question in large type', cb_img: 'One photo, large', cb_imgs: 'Two or three photos side by side', cb_draw: 'A plan, section or sketch', cb_split: 'Text on one side, a photo on the other', cb_quote: 'Words of a person, with a portrait', cb_iq: 'Words over a photo', cb_rows: 'Several texts, each with a picture', cb_cards: 'Boxes side by side', cb_feat: 'Texts beside one picture', cb_tl: 'Years and what happened', cb_seq: 'Words in a row', cb_legend: 'Numbers and what they mean', cb_end: 'The last words of the page' };
const LAYOUTS: [string, string, string][] = [['standard', 'Like the other projects', 'Opening photo, facts, Challenge, Approach, Impact and photos, all laid out. You only fill it in.'], ['case', 'My own design', 'Choose every part and its place: texts, photo rows, quotes, timelines and more. The texts are in one language.']];
const Choices = ({ v, set }: { v: string; set: (k: string) => void }) => <div className={s.choose}>{LAYOUTS.map(([k, t, x]) => <label key={k} data-on={v === k ? '' : undefined}><input type="radio" name="layout" checked={v === k} onChange={() => set(k)} data-testid={'layout-' + k} /><span><b>{t}</b><small>{x}</small></span></label>)}</div>;
function Looks({ now, shut, choose }: { now: string; shut: () => void; choose: (k: string) => void }) {
  const [v, set] = useState(now);
  return <Dialog title="How should this page look?" shut={shut}><Choices v={v} set={set} /><p className={s.hint}>{now === 'standard' ? '“My own design” starts with the texts and photos this page has now. ' : ''}You can switch back at any time: nothing you wrote is lost.</p><p className={s.hint}>In both, point at a part of the page to move it, to add something after it or to take it out. In “Like the other projects”, each section also has a choice of no photo, one wide photo or two side by side.</p><button className={s.big} disabled={v === now} onClick={() => choose(v)} data-testid="looks-yes">Use this look</button></Dialog>;
}
function AddProject({ shut, list, made, sector }: { sector: string; shut: () => void; list: Thing[]; made: (id: string, slug: string) => void }) {
  const [v, set] = useState({ en: '', ar: '', layout: 'standard', sectors: (sector ? [sector] : []) as string[] }), [err, setErr] = useState(''), [busy, setBusy] = useState(false), up = (o: Partial<typeof v>) => set(x => ({ ...x, ...o }));
  const make = async (e: React.FormEvent) => {
    e.preventDefault(); if (!v.sectors.length) return setErr('Choose at least one sector.'); setBusy(true); const taken = new Set(list.filter(x => x.type === 'project').map(x => x.slug)), b = slugOf(v.en) || 'project'; let sl = b; for (let i = 2; taken.has(sl); i++) sl = `${b}-${i}`;
    try { const r = await tell('create', { body: { _type: 'project', nameEn: v.en.trim(), ...(v.ar.trim() ? { nameAr: v.ar.trim() } : {}), highlighted: true, slug: { _type: 'slug', current: sl }, sectors: v.sectors, layout: v.layout, ...(v.layout === 'case' ? { caseStudy: ownDesign({ nameEn: v.en.trim(), nameAr: v.ar.trim() }) } : likeTheOthers()) } }); made(r.id, sl); } catch (x) { setErr((x as Error).message); setBusy(false); }
  };
  return <Dialog title="Add a project" shut={shut}><form onSubmit={make}>
    <label className={s.name}>Name in English<input type="text" required autoFocus value={v.en} onChange={e => up({ en: e.target.value })} data-testid="name-en" /></label><label className={s.name}>Name in Arabic<input type="text" dir="rtl" value={v.ar} onChange={e => up({ ar: e.target.value })} /></label>
    <b className={s.name}>How should its page look?</b><Choices v={v.layout} set={k => up({ layout: k })} />
    <b className={s.name}>Sectors (at least one)</b><div className={s.checks}>{S.SECTORS.map(o => <label key={o.value}><input type="checkbox" checked={v.sectors.includes(o.value)} onChange={() => up({ sectors: v.sectors.includes(o.value) ? v.sectors.filter(x => x !== o.value) : [...v.sectors, o.value] })} />{o.title}</label>)}</div>
    {err ? <p className={s.err} role="alert">{err}</p> : null}<button className={s.big} disabled={busy || !v.en.trim()} data-testid="make-project">{busy ? 'Adding…' : 'Add the project'}</button><p className={s.hint}>Its page opens next, ready to fill in. It comes first in Our Work, and you can drag it to another place there. Visitors see it only after you publish.</p>
  </form></Dialog>;
}

const Head = ({ title, shut }: { title: string; shut: () => void }) => <div className={s.head}><h1>{title}</h1><button className={s.icon} onClick={shut} aria-label="Close">×</button></div>;
function People({ me, shut, say }: { me: Me; shut: () => void; say: Ctx['say'] }) {
  const [L, setL] = useState<Any[] | null>(null), [v, set] = useState({ name: '', email: '', role: 'editor' }), [link, setLink] = useState<{ who: string; url: string } | null>(null), [sure, setSure] = useState('');
  const load = useCallback(() => ask('people').then(r => setL(r.people), e => say(e.message, true)), [say]); useEffect(() => { load(); }, [load]);
  const act = async (f: () => Promise<any>, who?: string) => { try { const r = await f(); if (r?.link && who) setLink({ who, url: `${location.origin}/admin#join=${r.link}` }); setSure(''); await load(); return true; } catch (e) { say((e as Error).message, true); return false; } };
  return <><Head title="People who can edit" shut={shut} /><div className={s.boxes}>
    {link ? <div className={s.old}><b>Sign-in link for {link.who}</b><p className={s.hint}>Send it to this person only. It works once, for 3 days: they choose their own password with it.</p><input readOnly value={link.url} onFocus={e => e.target.select()} aria-label="Sign-in link" data-testid="link" /><div className={s.row}><button className={s.big} onClick={() => navigator.clipboard.writeText(link.url).then(() => say('Copied.'), () => say('Mark the link and copy it by hand.', true))}>Copy the link</button><button className={s.quiet} onClick={() => setLink(null)}>Done</button></div></div> : null}
    {(L ?? []).map(p => <div key={p.id} className={s.person}><span><b>{p.name || p.email}</b><small>{p.email}</small><small>{p.joined ? (p.seen_at ? `Last here ${when(p.seen_at)}` : '') : 'Has not chosen a password yet'}</small></span>
      <select value={p.role} disabled={p.id === me.id} onChange={e => act(() => tell('role', { id: p.id, role: e.target.value }))} aria-label={`What ${p.email} may do`}><option value="editor">Can edit</option><option value="admin">Administrator</option></select>
      {p.id === me.id ? null : <div className={s.row}><button className={s.quiet} onClick={() => act(() => tell('link', { id: p.id }), p.email)}>New sign-in link</button>{sure === p.id ? <button className={s.big} onClick={() => act(() => tell('dismiss', { id: p.id }))}>Yes, remove</button> : <button className={s.quiet} onClick={() => setSure(p.id)}>Remove</button>}</div>}</div>)}
    <form className={s.old} onSubmit={async e => { e.preventDefault(); if (await act(() => tell('invite', v), v.email)) set({ name: '', email: '', role: 'editor' }); }}><b>Invite someone</b><label className={s.name}>Name<input type="text" value={v.name} onChange={e => set({ ...v, name: e.target.value })} /></label><label className={s.name}>Email<input type="email" required value={v.email} onChange={e => set({ ...v, email: e.target.value })} data-testid="invite-email" /></label>
      <div className={s.choose}>{[['editor', 'Can edit', 'Changes and publishes everything on the website.'], ['admin', 'Administrator', 'Also invites and removes people, and downloads backups.']].map(([k, t, x]) => <label key={k} data-on={v.role === k ? '' : undefined}><input type="radio" name="role" checked={v.role === k} onChange={() => set({ ...v, role: k })} /><span><b>{t}</b><small>{x}</small></span></label>)}</div><button className={s.big} data-testid="invite">Make a sign-in link</button></form>
  </div></>;
}
function Bin({ shut, say, back }: { shut: () => void; say: Ctx['say']; back: (id: string) => Promise<void> }) {
  const [L, setL] = useState<Any[] | null>(null); useEffect(() => { ask('bin').then(r => setL(r.bin), e => say(e.message, true)); }, [say]);
  return <><Head title="Removed things" shut={shut} /><div className={s.boxes}>{L?.length ? L.map(x => <div key={x.id} className={s.person}><span><b>{x.name}</b><small>{NAMES[x.type]}, removed {when(x.at)}{x.who ? ` by ${x.who}` : ''}</small></span><button className={s.btn} onClick={async () => { try { await tell('restore', { id: x.id, n: +x.n }); await back(x.id); say('It is back as a draft. Publish it to show it to visitors.'); } catch (e) { say((e as Error).message, true); } }}>Bring back</button></div>) : <p className={s.hint}>{L ? 'Nothing was removed.' : 'One moment…'}</p>}</div></>;
}
function Password({ shut, say }: { shut: () => void; say: Ctx['say'] }) {
  const [v, set] = useState({ old: '', password: '', again: '' });
  return <><Head title="Change my password" shut={shut} /><form className={s.boxes} onSubmit={async e => { e.preventDefault(); if (v.password !== v.again) return say('The two passwords are not the same.', true); try { await tell('password', v); say('Your password is changed. Other devices are signed out.'); shut(); } catch (x) { say((x as Error).message, true); } }}>
    {([['old', 'Present password', 'current-password'], ['password', 'New password, at least 12 characters', 'new-password'], ['again', 'New password again', 'new-password']] as const).map(([k, t, a]) => <label key={k} className={s.name}>{t}<input type="password" required autoComplete={a} value={v[k]} onChange={e => set({ ...v, [k]: e.target.value })} /></label>)}<button className={s.big}>Change it</button></form></>;
}
