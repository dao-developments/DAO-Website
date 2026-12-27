/* One file with everything that exists only on the server: the entries with drafts and history, and the original photos. It holds
   no passwords, sessions or people. scripts/restore-backup.mjs puts it back. */
import { createReadStream } from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { q } from './db';
import { mediaDir } from './media';

const head = (name: string, size: number) => {
  const b = Buffer.alloc(512), w = (s: string, at: number, n: number) => b.write(s.slice(0, n), at, 'utf8'), o = (x: number, n: number) => x.toString(8).padStart(n - 1, '0') + '\0';
  w(name, 0, 100); w(o(0o644, 8), 100, 8); w(o(0, 8), 108, 8); w(o(0, 8), 116, 8); w(o(size, 12), 124, 12); w(o(Math.floor(Date.now() / 1000), 12), 136, 12); w('        ', 148, 8); w('0', 156, 1); w('ustar\u000000', 257, 8);
  w(b.reduce((a, x) => a + x, 0).toString(8).padStart(6, '0') + '\0 ', 148, 8); return b;
};
const fill = (n: number) => Buffer.alloc((512 - (n % 512)) % 512);
async function* tar() {
  for (const [name, sql] of [['entries', 'select id, type, published, draft, rev, draft_by, draft_at, published_by, published_at from entries order by id'], ['history', 'select n, entry, type, what, body, who, at from history order by n'], ['uploads', 'select * from uploads order by at']]) { const d = Buffer.from((await q(sql)).map(r => JSON.stringify(r)).join('\n') + '\n'); yield head(name + '.ndjson', d.length); yield d; yield fill(d.length); }
  for (const d of ['originals', 'web']) for (const f of await fs.readdir(path.join(mediaDir(), d)).catch(() => [] as string[])) { if (!/^[\w-]+\.\w+$/.test(f)) continue; const p = path.join(mediaDir(), d, f), { size } = await fs.stat(p); yield head(`${d}/${f}`, size); for await (const c of createReadStream(p, { end: size - 1 })) yield c as Buffer; yield fill(size); }
  yield Buffer.alloc(1024);
}
export function backup(): Response {
  const it = tar();
  return new Response(new ReadableStream({ async pull(c) { try { const { value, done } = await it.next(); if (done) c.close(); else c.enqueue(new Uint8Array(value)); } catch (e) { c.error(e); } } }), { headers: { 'Content-Type': 'application/x-tar', 'Content-Disposition': `attachment; filename="dao-website-backup-${new Date().toISOString().slice(0, 10)}.tar"`, 'Cache-Control': 'no-store' } });
}
