/* Who may enter /admin. Passwords are kept only as scrypt hashes, sessions and invitation links only as SHA-256 of a random
   secret, so a copy of the database opens nothing. There is no open sign-up: an administrator makes a link for a person, who
   chooses a password with it. */
import { createHash, randomBytes, randomUUID, scrypt, timingSafeEqual } from 'node:crypto';
import { cookies, headers } from 'next/headers';
import { cache } from 'react';
import { hasDb, q, together } from './db';
import { Refuse } from './entries';

export type Role = 'admin' | 'editor';
export type User = { id: string; email: string; name: string; role: Role };
const DAYS = 7, IDLE_HOURS = 12, LINK_HOURS = 72, WINDOW_MIN = 15;
const sha = (s: string) => createHash('sha256').update(s).digest('hex'), secret = () => randomBytes(32).toString('base64url');

/* 32 MB for each check, two at a time, so that many attempts at once cannot fill the server's memory */
const COST = { N: 2 ** 15, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };
let busy = 0; const line: (() => void)[] = [];
const derive = async (pw: string, salt: Buffer, len: number): Promise<Buffer> => {
  if (busy >= 2) { if (line.length > 40) throw new Refuse('Too many sign-ins at once. Try again in a minute.', 429); await new Promise<void>(ok => line.push(ok)); } else busy++;
  try { return await new Promise((ok, no) => scrypt(pw.normalize('NFKC'), salt, len, COST, (e, k) => (e ? no(e) : ok(k)))); } finally { const next = line.shift(); if (next) next(); else busy--; }
};
export const hashPassword = async (pw: string) => { const salt = randomBytes(16); return `scrypt$${COST.N}$${COST.r}$${COST.p}$${salt.toString('base64')}$${(await derive(pw, salt, 32)).toString('base64')}`; };
const NOBODY = `scrypt$${COST.N}$${COST.r}$${COST.p}$${Buffer.alloc(16).toString('base64')}$${Buffer.alloc(32).toString('base64')}`;
const matches = async (pw: string, hash: string) => { const [, , , , s, k] = hash.split('$'), want = Buffer.from(k, 'base64'); return timingSafeEqual(await derive(pw, Buffer.from(s, 'base64'), want.length), want); };
const COMMON = /^(.)\1+$|password|12345|qwerty|abcdef|daralomran|badran/i;
export const weak = (pw: unknown, email = ''): string | null => (typeof pw !== 'string' || pw.length < 12 ? 'Use at least 12 characters. A few words together are easy to remember.' : pw.length > 200 ? 'That password is too long.' : COMMON.test(pw) || (email.split('@')[0].length > 3 && pw.toLowerCase().includes(email.split('@')[0].toLowerCase())) ? 'That password is too easy to guess.' : null);

/* counted before the password is looked at, and in the database, so neither a restart nor many requests at once gets round it */
async function attempt(key: string, max: number) {
  const [{ n }] = await q<{ n: number }>(`insert into attempts values ($1, 1, now()) on conflict (key) do update set n = case when attempts.since < now() - interval '${WINDOW_MIN} minutes' then 1 else attempts.n + 1 end, since = case when attempts.since < now() - interval '${WINDOW_MIN} minutes' then now() else attempts.since end returning n`, [key]);
  if (n > max) throw new Refuse(`Too many attempts. Wait ${WINDOW_MIN} minutes and try again.`, 429);
}
const from = async () => { const h = await headers(); return (h.get('x-forwarded-for') ?? '').split(',').at(-1)!.trim() || h.get('x-real-ip') || 'unknown'; };

const secure = async () => { const h = await headers(); return (h.get('x-forwarded-proto') ?? '').startsWith('https') || (process.env.SITE_ORIGIN ?? '').startsWith('https'); };
const NAME = 'dao-admin', HOST = '__Host-dao-admin';
async function begin(user: string) {
  const t = secret(), s = await secure(); await q(`delete from sessions where made_at < now() - interval '${DAYS} days' or seen_at < now() - interval '${IDLE_HOURS} hours'`);
  await q('insert into sessions (token, "user") values ($1, $2)', [sha(t), user]); await q('update users set seen_at = now() where id = $1', [user]);
  (await cookies()).set(s ? HOST : NAME, t, { path: '/', httpOnly: true, secure: s, sameSite: 'lax', maxAge: DAYS * 86400 });
}
const token = async () => { const c = await cookies(); return c.get(HOST)?.value ?? c.get(NAME)?.value; };
/** the person signed in, looked up afresh on every request: someone removed is out at once */
export const whoIs = cache(async (): Promise<User | null> => {
  if (!hasDb()) return null; const t = await token(); if (!t || t.length > 100) return null;
  const [u] = await q<User>(`update sessions s set seen_at = now() from users u where s.token = $1 and u.id = s."user" and u.active and s.made_at > now() - interval '${DAYS} days' and s.seen_at > now() - interval '${IDLE_HOURS} hours' returning u.id, u.email, u.name, u.role`, [sha(t)]);
  return u ?? null;
});
export async function signIn(email: unknown, pw: unknown) {
  if (typeof email !== 'string' || typeof pw !== 'string' || email.length > 200 || pw.length > 200) throw new Refuse('The email or the password is not right.', 401);
  const e = email.trim().toLowerCase(), ip = await from();
  await attempt('ip:' + ip, 60); await attempt(`pair:${e}|${ip}`, 6); await attempt('mail:' + e, 25);
  const [u] = await q<{ id: string; hash: string | null; active: boolean }>('select id, hash, active from users where email = $1', [e]);
  const ok = await matches(pw, u?.hash ?? NOBODY); if (!ok || !u?.hash || !u.active) throw new Refuse('The email or the password is not right.', 401);
  await q('delete from attempts where key = any($1)', [[`pair:${e}|${ip}`, 'mail:' + e]]); await begin(u.id);
}
export async function signOut() { const t = await token(); if (t) await q('delete from sessions where token = $1', [sha(t)]); const c = await cookies(); c.delete(NAME); c.set(HOST, '', { path: '/', secure: true, httpOnly: true, sameSite: 'lax', maxAge: 0 }); }

const newLink = async (user: string) => { const t = secret(); await q('delete from links where "user" = $1 or until < now()', [user]); await q(`insert into links values ($1, $2, now() + interval '${LINK_HOURS} hours')`, [sha(t), user]); return t; };
export const people = () => q('select id, email, name, role, active, hash is not null as joined, seen_at from users order by made_at');
const mail = (x: unknown) => { const e = typeof x === 'string' ? x.trim().toLowerCase() : ''; if (e.length > 200 || !/^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(e)) throw new Refuse('That is not an email address.'); return e; };
const role = (x: unknown): Role => { if (x !== 'admin' && x !== 'editor') throw new Refuse('Choose what this person may do.'); return x; };
export async function invite(email: unknown, name: unknown, r: unknown) {
  const e = mail(email), id = randomUUID(); const [u] = await q('insert into users (id, email, name, role) values ($1, $2, $3, $4) on conflict do nothing returning id', [id, e, String(name ?? '').slice(0, 100), role(r)]);
  if (!u) throw new Refuse('This person is already in the list.'); return newLink(id);
}
/** a new link for someone who forgot the password; the old password stops working when the new one is chosen */
export async function linkFor(id: string) { const [u] = await q('select 1 from users where id = $1 and active', [id]); if (!u) throw new Refuse('This person is not in the list.', 404); return newLink(id); }
const keepOne = `(select count(*) from users where role = 'admin' and active and hash is not null and id <> $1) > 0`;
export async function setRole(id: string, r: unknown) { const [u] = await q(`update users set role = $2 where id = $1 and ($2 = 'admin' or role = 'editor' or ${keepOne}) returning id`, [id, role(r)]); if (!u) throw new Refuse('At least one person has to stay an administrator.'); }
export async function dismiss(id: string) { const [u] = await q(`delete from users where id = $1 and (role = 'editor' or hash is null or ${keepOne}) returning id`, [id]); if (!u) throw new Refuse('At least one person has to stay an administrator.'); }
export async function linkOwner(t: unknown) { if (typeof t !== 'string') return null; const [u] = await q<{ id: string; email: string; name: string }>('select u.id, u.email, u.name from links l join users u on u.id = l."user" where l.token = $1 and l.until > now() and u.active', [sha(t)]); return u ?? null; }
export async function accept(t: unknown, pw: unknown) {
  await attempt('link:' + (await from()), 30); const u = await linkOwner(t); if (!u) throw new Refuse('This link has expired or was already used. Ask for a new one.', 401);
  const bad = weak(pw, u.email); if (bad) throw new Refuse(bad); const h = await hashPassword(pw as string);
  await together(async c => { const r = await c.query('delete from links where token = $1 returning 1', [sha(t as string)]); if (!r.rowCount) throw new Refuse('This link was already used.', 401); await c.query('update users set hash = $2 where id = $1', [u.id, h]); await c.query('delete from sessions where "user" = $1', [u.id]); });
  await begin(u.id);
}
export async function changePassword(u: User, old: unknown, pw: unknown) {
  await attempt('own:' + u.id, 8); const [r] = await q<{ hash: string }>('select hash from users where id = $1', [u.id]); if (typeof old !== 'string' || old.length > 200 || !(await matches(old, r.hash))) throw new Refuse('The present password is not right.');
  const bad = weak(pw, u.email); if (bad) throw new Refuse(bad); await q('update users set hash = $2 where id = $1', [u.id, await hashPassword(pw as string)]); await q('delete from sessions where "user" = $1', [u.id]); await begin(u.id);
}
/* the very first administrator: only while there is nobody, and only with the key set on the server */
export const noOneYet = async () => !(await q('select 1 from users where hash is not null limit 1')).length;
export async function first(key: unknown, email: unknown, name: unknown, pw: unknown) {
  await attempt('first', 20); const want = process.env.ADMIN_SETUP_KEY ?? ''; if (want.length < 20 || typeof key !== 'string' || !timingSafeEqual(Buffer.from(sha(key)), Buffer.from(sha(want)))) throw new Refuse('The setup key is not right.', 401);
  const e = mail(email), bad = weak(pw, e); if (bad) throw new Refuse(bad); const h = await hashPassword(pw as string), id = randomUUID();
  await together(async c => { await c.query('lock table users in exclusive mode'); if ((await c.query('select 1 from users where hash is not null limit 1')).rowCount) throw new Refuse('There is already an administrator. Sign in instead.', 403); await c.query('delete from users'); await c.query(`insert into users (id, email, name, role, hash) values ($1, $2, $3, 'admin', $4)`, [id, e, String(name ?? '').slice(0, 100), h]); });
  await begin(id);
}
export const log = (who: string, what: string) => q('insert into log (who, what) values ($1, $2)', [who, what]);
