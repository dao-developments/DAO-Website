/* The website's own PostgreSQL database (DATABASE_URL). The tables make themselves on the first start, and an empty database is
   filled from content/seed.ndjson, so a new server needs no other step. Bodies are kept as text: the order of the fields in an
   entry matters to the pages. */
import { Pool, type PoolClient, type QueryResultRow } from 'pg';
import fs from 'node:fs';
import path from 'node:path';

const g = globalThis as unknown as { daoPool?: Pool; daoReady?: Promise<void> };
export const hasDb = () => !!process.env.DATABASE_URL;
const pool = () => (g.daoPool ??= new Pool({ connectionString: process.env.DATABASE_URL, max: process.env.NEXT_PHASE === 'phase-production-build' ? 1 : 6, idleTimeoutMillis: 30_000, connectionTimeoutMillis: 8_000, statement_timeout: 30_000 }).on('error', e => console.error('database:', e.message)));

const TABLES = `
create table if not exists entries (id text primary key, type text not null, published text, draft text, rev integer not null default 1, draft_by text, draft_at timestamptz, published_by text, published_at timestamptz);
create table if not exists history (n bigserial primary key, entry text not null, type text not null, what text not null, body text not null, who text, at timestamptz not null default now());
create index if not exists history_entry on history (entry, n desc);
create table if not exists stamps (name text primary key, n bigint not null default 1);
create table if not exists users (id text primary key, email text not null unique, name text not null default '', role text not null check (role in ('admin','editor')), hash text, active boolean not null default true, made_at timestamptz not null default now(), seen_at timestamptz);
create table if not exists sessions (token text primary key, "user" text not null references users(id) on delete cascade, made_at timestamptz not null default now(), seen_at timestamptz not null default now());
create table if not exists links (token text primary key, "user" text not null references users(id) on delete cascade, until timestamptz not null);
create table if not exists attempts (key text primary key, n integer not null, since timestamptz not null);
create table if not exists uploads (file text primary key, original text not null, name text not null, type text not null, size bigint not null, w integer not null, h integer not null, who text, at timestamptz not null default now());
create table if not exists log (n bigserial primary key, who text, what text not null, at timestamptz not null default now());`;

async function prepare() {
  const c = await pool().connect();
  try {
    await c.query('begin'); await c.query('select pg_advisory_xact_lock(19790101)'); await c.query(TABLES);
    await c.query(`insert into stamps values ('published', 1), ('draft', 1) on conflict do nothing`);
    if (!(await c.query('select 1 from entries limit 1')).rowCount) {
      const rows = seed().map(d => [d._id, d._type, JSON.stringify(d)]);
      for (let i = 0; i < rows.length; i += 50) { const part = rows.slice(i, i + 50); await c.query(`insert into entries (id, type, published, published_at) values ${part.map((_, j) => `($${j * 3 + 1}, $${j * 3 + 2}, $${j * 3 + 3}, now())`).join(',')}`, part.flat()); }
    }
    await c.query('commit');
  } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
}
export const ready = () => (g.daoReady ??= prepare().catch(e => { g.daoReady = undefined; throw e; }));
export async function q<T extends QueryResultRow = QueryResultRow>(text: string, values: unknown[] = []): Promise<T[]> { await ready(); return (await pool().query<T>(text, values)).rows; }
/** several steps that count together or not at all */
export async function together<T>(f: (c: PoolClient) => Promise<T>): Promise<T> {
  await ready(); const c = await pool().connect();
  try { await c.query('begin'); const r = await f(c); await c.query('commit'); return r; } catch (e) { await c.query('rollback').catch(() => {}); throw e; } finally { c.release(); }
}
export type Doc = { _id: string; _type: string } & Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
/** the content the website starts with */
export const seed = (file = process.env.CMS_DOCS || path.join(process.cwd(), 'content', 'seed.ndjson')): Doc[] => fs.readFileSync(file, 'utf8').split('\n').filter(Boolean).map(x => JSON.parse(x) as Doc);
