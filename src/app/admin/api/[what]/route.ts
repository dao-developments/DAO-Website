/* Everything /admin asks of the server passes through this one door. Each request says who may make it; the person is looked up
   in the database every time. A change is accepted only from this website's own pages. */
import { randomUUID } from 'node:crypto';
import { revalidatePath } from 'next/cache';
import { draftMode } from 'next/headers';
import { NextResponse, type NextRequest } from 'next/server';
import * as auth from '@/lib/admin/auth';
import { backup } from '@/lib/admin/backup';
import { check, missing, nameOf } from '@/lib/admin/check';
import { hasDb, type Doc } from '@/lib/admin/db';
import * as E from '@/lib/admin/entries';
import { MAX, upload } from '@/lib/admin/media';
import { MANY } from '@/lib/admin/schema.mjs';
import { editMap } from '@/lib/cms/editmap';
import { pagePath } from '@/lib/cms/marks';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';
export const maxDuration = 120;
/* eslint-disable @typescript-eslint/no-explicit-any */
type Ask = { b: any; q: URLSearchParams; u: auth.User; req: NextRequest };
type Job = { who: 'anyone' | auth.Role; run: (a: Ask) => Promise<unknown> };
const ID = (x: unknown) => { if (typeof x !== 'string' || !/^[\w-]{1,120}$/.test(x)) throw new E.Refuse('This is no longer here.', 404); return x; };
/* visitors' pages are made again, each on its next visit */
const fresh = () => revalidatePath('/', 'layout');
const me = (u: auth.User) => u.name || u.email;

const READ: Record<string, Job> = {
  me: { who: 'anyone', run: async ({ u }) => ({ me: u ?? null, first: !u && await auth.noOneYet() }) },
  state: { who: 'editor', run: async () => {
    const docs = await E.draftDocs(), ch = await E.changes();
    return { changes: ch.map(c => { const d = JSON.parse(c.draft) as Doc; return { id: c.id, type: c.type, name: nameOf(d), slug: d.slug?.current, language: d.language, kind: d.kind, by: c.draft_by, at: c.draft_at, live: c.live }; }),
      list: docs.filter(d => MANY.includes(d._type)).map(d => ({ id: d._id, type: d._type, name: nameOf(d), ar: d.nameAr ?? d.titleAr, slug: d.slug?.current, language: d.language, kind: d.kind, layout: d.layout, date: d.date ?? d.year, photo: (d.photos?.[0] ?? d.caseStudy?.hero ?? d.photo ?? d.cover ?? d.logo)?.path })) };
  } },
  entry: { who: 'editor', run: async ({ q }) => E.get(ID(q.get('id'))) },
  history: { who: 'editor', run: async ({ q }) => ({ versions: await E.versions(ID(q.get('id'))) }) },
  bin: { who: 'editor', run: async () => ({ bin: (await E.bin()).map(({ body, ...r }) => ({ ...r, name: nameOf(JSON.parse(body)) })) }) },
  'edit-map': { who: 'editor', run: async ({ q }) => editMap(await E.draftDocs(), pagePath(q.get('path') || '/en')) },
  people: { who: 'admin', run: async () => ({ people: await auth.people() }) },
  backup: { who: 'admin', run: async ({ u }) => { await auth.log(u.email, 'downloaded a backup'); return backup(); } },
};
const WRITE: Record<string, Job> = {
  'sign-in': { who: 'anyone', run: async ({ b }) => { await auth.signIn(b.email, b.password); return {}; } },
  'sign-out': { who: 'anyone', run: async () => { await auth.signOut(); (await draftMode()).disable(); return {}; } },
  whose: { who: 'anyone', run: async ({ b }) => ({ link: await auth.linkOwner(b.link) }) },
  accept: { who: 'anyone', run: async ({ b }) => { await auth.accept(b.link, b.password); return {}; } },
  first: { who: 'anyone', run: async ({ b }) => { await auth.first(b.key, b.email, b.name, b.password); return {}; } },
  password: { who: 'editor', run: async ({ b, u }) => { await auth.changePassword(u, b.old, b.password); return {}; } },
  /* the pages in this browser show the unpublished changes from now on */
  begin: { who: 'editor', run: async () => { (await draftMode()).enable(); return {}; } },
  save: { who: 'editor', run: async ({ b, u }) => { if (!Number.isInteger(b.rev)) throw new E.Refuse('This does not belong here.'); return E.save(ID(b.id), b.rev, before => check(b.body, before, u.role), me(u)); } },
  create: { who: 'editor', run: async ({ b, u }) => { if (!MANY.includes(b.body?._type)) throw new E.Refuse('This cannot be added.'); const d = check({ ...b.body, _id: randomUUID() }, null, u.role); return { id: await E.create(d, me(u)) }; } },
  publish: { who: 'editor', run: async ({ b, u }) => { if (!Array.isArray(b.ids) || !b.ids.length || b.ids.length > 600) throw new E.Refuse('There is nothing new to publish.'); const n = await E.publish(b.ids.map(ID), missing, me(u)); fresh(); await auth.log(u.email, `published ${b.ids.join(', ').slice(0, 900)}`); return { n }; } },
  discard: { who: 'editor', run: async ({ b, u }) => ({ live: await E.discard(ID(b.id), me(u)) }) },
  remove: { who: 'editor', run: async ({ b, u }) => { const e = await E.get(ID(b.id)); if (!MANY.includes(e.type)) throw new E.Refuse('This cannot be removed.'); await E.remove(e.id, me(u)); fresh(); await auth.log(u.email, 'removed ' + e.id); return {}; } },
  restore: { who: 'editor', run: async ({ b, u }) => { if (!Number.isInteger(+b.n)) throw new E.Refuse('That version is not here.', 404); await E.restore(ID(b.id), +b.n, me(u)); return {}; } },
  invite: { who: 'admin', run: async ({ b, u }) => { const link = await auth.invite(b.email, b.name, b.role); await auth.log(u.email, `invited ${b.email} as ${b.role}`); return { link }; } },
  link: { who: 'admin', run: async ({ b, u }) => { const link = await auth.linkFor(ID(b.id)); await auth.log(u.email, 'made a new sign-in link for ' + b.id); return { link }; } },
  role: { who: 'admin', run: async ({ b, u }) => { await auth.setRole(ID(b.id), b.role); await auth.log(u.email, `made ${b.id} ${b.role}`); return {}; } },
  dismiss: { who: 'admin', run: async ({ b, u }) => { await auth.dismiss(ID(b.id)); await auth.log(u.email, 'removed the person ' + b.id); return {}; } },
};

const H = { 'Cache-Control': 'no-store' };
async function answer(req: NextRequest, job: Job | undefined, body: () => Promise<any>) {
  try {
    if (!job) throw new E.Refuse('Not found', 404);
    if (!hasDb()) throw new E.Refuse('The editor is not switched on here yet: it needs its own server and database (DATABASE_URL). The website itself works as usual.', 503);
    const u = await auth.whoIs();
    if (job.who !== 'anyone' && !u) throw new E.Refuse('Please sign in again.', 401);
    if (job.who === 'admin' && u!.role !== 'admin') throw new E.Refuse('Only an administrator can do this.', 403);
    const r = await job.run({ b: await body(), q: req.nextUrl.searchParams, u: u!, req });
    return r instanceof Response ? r : NextResponse.json(r, { headers: H });
  } catch (e) {
    if (e instanceof E.Refuse) return NextResponse.json({ error: e.message }, { status: e.status, headers: H });
    console.error('admin:', e); return NextResponse.json({ error: 'Something went wrong on the server. Nothing was changed.' }, { status: 500, headers: H });
  }
}
/** the request comes from a page of this website, not from another one */
const ours = (req: NextRequest) => {
  const o = req.headers.get('origin'), site = req.headers.get('sec-fetch-site'); if (site && site !== 'same-origin') return false; if (!o) return false;
  if (process.env.SITE_ORIGIN) return process.env.SITE_ORIGIN.split(',').some(x => x.trim().replace(/\/$/, '') === o);
  try { return new URL(o).host === req.headers.get('host'); } catch { return false; }
};
type P = { params: Promise<{ what: string }> };
export const GET = async (req: NextRequest, { params }: P) => { const w = (await params).what; return answer(req, Object.hasOwn(READ, w) ? READ[w] : undefined, async () => ({})); };
export async function POST(req: NextRequest, { params }: P) {
  const w = (await params).what;
  if (!ours(req)) return NextResponse.json({ error: 'This request did not come from the website.' }, { status: 403, headers: H });
  if (w === 'upload') return answer(req, { who: 'editor', run: async ({ u }) => {
    if (+(req.headers.get('content-length') ?? 0) > MAX) throw new E.Refuse('The photo is larger than 40 MB.', 413);
    const parts: Uint8Array[] = []; let n = 0; const r = req.body?.getReader(); if (r) for (;;) { const { done, value } = await r.read(); if (done) break; n += value.length; if (n > MAX) { await r.cancel(); throw new E.Refuse('The photo is larger than 40 MB.', 413); } parts.push(value); }
    let name = ''; try { name = decodeURIComponent(req.headers.get('x-name') ?? ''); } catch { /* no name */ } return upload(Buffer.concat(parts), name, me(u));
  } }, async () => ({}));
  if (!(req.headers.get('content-type') ?? '').startsWith('application/json')) return NextResponse.json({ error: 'Not found' }, { status: 415, headers: H });
  return answer(req, Object.hasOwn(WRITE, w) ? WRITE[w] : undefined, async () => { const t = await req.text(); if (t.length > 3e6) throw new E.Refuse('This page holds too much text.', 413); try { const b = JSON.parse(t || '{}'); return b && typeof b === 'object' ? b : {}; } catch { throw new E.Refuse('This does not belong here.'); } });
}
