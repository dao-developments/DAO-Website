// Serves the working prototype (reference/) so you can compare the new build against it.
// Usage: npm run reference  ->  http://localhost:8790  (add ?lang=ar for Arabic)
// The prototype expects img/, fonts/ and model/ next to it; they live in public/ and content/ now.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { posix } from 'node:path';
/* URLs always use '/', so normalise them as POSIX paths (the plain normalize turns them into '\' on Windows and nothing matches) */
const normalize = posix.normalize;
import { fileURLToPath } from 'node:url';

const ROOT = join(fileURLToPath(import.meta.url), '..', '..');
const PORT = Number(process.env.PORT || 8790);
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.mp4': 'video/mp4' };

function resolve(url) {
  const p = normalize(decodeURIComponent(url.split('?')[0])).replace(/^([/\\])+/, '');
  if (p === '' ) return join(ROOT, 'reference', 'index.html');
  if (p.startsWith('img/ib/')) return join(ROOT, 'reference', 'ib', p.slice(7));
  if (/^img\/[^/]+\.json$/.test(p)) return join(ROOT, 'content', p.slice(4));
  if (/^(img|fonts|model)\//.test(p)) return join(ROOT, 'public', p);
  return join(ROOT, 'reference', p);
}

createServer(async (req, res) => {
  const file = resolve(req.url || '/');
  if (!file.startsWith(ROOT)) { res.writeHead(403).end(); return; }
  try {
    await stat(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(await readFile(file));
  } catch {
    res.writeHead(404).end('not found');
  }
}).listen(PORT, () => console.log(`Prototype reference: http://localhost:${PORT}`));
