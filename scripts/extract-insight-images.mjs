/* The prototype carried two sets of insight pictures as base64 inside JSON (reference/ib):
   thumbs.json (list pictures) and one file per article with the large pictures. This writes them out as
   ordinary WebP files, byte for byte (no second compression), and a map from each original path to them:
   public/img/ins/th/<name>.webp, public/img/ins/xl/<name>.webp, content/insight-images.json { path: [th?, xl?] }.
   node scripts/extract-insight-images.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.join(fileURLToPath(import.meta.url), '..', '..');
const ib = path.join(root, 'reference', 'ib'), pub = path.join(root, 'public', 'img', 'ins');
const map = {};
const write = (dir, p, uri, slot) => {
  const m = /^data:image\/webp;base64,(.+)$/.exec(uri); if (!m) throw new Error('not webp: ' + p);
  const name = path.basename(p);
  fs.mkdirSync(path.join(pub, dir), { recursive: true });
  fs.writeFileSync(path.join(pub, dir, name), Buffer.from(m[1], 'base64'));
  (map[p] ||= [null, null])[slot] = `img/ins/${dir}/${name}`;
};
for (const [p, uri] of Object.entries(JSON.parse(fs.readFileSync(path.join(ib, 'thumbs.json'), 'utf8')))) write('th', p, uri, 0);
for (const f of fs.readdirSync(ib)) if (f !== 'thumbs.json') for (const [p, uri] of Object.entries(JSON.parse(fs.readFileSync(path.join(ib, f), 'utf8')))) write('xl', p, uri, 1);
fs.writeFileSync(path.join(root, 'content', 'insight-images.json'), JSON.stringify(map));
console.log(Object.keys(map).length, 'pictures');
