/* The entries behind the website (a project, a page's texts, an award …): what visitors see (published), what is being worked on
   (draft), and every earlier version (history). */
import type { PoolClient } from 'pg';
import { q, together, type Doc } from './db';

export class Refuse extends Error { constructor(message: string, public status = 400) { super(message); } }
const bump = (c: PoolClient, ...n: string[]) => c.query('update stamps set n = n + 1 where name = any($1)', [n]);
const parse = (t: string) => JSON.parse(t) as Doc;

/* read once for each state of the database, not for every page */
const kept: Record<string, { n: string; rows: string[] }> = {};
async function bodies(which: 'published' | 'draft'): Promise<{ n: string; docs: () => Doc[] }> {
  const [{ n }] = await q<{ n: string }>(`select string_agg(n::text, '.' order by name) as n from stamps where name = 'published' or name = $1`, [which]);
  if (kept[which]?.n !== n) kept[which] = { n, rows: (await q<{ b: string }>(which === 'published' ? 'select published as b from entries where published is not null order by id' : 'select coalesce(draft, published) as b from entries where coalesce(draft, published) is not null order by id')).map(r => r.b) };
  const k = kept[which]; return { n: k.n, docs: () => k.rows.map(parse) };
}
export const publishedDocs = () => bodies('published');
export const draftDocs = async () => (await bodies('draft')).docs();

export type Entry = { id: string; type: string; rev: number; body: Doc; published: boolean; changed: boolean; by: string | null; at: string | null };
type Row = { id: string; type: string; rev: number; published: string | null; draft: string | null; draft_by: string | null; draft_at: Date | null };
const entry = (r: Row): Entry => ({ id: r.id, type: r.type, rev: r.rev, body: parse((r.draft ?? r.published)!), published: r.published !== null, changed: r.draft !== null, by: r.draft_by, at: r.draft_at?.toISOString() ?? null });
export async function get(id: string): Promise<Entry> { const [r] = await q<Row>('select * from entries where id = $1 and coalesce(draft, published) is not null', [id]); if (!r) throw new Refuse('This is no longer here.', 404); return entry(r); }
const lock = async (c: PoolClient, id: string) => { const r = (await c.query<Row>('select * from entries where id = $1 and coalesce(draft, published) is not null for update', [id])).rows[0]; if (!r) throw new Refuse('This is no longer here.', 404); return r; };

/** keeps a change as a draft; `rev` is the version it was made from, so two people never overwrite each other unseen */
export const save = (id: string, rev: number, make: (before: Doc) => Doc, who: string) => together(async c => {
  const r = await lock(c, id); if (r.rev !== rev) throw new Refuse('Someone else has just changed this. Their version is shown now.', 409);
  const now = JSON.stringify(make(parse((r.draft ?? r.published)!))), draft = now === r.published ? null : now;
  await c.query('update entries set draft = $2, rev = rev + 1, draft_by = $3, draft_at = now() where id = $1', [id, draft, who]); await bump(c, 'draft');
  return entry({ ...r, draft, rev: r.rev + 1, draft_by: who, draft_at: new Date() });
});
export const create = (d: Doc, who: string) => together(async c => {
  await c.query('insert into entries (id, type, draft, draft_by, draft_at) values ($1, $2, $3, $4, now())', [d._id, d._type, JSON.stringify(d), who]); await bump(c, 'draft');
  return d._id;
});
const note = (c: PoolClient, r: Row, what: string, body: string, who: string) => c.query('insert into history (entry, type, what, body, who) values ($1, $2, $3, $4, $5)', [r.id, r.type, what, body, who]);

/** all of these go online together, or none */
export const publish = (ids: string[], check: (d: Doc, all: Doc[]) => string | null, who: string) => together(async c => {
  const rows = (await c.query<Row>('select * from entries where id = any($1) and draft is not null order by id for update', [ids])).rows; if (!rows.length) throw new Refuse('There is nothing new to publish.');
  const all = (await c.query<{ b: string }>('select coalesce(draft, published) as b from entries where coalesce(draft, published) is not null')).rows.map(r => parse(r.b)), bad: string[] = [];
  const out = rows.map(r => {
    const d = parse(r.draft!), old = r.published ? parse(r.published) : null, a = old?.slug?.current as string | undefined, b = d.slug?.current as string | undefined;
    /* the old address is written down, so that its link forwards to the new one */
    if (a && b && a !== b) d.oldAddresses = [...new Set([...(d.oldAddresses ?? []), a])].filter(x => x !== b);
    const why = check(d, all); if (why) bad.push(why); return [r, JSON.stringify(d)] as const;
  });
  if (bad.length) throw new Refuse(bad.join('\n'));
  for (const [r, body] of out) {
    if (r.published) { const [{ n }] = (await c.query<{ n: string }>('select count(*) as n from history where entry = $1', [r.id])).rows; if (n === '0') await note(c, r, 'first', r.published, ''); }
    await note(c, r, 'published', body, who);
    await c.query('update entries set published = $2, draft = null, rev = rev + 1, published_by = $3, published_at = now() where id = $1', [r.id, body, who]);
  }
  await bump(c, 'published', 'draft'); return out.length;
});
/** back to what visitors see; something never published goes to the bin */
export const discard = (id: string, who: string) => together(async c => {
  const r = await lock(c, id); if (r.draft) await note(c, r, 'dropped', r.draft, who);
  await c.query('update entries set draft = null, rev = rev + 1 where id = $1', [id]); await bump(c, 'draft'); return r.published !== null;
});
/** off the website at once, kept in the history */
export const remove = (id: string, who: string) => together(async c => {
  const r = await lock(c, id); await note(c, r, 'removed', (r.draft ?? r.published)!, who);
  await c.query('update entries set draft = null, published = null, rev = rev + 1 where id = $1', [id]); await bump(c, 'published', 'draft');
});
export const versions = (id: string) => q('select n, what, who, at from history where entry = $1 order by n desc limit 60', [id]);
/** an earlier version comes back as a draft */
export const restore = (id: string, n: number, who: string) => together(async c => {
  const h = (await c.query<{ body: string }>('select body from history where n = $1 and entry = $2', [n, id])).rows[0]; if (!h) throw new Refuse('That version is not here.', 404);
  const r = await c.query<{ published: string | null }>('select published from entries where id = $1 for update', [id]); if (!r.rowCount) throw new Refuse('This is no longer here.', 404);
  await c.query('update entries set draft = $2, rev = rev + 1, draft_by = $3, draft_at = now() where id = $1', [id, h.body === r.rows[0].published ? null : h.body, who]); await bump(c, 'draft');
});
export const bin = () => q(`select * from (select distinct on (h.entry) h.entry as id, h.type, h.n, h.body, h.who, h.at from history h join entries e on e.id = h.entry where e.draft is null and e.published is null order by h.entry, h.n desc) b order by b.n desc limit 300`);
export const changes = () => q<{ id: string; type: string; draft: string; draft_by: string; draft_at: Date; live: boolean }>('select id, type, draft, draft_by, draft_at, published is not null as live from entries where draft is not null order by draft_at desc');
