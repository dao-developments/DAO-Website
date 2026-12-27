/* The list beside the website: go to a page, add something new, open this page's settings, publish. */
import { AddIcon, CheckmarkIcon, CogIcon, DocumentsIcon, EarthGlobeIcon, ImagesIcon, LaunchIcon, SearchIcon, SortIcon } from '@sanity/icons';
import { Badge, Box, Button, Card, Dialog, Flex, Grid, Menu, MenuButton, MenuItem, Radio, Checkbox, Spinner, Stack, Text, TextInput, useToast } from '@sanity/ui';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useClient, useSchema, useWorkspace, validateDocument, useCurrentUser } from 'sanity';
import { usePresentationNavigate, usePresentationParams } from 'sanity/presentation';
import { API, SITE, TYPES, leftBehind, openPreview, pageOf, plainId } from '../preview.js';
import { SECTORS } from '../schema/index.js';

const PAGES = [['', 'Home', 'home'], ['about', 'Who we are', 'about'], ['school-of-thought', 'School of Thought', 'school-of-thought'], ['rasem-badran', 'Leadership', 'rasem-badran'], ['people', 'People', 'people'], ['expertise', 'Expertise', 'expertise'], ['awards', 'Awards', 'awards'], ['work', 'Our Work', 'work'], ['journal', 'News', 'journal'], ['blogs', 'Blogs', 'blogs'], ['publications', 'Publications', 'publications'], ['careers', 'Careers', 'careers'], ['contact', 'Contact', 'contact'], ['faq', 'FAQ', 'faq']];
const ORDER = { work: 'project', awards: 'award', people: 'person', about: 'client', publications: 'book' };
const NAMES = { project: 'Project', award: 'Award', person: 'Person', post: 'Article', job: 'Job', book: 'Publication', client: 'Client', pageCopy: 'Page texts', page: 'Page settings', ordering: 'Order', faq: 'FAQ', company: 'Company details' };
export const slugOf = t => t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 90);
const titleOf = d => d.nameEn || d.titleEn || { home: 'Home page', services: 'Expertise page: services' }[d.title] || d.title || (d._type === 'ordering' ? 'Order of the list' : NAMES[d._type]);
const path = p => { try { const u = new URL(p || '/en', SITE); return u.pathname.replace(/\/$/, ''); } catch { return '/en'; } };

/** the unpublished changes, kept up to date */
function useDrafts(client) {
  const [L, set] = useState(null);
  useEffect(() => {
    let t; const q = '*[_id in path("drafts.**") && _type in $t] | order(_updatedAt desc)', load = () => client.fetch(q, { t: TYPES }, { perspective: 'raw' }).then(set, () => {});
    load(); const sub = client.listen('*[_id in path("drafts.**") && _type in $t]', { t: TYPES }, { includeResult: false, visibility: 'query' }).subscribe({ next: () => { clearTimeout(t); t = setTimeout(load, 700); }, error: () => {} });
    return () => { clearTimeout(t); sub.unsubscribe(); };
  }, [client]);
  return [L ?? [], L === null];
}

export function AddProject({ onClose, onMade }) {
  const client = useClient(API), toast = useToast(), [v, set] = useState({ en: '', ar: '', layout: 'standard', sectors: [] }), [busy, setBusy] = useState(false), up = o => set(x => ({ ...x, ...o }));
  const make = async () => {
    setBusy(true);
    try {
      let s = slugOf(v.en) || 'project'; const taken = new Set(await client.fetch('*[_type == "project"].slug.current', {}, { perspective: 'raw' })); for (let i = 2, b = s; taken.has(s); i++) s = `${b}-${i}`;
      const id = crypto.randomUUID();
      await client.create({ _id: 'drafts.' + id, _type: 'project', nameEn: v.en.trim(), ...(v.ar.trim() ? { nameAr: v.ar.trim(), cardAr: [v.ar.trim()] } : {}), slug: { _type: 'slug', current: s }, sectors: v.sectors, layout: v.layout, ...(v.layout === 'case' ? { caseStudy: { _type: 'caseStudy', title: v.en.trim(), blocks: [] } } : {}) });
      onMade(id, s);
    } catch (e) { toast.push({ status: 'error', title: 'The project was not added', description: e.message }); setBusy(false); }
  };
  return (
    <Dialog id="add-project" header="Add a project" onClose={onClose} width={1} zOffset={1000}>
      <Box padding={4}><Stack space={5}>
        <Stack space={3}><Text size={1} weight="medium">Name in English</Text><TextInput autoFocus value={v.en} onChange={e => up({ en: e.currentTarget.value })} data-testid="name-en" /></Stack>
        <Stack space={3}><Text size={1} weight="medium">Name in Arabic</Text><TextInput dir="rtl" value={v.ar} onChange={e => up({ ar: e.currentTarget.value })} /></Stack>
        <Stack space={3}><Text size={1} weight="medium">Layout</Text>
          {[['standard', 'Standard page', 'Opening photo, key facts, text sections and photos.'], ['case', 'Case study', 'Built from blocks you choose and move. English page only.']].map(([k, t, x]) => <Card key={k} as="label" border radius={2} padding={3} tone={v.layout === k ? 'primary' : 'default'}><Flex gap={3} align="center"><Radio checked={v.layout === k} onChange={() => up({ layout: k })} name="layout" /><Stack space={2}><Text size={1} weight="medium">{t}</Text><Text size={1} muted>{x}</Text></Stack></Flex></Card>)}</Stack>
        <Stack space={3}><Text size={1} weight="medium">Sectors (choose at least one)</Text><Grid columns={2} gap={2}>{SECTORS.map(s => <Flex key={s.value} as="label" gap={2} align="center"><Checkbox checked={v.sectors.includes(s.value)} onChange={() => up({ sectors: v.sectors.includes(s.value) ? v.sectors.filter(x => x !== s.value) : [...v.sectors, s.value] })} /><Text size={1}>{s.title}</Text></Flex>)}</Grid></Stack>
        <Button tone="primary" padding={4} text={busy ? 'Adding…' : 'Add the project'} disabled={busy || !v.en.trim() || !v.sectors.length} onClick={make} data-testid="make-project" />
        <Text size={1} muted>Its page opens next, for you to add the photos and texts. Visitors see it only after you publish.</Text>
      </Stack></Box>
    </Dialog>
  );
}

export function Panel() {
  const go = usePresentationNavigate(), params = usePresentationParams(), client = useClient(API), schema = useSchema(), workspace = useWorkspace(), toast = useToast(), me = useCurrentUser();
  const at = path(params.preview), [, l = 'en', ...rest] = at.split('/'), here = rest.join('/'), ar = l === 'ar', [dir, slug] = rest;
  const [q, setQ] = useState(''), [all, setAll] = useState([]), [adding, setAdding] = useState(false), [ask, setAsk] = useState(false), [busy, setBusy] = useState(false), [drafts, loading] = useDrafts(client);
  const canEdit = !me?.roles?.length || me.roles.some(r => r.name !== 'viewer');
  useEffect(() => { client.fetch('*[_type == "project" && defined(slug.current)]{_id, nameEn, nameAr, layout, "s": slug.current}', {}, { perspective: 'drafts' }).then(setAll, () => {}); }, [client, drafts.length]);
  const open = useCallback((p, doc) => go(`/${l}${p ? '/' + p : ''}`, doc), [go, l]);
  const found = useMemo(() => { const t = q.trim().toLowerCase(); return t ? all.filter(p => `${p.nameEn} ${p.nameAr ?? ''}`.toLowerCase().includes(t)).slice(0, 12) : []; }, [q, all]);

  /* the address of the open project, article or job was changed: the page beside follows it */
  const was = useRef(null), mine = drafts.find(d => plainId(d._id) === params.id && d.slug?.current), now = mine && pageOf(mine._type, mine._id, mine);
  useEffect(() => {
    if (!now) return; const old = was.current; if (!old || old.id !== params.id) { was.current = { id: params.id, at: here }; if (here === now || !slug) return; }
    if (here === now || was.current.at !== here) { was.current = { id: params.id, at: here }; return; }
    const t = setTimeout(() => { was.current = { id: params.id, at: now }; go(`/${l}/${now}`); }, 1500); return () => clearTimeout(t);
  }, [now, here, params.id, l, go, slug]);

  const settings = async () => {
    if (!slug) return open(here, here === 'faq' ? { type: 'faq', id: 'faq' } : { type: 'page', id: 'page-' + (here || 'home') });
    const type = { work: 'project', post: 'post', careers: 'job' }[dir]; if (!type) return;
    const d = await client.fetch('*[_type == $type && slug.current == $slug && (_type != "post" || language == $l)][0]._id', { type, slug, l }, { perspective: 'drafts' });
    if (d) go(at, { type, id: plainId(d), path: 'slug' });
  };
  const add = async (type, x = {}) => {
    const id = crypto.randomUUID(), start = { post: { language: l, kind: 'news', date: new Date().toISOString().slice(0, 10) }, award: { year: String(new Date().getFullYear()) }, person: { group: 'T' }, job: { date: new Date().toISOString().slice(0, 10) } }[type];
    try { await client.create({ _id: 'drafts.' + id, _type: type, ...start, ...x }); go(`/${l}/${{ award: 'awards', person: 'people', post: x.kind === 'blog' ? 'blogs' : 'journal', job: 'careers', client: 'about', book: 'publications' }[type]}`, { type, id }); } catch (e) { toast.push({ status: 'error', title: 'Nothing was added', description: e.message }); }
  };
  const publishAll = async () => {
    setBusy(true); let done = 0; const bad = [];
    /* projects first: an award or an order list may name a new one */
    for (const d of [...drafts].sort((a, b) => (b._type === 'project') - (a._type === 'project'))) {
      const id = plainId(d._id);
      try {
        const marks = (await validateDocument({ document: d, getClient: o => client.withConfig(o), workspace: { ...workspace, schema }, environment: 'studio' })).filter(m => m.level === 'error');
        if (marks.length) { bad.push(`${titleOf(d)}: ${marks[0].message ?? marks[0].item?.message}`); continue; }
        const old = leftBehind(await client.getDocument(id), d); if (old) await client.patch(d._id).setIfMissing({ oldAddresses: [] }).append('oldAddresses', [old]).commit();
        await client.action({ actionType: 'sanity.action.document.publish', draftId: d._id, publishedId: id }); done++;
      } catch (e) { bad.push(`${titleOf(d)}: ${e.message}`); }
    }
    setBusy(false); setAsk(false);
    if (done) toast.push({ status: 'success', title: `${done} published. The website shows them within a minute.` });
    bad.forEach(b => toast.push({ status: 'warning', title: 'Not published yet', description: b, duration: 12000 }));
  };
  const project = dir === 'work' && slug ? all.find(p => p.s === slug) : null, box = path => () => go(at, { type: 'project', id: plainId(project._id), path });
  const row = (on, text, click, k, extra) => <Button key={k ?? text} mode={on ? 'default' : 'bleed'} tone={on ? 'primary' : 'default'} justify="flex-start" padding={3} fontSize={1} text={text} onClick={click} {...extra} />;
  const head = t => <Box paddingTop={3} paddingX={2}><Text size={0} weight="semibold" muted style={{ textTransform: 'uppercase', letterSpacing: '.08em' }}>{t}</Text></Box>;

  return (
    <Card height="fill" overflow="auto" padding={3} data-testid="dao-panel">
      <Stack space={3}>
        <Grid columns={2} gap={1}>{[['en', 'English'], ['ar', 'العربية']].map(([k, t]) => <Button key={k} mode={l === k ? 'default' : 'ghost'} padding={3} fontSize={1} text={t} onClick={() => go(`/${k}${here ? '/' + here : ''}`)} />)}</Grid>
        {canEdit ? <>
          <Button tone="primary" icon={AddIcon} text="Add a project" padding={4} onClick={() => setAdding(true)} data-testid="add-project" />
          <MenuButton id="add-other" button={<Button mode="ghost" icon={AddIcon} text="Add something else" padding={3} fontSize={1} />} popover={{ portal: true, placement: 'bottom-start' }} menu={<Menu>
            <MenuItem text="News" onClick={() => add('post', { kind: 'news' })} /><MenuItem text="Blog" onClick={() => add('post', { kind: 'blog' })} /><MenuItem text="Award" onClick={() => add('award')} /><MenuItem text="Person" onClick={() => add('person')} /><MenuItem text="Client" onClick={() => add('client')} /><MenuItem text="Job" onClick={() => add('job')} /><MenuItem text="Publication" onClick={() => add('book')} />
          </Menu>} />
        </> : <Card tone="caution" padding={3} radius={2}><Text size={1}>You can look, but not change anything. Ask an administrator for the right to edit.</Text></Card>}

        {drafts.length > 0 ? <Card tone="caution" border radius={2} padding={3}><Stack space={3}>
          <Text size={1} weight="medium">{drafts.length === 1 ? '1 change is not published yet' : `${drafts.length} changes are not published yet`}</Text>
          <Stack space={1}>{drafts.slice(0, 5).map(d => { const p = pageOf(d._type, d._id, d); return <Button key={d._id} mode="bleed" justify="flex-start" padding={2} fontSize={1} text={titleOf(d)} onClick={() => open(p ?? '', { type: d._type, id: plainId(d._id) })} />; })}{drafts.length > 5 ? <Box padding={2}><Text size={1} muted>and {drafts.length - 5} more</Text></Box> : null}</Stack>
          {canEdit ? <Button tone="positive" icon={CheckmarkIcon} text="Publish all" padding={3} fontSize={1} onClick={() => setAsk(true)} data-testid="publish-all" /> : null}
        </Stack></Card> : loading ? <Flex justify="center"><Spinner muted /></Flex> : null}

        {drafts.length === 0 && !loading && canEdit ? <Box padding={2}><Text size={1} muted>Click any text or photo on the website to change it. To follow the website’s own links instead, switch off Edit above the page.</Text></Box> : null}

        {head('This page')}
        <Stack space={1}>
          {here || !slug ? row(false, slug ? 'Address, Google and sharing' : 'Google and sharing', settings, 'set', { icon: CogIcon, 'data-testid': 'page-settings' }) : null}
          {project ? row(false, 'Add, move or remove sections', box(project.layout === 'case' ? 'caseStudy.blocks' : ar ? 'sectionsAr' : 'sectionsEn'), 'secs', { icon: SortIcon, 'data-testid': 'page-sections' }) : null}
          {project && project.layout !== 'case' ? row(false, 'Add, move or remove photos', box('photos'), 'phs', { icon: ImagesIcon, 'data-testid': 'page-photos' }) : null}
          {!here ? row(false, 'Move or hide sections', () => open('', { type: 'page', id: 'page-home', path: 'sections' }), 'sec', { icon: SortIcon, 'data-testid': 'page-sections' }) : null}
          {ORDER[here] ? row(false, here === 'about' ? 'Change the order of clients' : 'Change the order', () => open(here, { type: 'ordering', id: 'order-' + ORDER[here] }), 'ord', { icon: SortIcon }) : null}
          {row(false, 'Open with motion in a new tab', () => openPreview(client, at), 'prev', { icon: LaunchIcon })}
        </Stack>

        {head('Pages')}
        <Stack space={1}>{PAGES.map(([p, t]) => row(here === p, t, () => open(p), p || 'home'))}</Stack>

        {head('Projects')}
        <TextInput icon={SearchIcon} fontSize={1} placeholder={`Find one of ${all.length || ''} projects`} value={q} onChange={e => setQ(e.currentTarget.value)} data-testid="find-project" />
        <Stack space={1}>{found.map(p => row(here === 'work/' + p.s, (ar && p.nameAr) || p.nameEn, () => open('work/' + p.s, { type: 'project', id: plainId(p._id) }), p._id))}</Stack>

        {head('Whole website')}
        <Stack space={1}>
          {row(false, 'Header, menu and footer', () => go(at, { type: 'pageCopy', id: 'copy-fixed-site' }), 'site', { icon: DocumentsIcon })}
          {row(false, 'Company details for Google and AI', () => go(at, { type: 'company', id: 'company' }), 'co', { icon: EarthGlobeIcon })}
        </Stack>
      </Stack>
      {adding ? <AddProject onClose={() => setAdding(false)} onMade={(id, s) => { setAdding(false); open('work/' + s, { type: 'project', id }); }} /> : null}
      {ask ? <Dialog id="publish-all" header="Publish all changes?" onClose={() => setAsk(false)} width={1} zOffset={1000}><Box padding={4}><Stack space={4}>
        <Text size={1}>Visitors will see these changes:</Text>
        <Stack space={3}>{drafts.map(d => <Flex key={d._id} gap={2} align="center"><Badge>{NAMES[d._type]}</Badge><Text size={1}>{titleOf(d)}</Text></Flex>)}</Stack>
        <Grid columns={2} gap={2}><Button mode="ghost" text="Not yet" onClick={() => setAsk(false)} /><Button tone="positive" text={busy ? 'Publishing…' : 'Publish'} disabled={busy} onClick={publishAll} data-testid="publish-yes" /></Grid>
      </Stack></Box></Dialog> : null}
    </Card>
  );
}
