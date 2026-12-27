/* For an administrator who forgot the password and has nobody to ask:  node scripts/new-sign-in-link.mjs <email>
   Run on the server (SSH) with DATABASE_URL set. Prints a link that works once, for 3 days. */
import { createHash, randomBytes } from 'node:crypto'; import pg from 'pg';
const mail = (process.argv[2] ?? '').trim().toLowerCase(), { DATABASE_URL, SITE_ORIGIN = '' } = process.env;
if (!mail || !DATABASE_URL) { console.error('usage: DATABASE_URL=... node scripts/new-sign-in-link.mjs <email>'); process.exit(1); }
const db = new pg.Client({ connectionString: DATABASE_URL }); await db.connect(); const u = (await db.query('select id from users where email = $1 and active', [mail])).rows[0];
if (!u) { console.error('This person is not in the list.'); process.exitCode = 1; } else { const t = randomBytes(32).toString('base64url'); await db.query('delete from links where "user" = $1', [u.id]); await db.query("insert into links values ($1, $2, now() + interval '72 hours')", [createHash('sha256').update(t).digest('hex'), u.id]); console.log(`${SITE_ORIGIN.split(',')[0].replace(/\/$/, '')}/admin#join=${t}`); }
await db.end();
