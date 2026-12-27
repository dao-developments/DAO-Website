/* Puts a backup from /admin ("Download a backup") back:  node scripts/restore-backup.mjs <file.tar> --yes
   Needs DATABASE_URL and MEDIA_DIR as on the server. Entries and their history are replaced by those in the file; people, their
   passwords and photos that are already there stay. Start the website anew afterwards. */
import fs from 'node:fs'; import path from 'node:path'; import pg from 'pg';
const [file, yes] = process.argv.slice(2), { DATABASE_URL, MEDIA_DIR } = process.env;
if (!file || !DATABASE_URL || !MEDIA_DIR) { console.error('usage: DATABASE_URL=... MEDIA_DIR=... node scripts/restore-backup.mjs <file.tar> --yes'); process.exit(1); }
const fd = fs.openSync(file, 'r'), end = fs.fstatSync(fd).size, files = new Map(); let at = 0;
while (at + 512 <= end) { const h = Buffer.alloc(512); fs.readSync(fd, h, 0, 512, at); const name = h.toString('utf8', 0, 100).replace(/\0.*$/s, ''); if (!name) break; const size = parseInt(h.toString('ascii', 124, 135), 8); files.set(name, [at + 512, size]); at += 512 + Math.ceil(size / 512) * 512; }
const read = n => { const [o, s] = files.get(n), b = Buffer.alloc(s); fs.readSync(fd, b, 0, s, o); return b; }, rows = n => read(n + '.ndjson').toString('utf8').split('\n').filter(Boolean).map(l => JSON.parse(l));
if (!files.has('entries.ndjson') || at + 512 > end) { console.error('This file is not a whole backup.'); process.exit(1); }
const E = rows('entries'), H = rows('history'), U = rows('uploads'), P = [...files.keys()].filter(n => /^(originals|web)\/[\w-]+\.\w+$/.test(n));
console.log(`${E.length} entries, ${H.length} earlier versions, ${P.length} photo files`); if (yes !== '--yes') { console.log('Nothing was changed. Add --yes to put it back.'); process.exit(); }
for (const n of P) { const to = path.join(MEDIA_DIR, n); fs.mkdirSync(path.dirname(to), { recursive: true }); if (!fs.existsSync(to)) fs.writeFileSync(to, read(n)); }
const db = new pg.Client({ connectionString: DATABASE_URL }); await db.connect();
const put = async (t, R) => { for (const r of R) { const k = Object.keys(r); await db.query(`insert into ${t} (${k.map(x => `"${x.replace(/\W/g, '')}"`)}) values (${k.map((_, i) => '$' + (i + 1))}) on conflict do nothing`, Object.values(r)); } };
try { await db.query('begin'); await db.query('delete from history'); await db.query('delete from entries'); await put('entries', E); await put('history', H); await put('uploads', U); await db.query("select setval(pg_get_serial_sequence('history', 'n'), greatest((select max(n) from history), 1))"); await db.query('update stamps set n = n + 1'); await db.query('commit'); console.log('Put back. Start the website anew now.'); } catch (e) { await db.query('rollback'); console.error('Nothing was changed:', e.message); process.exitCode = 1; } finally { await db.end(); }
